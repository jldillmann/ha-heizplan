"""Tests for the Heizplan diagnostics."""

from __future__ import annotations

from datetime import date
import json
from pathlib import Path
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.components.diagnostics import REDACTED
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.components.diagnostics import (
    get_diagnostics_for_config_entry,
)
from pytest_homeassistant_custom_component.typing import ClientSessionGenerator
from syrupy.assertion import SnapshotAssertion

from custom_components.heizplan.const import (
    DOMAIN,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.engine import SetTemperature

from .conftest import ClimateCalls

MANIFEST = json.loads(
    (Path(__file__).parents[2] / "custom_components" / DOMAIN / "manifest.json").read_text()
)


@pytest.fixture
def frozen_time(freezer: FrozenDateTimeFactory) -> FrozenDateTimeFactory:
    """Freeze the clock before Home Assistant and the HTTP client are set up.

    The access token of ``hass_client`` must be issued at the frozen time.
    """
    freezer.move_to("2026-12-10T07:30:00+01:00")
    return freezer


async def test_diagnostics(
    frozen_time: FrozenDateTimeFactory,
    hass: HomeAssistant,
    hass_client: ClientSessionGenerator,
    hass_storage: dict[str, Any],
    mock_config_entry: MockConfigEntry,
    stored_data: dict[str, Any],
    climate_calls: ClimateCalls,
    snapshot: SnapshotAssertion,
) -> None:
    """Diagnostics contain data and runtime state with personal details redacted."""
    await hass.config.async_set_time_zone("Europe/Berlin")
    hass.states.async_set(
        "climate.wohnzimmer",
        "heat",
        {"temperature": 20.0, "preset_mode": "none", "preset_modes": ["none", "sleep"]},
    )
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": STORAGE_MINOR_VERSION,
        "key": STORAGE_KEY,
        "data": stored_data,
    }
    mock_config_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(mock_config_entry.entry_id)
    await hass.async_block_till_done()

    diag = await get_diagnostics_for_config_entry(hass, hass_client, mock_config_entry)

    # versions change with every release: checked here, not in the snapshot
    versions = diag["runtime"].pop("versions")
    assert versions == {"integration": MANIFEST["version"], "card": MANIFEST["version"]}
    assert diag == snapshot
    # The redaction is the point of this test; keep it visible next to the snapshot.
    settings = diag["data"]["settings"]
    for key in (
        "notify_action",
        "notify_entities",
        "persons",
        "backup_target",
        "preheat_sensor",
        "preheat_direction_sensor",
    ):
        assert settings[key] == REDACTED
    absence = diag["data"]["absences"][0]
    assert (absence["name"], absence["start"], absence["end"]) == (REDACTED,) * 3


async def test_diagnostics_runtime_details(
    frozen_time: FrozenDateTimeFactory,
    hass: HomeAssistant,
    hass_client: ClientSessionGenerator,
    hass_storage: dict[str, Any],
    mock_config_entry: MockConfigEntry,
    stored_data: dict[str, Any],
    climate_calls: ClimateCalls,
) -> None:
    """Times of absences are redacted; failing rooms, issues and holidays are listed."""
    await hass.config.async_set_time_zone("Europe/Berlin")
    running = {"id": "a0", "start": "2026-12-09T08:00", "end": "2026-12-12T18:00", "temp": 16.0}
    stored_data["absences"].append(running)
    hass.states.async_set("calendar.feiertage", "off")
    hass.states.async_set(
        "climate.wohnzimmer",
        "heat",
        {"temperature": 20.0, "preset_mode": "none", "preset_modes": ["none", "sleep"]},
    )
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": STORAGE_MINOR_VERSION,
        "key": STORAGE_KEY,
        "data": stored_data,
    }
    mock_config_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(mock_config_entry.entry_id)
    await hass.async_block_till_done()
    coordinator: HeizplanCoordinator = mock_config_entry.runtime_data
    history = coordinator.history
    history.add(None, "absence_set", id="a1", start="2027-02-01T08:00", end="2027-02-08T18:00")
    history.add(None, "absence_started", id="a1", start="2027-02-01T08:00", end="2027-02-08T18:00")
    history.add(None, "something", due="2027-02-01T08:00", until="2027-02-01T09:00")
    calendar = coordinator.holiday_calendar
    calendar.calendar = "calendar.feiertage"
    calendar.holidays = {date(2026, 12, 25): "1. Weihnachtstag"}

    async def fail(call: ServiceCall) -> None:
        raise HomeAssistantError("Funk gestört")

    hass.services.async_register("climate", "set_temperature", fail)
    for _ in range(3):
        await coordinator.writer.async_apply("climate.wohnzimmer", [SetTemperature(21.0)])

    diag = await get_diagnostics_for_config_entry(hass, hass_client, mock_config_entry)

    runtime = diag["runtime"]
    entries = {h["event"]: h for h in runtime["history"]}
    for event in ("absence_set", "absence_started"):
        assert entries[event] == {"event": event, "id": "a1", "time": REDACTED}
    # the running absence: when it began and ends shows neither in decisions nor history
    decision = runtime["decisions"]["climate.wohnzimmer"]
    assert decision["reason"] == "absence"
    assert decision["since"] == decision["until"] == REDACTED
    assert entries["set"]["reason"] == "absence"
    assert entries["set"]["time"] == REDACTED
    assert entries["something"]["due"] == REDACTED
    assert entries["something"]["until"] == "2027-02-01T09:00"  # not about being away
    assert runtime["climate_failing"] == ["climate.wohnzimmer"]
    assert runtime["holiday_calendar"] == {
        "calendar": "calendar.feiertage",
        "calendar_state": "off",
        "names": {"2026-12-25": "1. Weihnachtstag"},
    }
    assert {
        "issue_id": "climate_unreachable_climate.wohnzimmer",
        "translation_key": "climate_unreachable",
    } in runtime["issues"]

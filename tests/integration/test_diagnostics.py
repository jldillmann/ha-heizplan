"""Tests for the Heizplan diagnostics."""

from __future__ import annotations

from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.components.diagnostics import REDACTED
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.components.diagnostics import (
    get_diagnostics_for_config_entry,
)
from pytest_homeassistant_custom_component.typing import ClientSessionGenerator
from syrupy.assertion import SnapshotAssertion

from custom_components.heizplan.const import STORAGE_KEY, STORAGE_MINOR_VERSION, STORAGE_VERSION

from .conftest import ClimateCalls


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

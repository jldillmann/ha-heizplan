"""Tests for setting up and unloading Heizplan."""

from __future__ import annotations

import asyncio
from typing import Any
from unittest.mock import patch

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.heizplan.const import (
    DOMAIN,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.models import HeizplanData
from custom_components.heizplan.scheduler import Scheduler

from .conftest import WOHNZIMMER, ClimateCalls, SetupHeizplan, set_climate


async def test_setup_and_unload_empty_store(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """First start without a storage file sets up with empty data."""
    mock_config_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(mock_config_entry.entry_id)
    await hass.async_block_till_done()

    assert mock_config_entry.state is ConfigEntryState.LOADED
    runtime = mock_config_entry.runtime_data
    assert isinstance(runtime, HeizplanCoordinator)
    assert runtime.data == HeizplanData()

    assert await hass.config_entries.async_unload(mock_config_entry.entry_id)
    await hass.async_block_till_done()
    assert mock_config_entry.state is ConfigEntryState.NOT_LOADED


async def test_setup_loads_stored_data(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mock_config_entry: MockConfigEntry,
    stored_data: dict[str, Any],
) -> None:
    """Existing data is loaded into the runtime."""
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": STORAGE_MINOR_VERSION,
        "key": STORAGE_KEY,
        "data": stored_data,
    }
    mock_config_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(mock_config_entry.entry_id)
    await hass.async_block_till_done()

    data = mock_config_entry.runtime_data.data
    assert list(data.rooms) == ["climate.wohnzimmer"]
    assert data.settings.away_temperature == 17.5
    assert data.to_dict() == HeizplanData.from_dict(stored_data).to_dict()


@pytest.mark.parametrize(
    "data",
    [
        # unparsable time of day (ValueError)
        {"rooms": {"climate.x": {"days": [[{"t": "kaputt", "temp": 20}]] * 7}}},
        # rooms is a list instead of a mapping (AttributeError)
        {"rooms": ["climate.x"]},
        # slot without start time (KeyError)
        {"rooms": {"climate.x": {"days": [[{"temp": 20}]] * 7}}},
        # absence start of the wrong type (TypeError)
        {"absences": [{"id": "a1", "start": 1, "end": 2}]},
        # plan with 6 days (ValueError, no silent empty week)
        {"rooms": {"climate.x": {"days": [[]] * 6}}},
    ],
    ids=["value", "attribute", "key", "type", "six_days"],
)
async def test_setup_invalid_storage(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mock_config_entry: MockConfigEntry,
    data: dict[str, Any],
) -> None:
    """Invalid storage content fails setup with an error instead of losing data."""
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": STORAGE_MINOR_VERSION,
        "key": STORAGE_KEY,
        "data": data,
    }
    mock_config_entry.add_to_hass(hass)
    assert not await hass.config_entries.async_setup(mock_config_entry.entry_id)
    assert mock_config_entry.state is ConfigEntryState.SETUP_ERROR
    assert mock_config_entry.error_reason_translation_key == "invalid_storage"
    # nothing of the broken file is lost (the mock storage hands the stored
    # dict to the store, whose migration adds the keys of newer minor versions)
    stored = hass_storage[STORAGE_KEY]["data"]
    assert {k: stored[k] for k in data} == data


async def test_setup_newer_storage(
    hass: HomeAssistant, hass_storage: dict[str, Any], mock_config_entry: MockConfigEntry
) -> None:
    """Storage written by a newer version fails setup and is not downgraded."""
    stored = {
        "version": STORAGE_VERSION + 1,
        "minor_version": STORAGE_MINOR_VERSION,
        "key": STORAGE_KEY,
        "data": {"rooms": {}, "future": True},
    }
    hass_storage[STORAGE_KEY] = stored
    mock_config_entry.add_to_hass(hass)
    assert not await hass.config_entries.async_setup(mock_config_entry.entry_id)
    assert mock_config_entry.state is ConfigEntryState.SETUP_ERROR
    assert mock_config_entry.error_reason_translation_key == "newer_storage"
    assert hass_storage[STORAGE_KEY] == stored


async def test_unload_flushes_pending_save(
    hass: HomeAssistant, hass_storage: dict[str, Any], mock_config_entry: MockConfigEntry
) -> None:
    """A delayed save is written when the entry is unloaded."""
    mock_config_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(mock_config_entry.entry_id)
    await mock_config_entry.runtime_data.async_set_away(True)
    assert STORAGE_KEY not in hass_storage  # delayed

    assert await hass.config_entries.async_unload(mock_config_entry.entry_id)
    assert hass_storage[STORAGE_KEY]["data"]["away"] is True


async def test_unload_stops_coordinator_once(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Timers and listeners are cancelled exactly once, before pending data is written."""
    mock_config_entry.add_to_hass(hass)
    with patch.object(
        Scheduler, "async_stop", autospec=True, side_effect=Scheduler.async_stop
    ) as stop:
        assert await hass.config_entries.async_setup(mock_config_entry.entry_id)
        assert stop.call_count == 0
        assert await hass.config_entries.async_unload(mock_config_entry.entry_id)
    assert stop.call_count == 1


async def test_failed_setup_stops_the_coordinator(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """If starting fails, what was started is stopped again (async_on_unload)."""
    mock_config_entry.add_to_hass(hass)
    with patch.object(
        HeizplanCoordinator, "async_start", autospec=True, side_effect=RuntimeError("boom")
    ):
        assert not await hass.config_entries.async_setup(mock_config_entry.entry_id)
    assert mock_config_entry.state is ConfigEntryState.SETUP_ERROR
    coordinator = mock_config_entry.runtime_data
    assert coordinator._stopped


async def test_pending_evaluation_after_unload_does_nothing(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """An evaluation scheduled before the unload cannot act or re-arm the timer afterwards."""
    set_climate(hass, WOHNZIMMER, preset_mode="none")  # stays off target (no state update)
    entry = await setup_heizplan()
    coordinator: HeizplanCoordinator = entry.runtime_data
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "sleep")]
    climate_calls.clear()

    await coordinator._lock.acquire()  # an evaluation is still running
    coordinator.async_request_evaluate(None, "late")
    await asyncio.sleep(0)  # the late evaluation now waits for the lock
    # Home Assistant waits for the entry's tasks while unloading
    unload = hass.async_create_task(hass.config_entries.async_unload(entry.entry_id))
    for _ in range(5):
        await asyncio.sleep(0)
    assert coordinator._stopped
    coordinator._lock.release()
    assert await unload
    await hass.async_block_till_done()
    assert not coordinator.scheduler._timer.armed
    assert climate_calls.all() == []


async def test_remove_entry_deletes_issues_keeps_storage(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    issue_registry: ir.IssueRegistry,
) -> None:
    """Removing the integration deletes its repair issues, never its data."""
    entry = await setup_heizplan(settings={"holiday_calendar": "calendar.fehlt"})
    await hass.async_block_till_done(wait_background_tasks=True)
    ir.async_create_issue(
        hass,
        "other",
        "keep",
        is_fixable=False,
        severity=ir.IssueSeverity.WARNING,
        translation_key="x",
    )
    assert any(d == DOMAIN for d, _ in issue_registry.issues)

    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert not any(d == DOMAIN for d, _ in issue_registry.issues)
    assert ("other", "keep") in issue_registry.issues
    assert STORAGE_KEY in hass_storage


@pytest.mark.parametrize(
    ("options", "active"),
    [({"mode": "observe"}, False), ({}, False), ({"mode": "control"}, True)],
)
async def test_migration_drops_the_mode_option(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    stored_data: dict[str, Any],
    caplog: pytest.LogCaptureFixture,
    options: dict[str, Any],
    active: bool,
) -> None:
    """Entry 1.1 loses the mode; one that only observed starts with the master switch off."""
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": STORAGE_MINOR_VERSION,
        "key": STORAGE_KEY,
        "data": stored_data,
    }
    entry = MockConfigEntry(domain=DOMAIN, options=options, minor_version=1)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert entry.minor_version == 2
    assert entry.options == {}
    assert entry.runtime_data.data.active is active
    assert ("no longer has an observe mode" in caplog.text) is (not active)


async def test_stale_entries_of_earlier_versions_are_removed(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """The mode sensor and the persistent import issue vanish once the entry is set up."""
    mock_config_entry.add_to_hass(hass)
    registry = er.async_get(hass)
    stale = registry.async_get_or_create(
        "sensor", DOMAIN, f"{mock_config_entry.entry_id}_mode", config_entry=mock_config_entry
    )
    ir.async_create_issue(
        hass,
        DOMAIN,
        "legacy_import_warnings",
        is_fixable=True,
        is_persistent=True,
        severity=ir.IssueSeverity.WARNING,
        translation_key="legacy_import_warnings",
    )
    assert await hass.config_entries.async_setup(mock_config_entry.entry_id)
    await hass.async_block_till_done()
    assert registry.async_get(stale.entity_id) is None
    assert ir.async_get(hass).async_get_issue(DOMAIN, "legacy_import_warnings") is None

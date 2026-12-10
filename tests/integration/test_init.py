"""Tests for setting up and unloading Heizplan."""

from __future__ import annotations

from typing import Any
from unittest.mock import patch

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.heizplan.const import CONF_MODE, STORAGE_KEY, STORAGE_VERSION, Mode
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.data import HeizplanRuntime
from custom_components.heizplan.models import HeizplanData


async def test_setup_and_unload_empty_store(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """First start without a storage file sets up with empty data."""
    mock_config_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(mock_config_entry.entry_id)
    await hass.async_block_till_done()

    assert mock_config_entry.state is ConfigEntryState.LOADED
    runtime = mock_config_entry.runtime_data
    assert isinstance(runtime, HeizplanRuntime)
    assert runtime.data == HeizplanData()
    assert runtime.mode is Mode.OBSERVE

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
        "minor_version": 2,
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


async def test_setup_mode_from_options(hass: HomeAssistant) -> None:
    """The mode is taken from the entry options."""
    entry = MockConfigEntry(domain="heizplan", options={CONF_MODE: Mode.CONTROL.value})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    assert entry.runtime_data.mode is Mode.CONTROL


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
        "minor_version": 2,
        "key": STORAGE_KEY,
        "data": data,
    }
    mock_config_entry.add_to_hass(hass)
    assert not await hass.config_entries.async_setup(mock_config_entry.entry_id)
    assert mock_config_entry.state is ConfigEntryState.SETUP_ERROR
    assert mock_config_entry.error_reason_translation_key == "invalid_storage"
    # the broken file is left untouched
    assert hass_storage[STORAGE_KEY]["data"] == data


async def test_setup_newer_storage(
    hass: HomeAssistant, hass_storage: dict[str, Any], mock_config_entry: MockConfigEntry
) -> None:
    """Storage written by a newer version fails setup and is not downgraded."""
    stored = {
        "version": STORAGE_VERSION + 1,
        "minor_version": 2,
        "key": STORAGE_KEY,
        "data": {"rooms": {}, "future": True},
    }
    hass_storage[STORAGE_KEY] = stored
    mock_config_entry.add_to_hass(hass)
    assert not await hass.config_entries.async_setup(mock_config_entry.entry_id)
    assert mock_config_entry.state is ConfigEntryState.SETUP_ERROR
    assert mock_config_entry.error_reason_translation_key == "newer_storage"
    assert hass_storage[STORAGE_KEY] == stored


async def test_setup_migration_rejects_newer_storage(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """The NotImplementedError of the store migration maps to newer_storage too."""
    mock_config_entry.add_to_hass(hass)
    with patch(
        "custom_components.heizplan.HeizplanStore.async_load_data",
        side_effect=NotImplementedError("storage version 2 is newer than supported 1"),
    ):
        assert not await hass.config_entries.async_setup(mock_config_entry.entry_id)
    assert mock_config_entry.state is ConfigEntryState.SETUP_ERROR
    assert mock_config_entry.error_reason_translation_key == "newer_storage"


async def test_unload_flushes_pending_save(
    hass: HomeAssistant, hass_storage: dict[str, Any], mock_config_entry: MockConfigEntry
) -> None:
    """A delayed save is written when the entry is unloaded."""
    mock_config_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(mock_config_entry.entry_id)
    runtime = mock_config_entry.runtime_data
    runtime.data.order.append("climate.bad")
    runtime.store.async_schedule_save(runtime.data)
    assert STORAGE_KEY not in hass_storage

    assert await hass.config_entries.async_unload(mock_config_entry.entry_id)
    assert hass_storage[STORAGE_KEY]["data"]["order"] == ["climate.bad"]


async def test_unload_stops_coordinator_once(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Timers and listeners are cancelled exactly once, before pending data is written."""
    mock_config_entry.add_to_hass(hass)
    with patch.object(
        HeizplanCoordinator,
        "async_stop",
        autospec=True,
        side_effect=HeizplanCoordinator.async_stop,
    ) as stop:
        assert await hass.config_entries.async_setup(mock_config_entry.entry_id)
        assert stop.call_count == 0
        assert await hass.config_entries.async_unload(mock_config_entry.entry_id)
    assert stop.call_count == 1

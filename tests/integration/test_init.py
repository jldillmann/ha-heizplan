"""Tests for setting up and unloading Heizplan."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.heizplan import HeizplanRuntime
from custom_components.heizplan.const import CONF_MODE, STORAGE_KEY, STORAGE_VERSION, Mode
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
        "minor_version": 1,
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


async def test_setup_invalid_storage(
    hass: HomeAssistant, hass_storage: dict[str, Any], mock_config_entry: MockConfigEntry
) -> None:
    """Invalid storage content fails setup with an error instead of losing data."""
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": 1,
        "key": STORAGE_KEY,
        "data": {"rooms": {"climate.x": {"days": [[{"t": "kaputt", "temp": 20}]] * 7}}},
    }
    mock_config_entry.add_to_hass(hass)
    assert not await hass.config_entries.async_setup(mock_config_entry.entry_id)
    assert mock_config_entry.state is ConfigEntryState.SETUP_ERROR
    # the broken file is left untouched
    assert hass_storage[STORAGE_KEY]["data"]["rooms"]["climate.x"]["days"][0][0]["t"] == "kaputt"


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

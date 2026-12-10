"""Tests for the Heizplan store."""

from __future__ import annotations

from datetime import timedelta
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.const import EVENT_HOMEASSISTANT_FINAL_WRITE
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import UnsupportedStorageVersionError
import pytest
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.heizplan.const import (
    SAVE_DELAY,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)
from custom_components.heizplan.models import HeizplanData
from custom_components.heizplan.store import HeizplanStore


async def test_load_without_file(hass: HomeAssistant) -> None:
    """No storage file yields empty defaults."""
    store = HeizplanStore(hass)
    assert await store.async_load_data() == HeizplanData()


async def test_round_trip(
    hass: HomeAssistant, hass_storage: dict[str, Any], stored_data: dict[str, Any]
) -> None:
    """Data written by the store is read back unchanged."""
    data = HeizplanData.from_dict(stored_data)
    await HeizplanStore(hass).async_save_data(data)

    written = hass_storage[STORAGE_KEY]
    assert written["version"] == STORAGE_VERSION
    assert written["minor_version"] == STORAGE_MINOR_VERSION
    assert written["data"] == data.to_dict()

    loaded = await HeizplanStore(hass).async_load_data()
    assert loaded.to_dict() == data.to_dict()


async def test_delayed_save(
    hass: HomeAssistant, hass_storage: dict[str, Any], freezer: FrozenDateTimeFactory
) -> None:
    """Changes are coalesced and written after the save delay."""
    store = HeizplanStore(hass)
    data = HeizplanData()
    data.order.append("climate.a")
    store.async_schedule_save(data)
    data.order.append("climate.b")  # later change before the write
    store.async_schedule_save(data)
    assert store.save_pending
    assert STORAGE_KEY not in hass_storage

    freezer.tick(timedelta(seconds=SAVE_DELAY - 1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert STORAGE_KEY not in hass_storage

    freezer.tick(timedelta(seconds=2))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert hass_storage[STORAGE_KEY]["data"]["order"] == ["climate.a", "climate.b"]
    assert not store.save_pending


async def test_pending_save_written_on_final_write(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """Home Assistant writes a pending save when it shuts down."""
    store = HeizplanStore(hass)
    data = HeizplanData(order=["climate.a"])
    store.async_schedule_save(data)

    hass.bus.async_fire(EVENT_HOMEASSISTANT_FINAL_WRITE)
    await hass.async_block_till_done()
    assert hass_storage[STORAGE_KEY]["data"]["order"] == ["climate.a"]


async def test_flush(hass: HomeAssistant, hass_storage: dict[str, Any]) -> None:
    """Flush writes pending data at once and does nothing without changes."""
    store = HeizplanStore(hass)
    await store.async_flush()
    assert STORAGE_KEY not in hass_storage

    store.async_schedule_save(HeizplanData(order=["climate.a"]))
    await store.async_flush()
    assert hass_storage[STORAGE_KEY]["data"]["order"] == ["climate.a"]
    assert not store.save_pending


async def test_minor_version_is_loaded(
    hass: HomeAssistant, hass_storage: dict[str, Any], stored_data: dict[str, Any]
) -> None:
    """Data of an older minor version is accepted as is."""
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": 0,
        "key": STORAGE_KEY,
        "data": stored_data,
    }
    loaded = await HeizplanStore(hass).async_load_data()
    assert list(loaded.rooms) == ["climate.wohnzimmer"]


async def test_newer_major_version_is_rejected(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """Data of a newer major version is never silently downgraded."""
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION + 1,
        "minor_version": 1,
        "key": STORAGE_KEY,
        "data": {},
    }
    # Home Assistant's Store rejects it before calling the migration.
    with pytest.raises(UnsupportedStorageVersionError):
        await HeizplanStore(hass).async_load_data()


async def test_migration_rejects_newer_major_version(hass: HomeAssistant) -> None:
    """The migration itself refuses a newer major version as well."""
    with pytest.raises(NotImplementedError):
        await HeizplanStore(hass)._async_migrate_func(STORAGE_VERSION + 1, 1, {})

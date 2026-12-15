"""Tests for the Heizplan store."""

from __future__ import annotations

from datetime import UTC, datetime
import logging
from typing import Any
from unittest.mock import patch

from freezegun.api import FrozenDateTimeFactory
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
from custom_components.heizplan.models import AwaySource, HeizplanData
from custom_components.heizplan.store import HeizplanStore, PresenceState, PresenceStore, migrate

from .conftest import SetupHeizplan


async def test_load_without_file(hass: HomeAssistant) -> None:
    """No storage file yields empty defaults."""
    store = HeizplanStore(hass)
    assert await store.async_load_data() == HeizplanData()


async def test_round_trip(
    hass: HomeAssistant, hass_storage: dict[str, Any], stored_data: dict[str, Any]
) -> None:
    """Data written by the store is read back unchanged."""
    data = HeizplanData.from_dict(stored_data)
    await HeizplanStore(hass).async_save(data.to_dict())

    written = hass_storage[STORAGE_KEY]
    assert written["version"] == STORAGE_VERSION
    assert written["minor_version"] == STORAGE_MINOR_VERSION
    assert written["data"] == data.to_dict()

    loaded = await HeizplanStore(hass).async_load_data()
    assert loaded.to_dict() == data.to_dict()


async def test_migrate_hook_runs_for_an_older_minor_version(
    hass: HomeAssistant, hass_storage: dict[str, Any], stored_data: dict[str, Any]
) -> None:
    """A file with an older minor version goes through :func:`migrate` and is saved anew."""
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": 0,
        "key": STORAGE_KEY,
        "data": stored_data,
    }
    seen: list[tuple[int, int]] = []

    def migrate(major: int, minor: int, old_data: dict[str, Any]) -> dict[str, Any]:
        seen.append((major, minor))
        return {**old_data, "order": ["climate.migriert"]}

    store = HeizplanStore(hass)
    with patch("custom_components.heizplan.store.migrate", migrate):
        loaded = await store.async_load_data()
    assert seen == [(STORAGE_VERSION, 0)]
    assert loaded.order == ["climate.migriert"]


def test_migrate_keeps_current_data() -> None:
    """Nothing to migrate beyond the baseline (1.6): the data is returned as it is (a copy)."""
    data = {"rooms": {}}
    migrated = migrate(STORAGE_VERSION, STORAGE_MINOR_VERSION, data)
    assert migrated == data
    assert migrated is not data


async def test_newer_major_version_is_not_loaded(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """A file of a newer major version is rejected and left untouched."""
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION + 1,
        "minor_version": 1,
        "key": STORAGE_KEY,
        "data": {"rooms": {}},
    }
    with pytest.raises(UnsupportedStorageVersionError):
        await HeizplanStore(hass).async_load_data()
    assert hass_storage[STORAGE_KEY]["version"] == STORAGE_VERSION + 1


async def test_away_source_round_trip(hass: HomeAssistant) -> None:
    """Who set away last and when is persisted."""
    since = datetime(2026, 12, 10, 8, 0, tzinfo=UTC)
    data = HeizplanData()
    data.set_away(True, AwaySource.PRESENCE, since)
    loaded = HeizplanData.from_dict(data.to_dict())
    assert (loaded.away, loaded.away_source, loaded.away_since) == (
        True,
        AwaySource.PRESENCE,
        since,
    )


async def test_boost_temperature_round_trip(
    hass: HomeAssistant, hass_storage: dict[str, Any], stored_data: dict[str, Any]
) -> None:
    """The temperature asked for by a boost is persisted."""
    stored_data["overrides"] = {
        "climate.wohnzimmer": {
            "since": "2026-12-10T05:00:00+01:00",
            "until": "2026-12-10T05:30:00+01:00",
            "kind": "boost",
            "temperature": 23.5,
        }
    }
    data = HeizplanData.from_dict(stored_data)
    await HeizplanStore(hass).async_save(data.to_dict())
    loaded = await HeizplanStore(hass).async_load_data()
    assert loaded.overrides["climate.wohnzimmer"].temperature == 23.5


async def test_switches_round_trip(hass: HomeAssistant, hass_storage: dict[str, Any]) -> None:
    """Master switch and away state are persisted."""
    await HeizplanStore(hass).async_save(HeizplanData(active=False, away=True).to_dict())
    loaded = await HeizplanStore(hass).async_load_data()
    assert (loaded.active, loaded.away) == (False, True)


async def test_presence_state_round_trip(hass: HomeAssistant, hass_storage: dict[str, Any]) -> None:
    store = PresenceStore(hass)
    assert await store.async_load_state() == PresenceState()
    state = PresenceState(home=False, changed_at=datetime(2026, 12, 10, 8, 0, tzinfo=UTC))
    await store.async_save(state.to_dict())
    assert hass_storage["heizplan.presence"]["data"] == {
        "home": False,
        "changed_at": "2026-12-10T08:00:00+00:00",
    }
    assert await PresenceStore(hass).async_load_state() == state


@pytest.mark.parametrize(
    "raw",
    [
        {"home": "yes", "changed_at": "2026-12-10T08:00:00+00:00"},
        {"home": True, "changed_at": "2026-12-10T08:00:00"},  # not aware
        {"home": True, "changed_at": "garbage"},
        {"home": True, "changed_at": None},
        {},
    ],
)
def test_unreadable_presence_state_is_unknown(raw: dict[str, Any]) -> None:
    assert PresenceState.from_dict(raw) == PresenceState()


async def test_load_flags_clamped_settings_without_saving(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    caplog: pytest.LogCaptureFixture,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Loading moves out-of-range numbers and flags it; the coordinator does the saving."""
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": STORAGE_MINOR_VERSION,
        "key": STORAGE_KEY,
        "data": {"settings": {"away_temperature": 40.0, "boost_minutes": 60}},
    }
    store = HeizplanStore(hass)
    data = await store.async_load_data()
    assert data.settings.away_temperature == 22.0
    assert store.clamped_on_load
    assert [r.getMessage() for r in caplog.records if r.levelno == logging.WARNING] == [
        "away_temperature: 40.0 outside 5.0 to 22.0, using 22.0"
    ]
    freezer.tick(SAVE_DELAY + 1)
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert hass_storage[STORAGE_KEY]["data"]["settings"]["away_temperature"] == 40.0


async def test_clamped_settings_are_written_back(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_storage: dict[str, Any],
    caplog: pytest.LogCaptureFixture,
    freezer: FrozenDateTimeFactory,
) -> None:
    """The coordinator saves moved numbers once: the next load does not warn."""
    await setup_heizplan({}, settings={"away_temperature": 40.0})
    # setup_heizplan wrote the unclamped value before the load; the load's save replaces it
    freezer.tick(SAVE_DELAY + 1)
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert hass_storage[STORAGE_KEY]["data"]["settings"]["away_temperature"] == 22.0

    caplog.clear()
    again = await HeizplanStore(hass).async_load_data()
    assert again.settings.away_temperature == 22.0
    assert [r for r in caplog.records if r.levelno >= logging.WARNING] == []


async def test_settings_in_range_schedule_no_save(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    stored_data: dict[str, Any],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Loading unchanged settings writes nothing."""
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": STORAGE_MINOR_VERSION,
        "key": STORAGE_KEY,
        "data": stored_data,
    }
    before = hass_storage[STORAGE_KEY]["data"]
    await HeizplanStore(hass).async_load_data()
    freezer.tick(SAVE_DELAY + 1)
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert hass_storage[STORAGE_KEY]["data"] is before

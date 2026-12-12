"""Tests for the Heizplan store."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

from homeassistant.core import HomeAssistant
import pytest

from custom_components.heizplan.const import (
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)
from custom_components.heizplan.models import AwaySource, HeizplanData
from custom_components.heizplan.store import HeizplanStore, PresenceState, PresenceStore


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


async def test_migration_from_1_1_adds_switches(
    hass: HomeAssistant, hass_storage: dict[str, Any], stored_data: dict[str, Any]
) -> None:
    """A 1.1 file gets the master switch (on) and the away state (off)."""
    hass_storage[STORAGE_KEY] = {
        "version": 1,
        "minor_version": 1,
        "key": STORAGE_KEY,
        "data": stored_data,
    }
    store = HeizplanStore(hass)
    loaded = await store.async_load_data()
    assert loaded.active is True
    assert loaded.away is False
    assert list(loaded.rooms) == ["climate.wohnzimmer"]

    # the next write uses the new version
    await store.async_save(loaded.to_dict())
    written = hass_storage[STORAGE_KEY]
    assert (written["version"], written["minor_version"]) == (
        STORAGE_VERSION,
        STORAGE_MINOR_VERSION,
    )
    assert written["data"]["active"] is True
    assert written["data"]["away"] is False


async def test_migration_keeps_existing_switch_values(hass: HomeAssistant) -> None:
    """Values already present (e.g. written by a newer minor version) are kept."""
    migrated = await HeizplanStore(hass)._async_migrate_func(1, 1, {"active": False, "away": True})
    assert migrated["active"] is False
    assert migrated["away"] is True


@pytest.mark.parametrize(("away", "source"), [(True, "manual"), (False, None)])
async def test_migration_to_1_5_away_source(
    hass: HomeAssistant, away: bool, source: str | None
) -> None:
    """Before 1.5 only the switch set away: manual, time unknown."""
    migrated = await HeizplanStore(hass)._async_migrate_func(1, 4, {"away": away})
    assert migrated == {
        "away": away,
        "away_source": source,
        "away_since": None,
    }
    loaded = HeizplanData.from_dict(migrated)
    assert loaded.away_source == (AwaySource.MANUAL if away else None)
    assert loaded.away_since is None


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


async def test_migration_to_1_3_drops_backup_last(hass: HomeAssistant) -> None:
    """The time of the last backup is no setting any more."""
    migrated = await HeizplanStore(hass)._async_migrate_func(
        1, 2, {"settings": {"backup": True, "backup_last": "gestern"}}
    )
    assert migrated["settings"] == {"backup": True}


async def test_migration_to_1_4_adds_boost_temperature(hass: HomeAssistant) -> None:
    """Overrides written before 1.4 get no boost temperature (the default applies)."""
    override = {"since": "2026-12-10T05:00:00+01:00", "until": None, "kind": "boost"}
    migrated = await HeizplanStore(hass)._async_migrate_func(
        1, 3, {"overrides": {"climate.bad": override}}
    )
    assert migrated["overrides"] == {"climate.bad": {**override, "temperature": None}}
    assert HeizplanData.from_dict(migrated).overrides["climate.bad"].temperature is None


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


async def test_migration_to_1_6_drops_presence_from_the_data(hass: HomeAssistant) -> None:
    """Whether anyone is at home has its own store now (and is never exported).

    The old values are dropped, not carried over: presence is re-derived at start.
    """
    migrated = await HeizplanStore(hass)._async_migrate_func(
        1,
        5,
        {"rooms": {}, "presence_home": True, "presence_changed_at": "2026-12-10T04:00:00+00:00"},
    )
    assert migrated == {"rooms": {}}
    assert "presence_home" not in HeizplanData().to_dict()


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

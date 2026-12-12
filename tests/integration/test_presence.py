"""Presence detection: persons, delay, restart, manual switch, absences, observe mode."""

from __future__ import annotations

from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.components.diagnostics import REDACTED
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.heizplan.const import LEGACY_AWAY_ENTITY, PRESENCE_STORAGE_KEY, Mode
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.diagnostics import async_get_config_entry_diagnostics
from custom_components.heizplan.models import AwaySource, Override
from custom_components.heizplan.store import PresenceState

from .conftest import (
    LEGACY_PLAN,
    WOHNZIMMER,
    ClimateCalls,
    SetupHeizplan,
    advance,
    set_climate,
    set_legacy,
)

JO = "person.jo"
ANNA = "person.anna"
# START is Thursday 2026-12-10 05:00 local (Europe/Berlin)
ABSENCE = {
    "id": "a1",
    "name": "Urlaub",
    "start": "2026-12-09T08:00",
    "end": "2026-12-20T18:00",
    "temp": 16.0,
    "temps": {},
}


def coordinator_of(entry: MockConfigEntry) -> HeizplanCoordinator:
    coordinator: HeizplanCoordinator = entry.runtime_data
    return coordinator


def store_presence(hass_storage: dict[str, Any], home: bool, changed_at: str) -> None:
    """The presence state an earlier run stored (``.storage/heizplan.presence``)."""
    hass_storage[PRESENCE_STORAGE_KEY] = {
        "version": 1,
        "minor_version": 1,
        "key": PRESENCE_STORAGE_KEY,
        "data": {"home": home, "changed_at": changed_at},
    }


def events(coordinator: HeizplanCoordinator, name: str) -> list[dict[str, Any]]:
    return [h for h in coordinator.history if h["event"] == name]


async def setup_home(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    *,
    persons: dict[str, str],
    settings: dict[str, Any] | None = None,
    **data: Any,
) -> HeizplanCoordinator:
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    for person, state in persons.items():
        hass.states.async_set(person, state)
    entry = await setup_heizplan(settings=settings or {}, **data)
    return coordinator_of(entry)


async def test_away_after_delay_and_back_on_return(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Nobody home: away after the delay; someone comes home: away off at once."""
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "home"})
    assert climate_calls.all() == []

    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    assert coordinator.presence.away_due is not None
    assert coordinator.snapshot().away_due == coordinator.presence.away_due
    await advance(hass, frozen, "2026-12-10T05:19:59+01:00")
    assert coordinator.data.away is False

    await advance(hass, frozen, "2026-12-10T05:20:00+01:00")
    assert coordinator.data.away is True
    assert coordinator.data.away_source is AwaySource.PRESENCE
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "away")]
    assert coordinator.presence.away_due is None
    state = hass.states.get("switch.heizplan_abwesend")
    assert state is not None
    assert state.state == "on"
    assert state.attributes["source"] == "presence"

    hass.states.async_set(JO, "home")
    await hass.async_block_till_done()
    assert coordinator.data.away is False
    assert coordinator.data.away_source is AwaySource.PRESENCE
    assert events(coordinator, "presence_home")


async def test_return_within_delay_cancels(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Coming back before the delay ends keeps away off."""
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "home"})
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    await advance(hass, frozen, "2026-12-10T05:10:00+01:00")
    hass.states.async_set(JO, "home")
    await hass.async_block_till_done()
    assert coordinator.presence.away_due is None
    await advance(hass, frozen, "2026-12-10T05:30:00+01:00")
    assert coordinator.data.away is False


async def test_multiple_persons(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Away only once the last person left; the delay counts from then."""
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "home", ANNA: "home"})
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    assert coordinator.presence.away_due is None
    await advance(hass, frozen, "2026-12-10T05:10:00+01:00")
    hass.states.async_set(ANNA, "Arbeit")  # another zone is not home either
    await hass.async_block_till_done()
    await advance(hass, frozen, "2026-12-10T05:29:00+01:00")
    assert coordinator.data.away is False
    await advance(hass, frozen, "2026-12-10T05:30:00+01:00")
    assert coordinator.data.away is True


async def test_selected_persons_only(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Only the selected persons count (here Anna, a guest, stays at home)."""
    coordinator = await setup_home(
        hass,
        setup_heizplan,
        persons={JO: "home", ANNA: "home"},
        settings={"persons": [JO], "away_delay_minutes": 5},
    )
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    await advance(hass, frozen, "2026-12-10T05:05:00+01:00")
    assert coordinator.data.away is True


async def test_new_person_is_followed(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Without selection every person counts, also one added later."""
    coordinator = await setup_home(hass, setup_heizplan, persons={})
    assert coordinator.presence.away_due is None
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    assert coordinator.presence.away_due is not None
    hass.states.async_remove(JO)
    await hass.async_block_till_done()
    assert coordinator.presence.away_due is None  # no person: never away


async def test_restart_resumes_remaining_delay(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """The delay runs from the persons' last change, not from the (re)start."""
    hass.states.async_set(JO, "not_home")  # left at 05:00
    await advance(hass, frozen, "2026-12-10T05:15:00+01:00")
    coordinator = await setup_home(hass, setup_heizplan, persons={})
    assert coordinator.presence.away_due is not None
    assert coordinator.presence.away_due.isoformat() == "2026-12-10T04:20:00+00:00"
    await advance(hass, frozen, "2026-12-10T05:20:00+01:00")
    assert coordinator.data.away is True


async def test_reload_after_delay_sets_away_at_once(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """A reload long after everybody left sets away right away."""
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "home"}, settings={})
    entry = coordinator.entry
    await hass.config_entries.async_unload(entry.entry_id)
    hass.states.async_set(JO, "not_home")
    await advance(hass, frozen, "2026-12-10T06:00:00+01:00")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert coordinator_of(entry).data.away is True


async def test_start_with_someone_home_ends_automatic_away(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Came home while Home Assistant was down: automatic away ends at start."""
    coordinator = await setup_home(
        hass,
        setup_heizplan,
        persons={JO: "home"},
        away=True,
        away_source="presence",
        away_since="2026-12-09T10:00:00+00:00",
    )
    assert coordinator.data.away is False


async def test_manual_away_is_respected_at_start(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Away switched on manually after the last arrival stays on."""
    coordinator = await setup_home(
        hass,
        setup_heizplan,
        persons={JO: "home"},
        away=True,
        away_source="manual",
        away_since="2026-12-10T05:00:00+00:00",  # after JO's state (04:00 UTC)
    )
    assert coordinator.data.away is True


async def test_manual_off_after_departure_is_respected(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Away switched off manually after everybody left: no delay at start."""
    hass.states.async_set(JO, "not_home")
    await advance(hass, frozen, "2026-12-10T05:01:00+01:00")
    coordinator = await setup_home(
        hass,
        setup_heizplan,
        persons={},
        away_source="manual",
        away_since="2026-12-10T04:00:30+00:00",
    )
    assert coordinator.presence.away_due is None
    await advance(hass, frozen, "2026-12-10T06:00:00+01:00")
    assert coordinator.data.away is False


async def test_manual_switch_and_presence(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """The switch keeps working; presence acts on the next transition (like the package)."""
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "home"})
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": "switch.heizplan_abwesend"}, blocking=True
    )
    assert coordinator.data.away is True
    assert coordinator.data.away_source is AwaySource.MANUAL
    assert coordinator.data.away_since is not None

    # still away while JO is at home; leaving and coming back ends it
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    hass.states.async_set(JO, "home")
    await hass.async_block_till_done()
    assert coordinator.data.away is False
    assert coordinator.data.away_source is AwaySource.PRESENCE

    # switched off manually while nobody is home: the running delay still applies
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": "switch.heizplan_abwesend"}, blocking=True
    )
    await advance(hass, frozen, "2026-12-10T05:20:00+01:00")
    assert coordinator.data.away is True


async def test_presence_auto_off_and_on(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Without presence_auto nothing happens; switching it on applies presence."""
    coordinator = await setup_home(
        hass,
        setup_heizplan,
        persons={JO: "home"},
        settings={"presence_auto": False},
        away=True,
        away_source="manual",
    )
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    hass.states.async_set(JO, "home")
    await hass.async_block_till_done()
    assert coordinator.data.away is True  # nobody watched

    hass.states.async_set(JO, "not_home")
    await advance(hass, frozen, "2026-12-10T06:00:00+01:00")
    assert coordinator.data.away is True
    await coordinator.async_set_away(False)
    await hass.services.async_call(
        "heizplan", "set_settings", {"values": {"presence_auto": True}}, blocking=True
    )
    await hass.async_block_till_done()
    # JO left an hour ago; switching on ignores the manual switch, like the package
    assert coordinator.data.away is True
    assert coordinator.data.away_source is AwaySource.PRESENCE


async def test_delay_change_restarts_timer(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """A new delay applies to the running departure."""
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "home"})
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    await hass.services.async_call(
        "heizplan", "set_settings", {"values": {"away_delay_minutes": 5}}, blocking=True
    )
    await hass.async_block_till_done()
    assert coordinator.presence.away_due is not None
    assert coordinator.presence.away_due.isoformat() == "2026-12-10T04:05:00+00:00"
    await advance(hass, frozen, "2026-12-10T05:05:00+01:00")
    assert coordinator.data.away is True


async def test_return_ends_absence(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Coming home ends a running planned absence (end = current minute)."""
    coordinator = await setup_home(
        hass, setup_heizplan, persons={JO: "not_home"}, absences=[ABSENCE]
    )
    assert climate_calls.all()[-1] == (WOHNZIMMER, "temp", 16.0)
    await advance(hass, frozen, "2026-12-10T05:07:31+01:00")
    hass.states.async_set(JO, "home")
    await hass.async_block_till_done()
    absence = coordinator.data.absences[0]
    assert absence.end.isoformat() == "2026-12-10T05:07:00"
    assert events(coordinator, "absence_ended")[0]["source"] == "presence"
    assert coordinator.decisions[WOHNZIMMER].reason == "schedule"


async def test_return_keeps_absence_when_disabled(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """With absence_ends_on_return off the absence continues."""
    coordinator = await setup_home(
        hass,
        setup_heizplan,
        persons={JO: "not_home"},
        settings={"absence_ends_on_return": False},
        absences=[ABSENCE],
    )
    hass.states.async_set(JO, "home")
    await hass.async_block_till_done()
    assert coordinator.data.absences[0].end.isoformat() == "2026-12-20T18:00:00"


async def test_observe_mode_only_logs(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Observe mode: the package's settings decide; own data stays untouched."""
    set_legacy(
        hass,
        {WOHNZIMMER: LEGACY_PLAN},
        einstellungen={
            "abwesend_verzoegerung": 5,
            "urlaube": [{**ABSENCE, "von": ABSENCE["start"], "bis": ABSENCE["end"]}],
        },
    )
    hass.states.async_set(LEGACY_AWAY_ENTITY, "off")
    coordinator = await setup_home(
        hass, setup_heizplan, persons={JO: "home"}, mode=Mode.OBSERVE, absences=[ABSENCE]
    )
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    await advance(hass, frozen, "2026-12-10T05:05:00+01:00")  # package delay: 5 min
    assert coordinator.data.away is False
    assert events(coordinator, "would_set_away")[0]["away"] is True

    hass.states.async_set(JO, "home")
    await hass.async_block_till_done()
    assert coordinator.data.absences[0].end.isoformat() == "2026-12-20T18:00:00"
    assert events(coordinator, "would_end_absence")[0]["ids"] == ["a1"]
    assert climate_calls.all() == []


async def test_diagnostics_hide_presence_times(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """When the home was empty is personal: only event types remain."""
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "home"})
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    diag = await async_get_config_entry_diagnostics(hass, coordinator.entry)
    assert diag["runtime"]["away_due"] == REDACTED
    assert diag["presence"]["changed_at"] == REDACTED
    assert "presence_changed_at" not in diag["data"]

    await advance(hass, frozen, "2026-12-10T05:20:00+01:00")
    diag = await async_get_config_entry_diagnostics(hass, coordinator.entry)
    assert diag["data"]["away_since"] == REDACTED
    assert diag["runtime"]["away_since"] == REDACTED
    history = diag["runtime"]["history"]
    presence = [h for h in history if h["event"] in ("presence_nobody", "away")]
    assert presence == [
        {"event": "presence_nobody", "time": REDACTED},
        {"event": "away", "time": REDACTED},
    ]
    # other entries keep their details
    assert any(h["event"] == "set" and "time" in h and h["time"] != REDACTED for h in history)


async def test_ha_restart_resumes_from_stored_time(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """After a restart the persons' last change is the restart: the stored time counts."""
    await advance(hass, frozen, "2026-12-10T05:15:00+01:00")
    store_presence(hass_storage, False, "2026-12-10T04:00:00+00:00")  # left at 05:00 local
    coordinator = await setup_home(
        hass,
        setup_heizplan,
        persons={JO: "not_home"},  # restored at the restart (05:15)
    )
    assert coordinator.presence.away_due is not None
    assert coordinator.presence.away_due.isoformat() == "2026-12-10T04:20:00+00:00"
    await advance(hass, frozen, "2026-12-10T05:20:00+01:00")
    assert coordinator.data.away is True


async def test_presence_change_is_stored(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Every change of "anyone at home" is stored with its time (not in the data)."""
    store_presence(hass_storage, False, "2026-12-09T04:00:00+00:00")  # stale: someone is home now
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "home"})
    assert coordinator.presence.state.home is True
    assert coordinator.presence.state.changed_at is not None
    assert coordinator.presence.state.changed_at.isoformat() == "2026-12-10T04:00:00+00:00"
    await advance(hass, frozen, "2026-12-10T05:03:00+01:00")
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    assert coordinator.presence.state.home is False
    await advance(hass, frozen, "2026-12-10T05:03:10+01:00")
    assert hass_storage[PRESENCE_STORAGE_KEY]["data"] == {
        "home": False,
        "changed_at": "2026-12-10T04:03:00+00:00",
    }
    assert "presence_home" not in hass_storage["heizplan"]["data"]
    # written by the delayed save: nothing is pending any more
    assert coordinator.presence._dirty is False
    hass.states.async_set(JO, "home")
    await hass.async_block_till_done()
    assert coordinator.presence.state.home is True


async def test_unload_writes_the_presence_state(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """A change not yet written is flushed when the entry unloads."""
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "home"})
    assert await hass.config_entries.async_unload(coordinator.entry.entry_id)
    assert hass_storage[PRESENCE_STORAGE_KEY]["data"]["home"] is True


@pytest.mark.parametrize(
    ("arrived", "away"),
    [
        ("2026-12-10T03:00:00+00:00", True),  # manual away after the arrival: kept
        ("2026-12-10T03:45:00+00:00", False),  # arrived after the manual away: ends
    ],
)
async def test_ha_restart_keeps_manual_away_set_after_arrival(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
    arrived: str,
    away: bool,
) -> None:
    """After a restart the persons' last change is later than everything: the stored one counts."""
    await advance(hass, frozen, "2026-12-10T05:15:00+01:00")
    store_presence(hass_storage, True, arrived)
    coordinator = await setup_home(
        hass,
        setup_heizplan,
        persons={JO: "home"},  # restored at the restart (05:15), later than away_since
        away=True,
        away_source="manual",
        away_since="2026-12-10T03:30:00+00:00",
    )
    assert coordinator.data.away is away


async def test_settings_change_drops_stored_time(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """New settings start over from the persons' last change."""
    await advance(hass, frozen, "2026-12-10T05:15:00+01:00")
    store_presence(hass_storage, False, "2026-12-10T04:00:00+00:00")
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "not_home"})
    await hass.services.async_call(
        "heizplan", "set_settings", {"values": {"away_delay_minutes": 10}}, blocking=True
    )
    await hass.async_block_till_done()
    assert coordinator.presence.state.changed_at is not None
    assert coordinator.presence.state.changed_at.isoformat() == "2026-12-10T04:15:00+00:00"
    assert coordinator.presence.away_due is not None
    assert coordinator.presence.away_due.isoformat() == "2026-12-10T04:25:00+00:00"


async def test_observe_mode_does_not_use_stored_change(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Observe mode keeps its own data untouched (also the stored time)."""
    set_legacy(hass, {WOHNZIMMER: LEGACY_PLAN})
    store_presence(hass_storage, False, "2026-12-09T04:00:00+00:00")
    coordinator = await setup_home(
        hass,
        setup_heizplan,
        persons={JO: "home"},
        mode=Mode.OBSERVE,
    )
    # stale in observe mode: cleared, not used
    assert coordinator.presence.state == PresenceState()
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    assert coordinator.presence.state == PresenceState()
    assert coordinator.presence.away_due is not None
    assert coordinator.presence.away_due.isoformat() == "2026-12-10T04:20:00+00:00"


async def test_presence_state_not_exported_nor_imported(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """The stored presence change belongs to this installation's persons right now."""
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "home"})
    assert coordinator.presence.state.home is True
    export = await hass.services.async_call(
        "heizplan", "export", {}, blocking=True, return_response=True
    )
    assert export is not None
    assert "presence_home" not in export["data"]
    assert "presence_changed_at" not in export["data"]

    # an export of an older version (1.5) with the state in it: dropped by the migration
    imported = {**export["data"]}
    imported["presence_home"], imported["presence_changed_at"] = False, "2026-12-01T00:00:00+00:00"
    await hass.services.async_call(
        "heizplan",
        "import",
        {"data": {"version": 1, "minor_version": 5, "data": imported}},
        blocking=True,
    )
    assert coordinator.presence.state.home is True  # untouched by the import
    assert "presence_home" not in coordinator.data.to_dict()


@pytest.mark.parametrize(("person", "away"), [("not_home", True), ("home", False)])
async def test_presence_auto_on_applies_at_once(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
    person: str,
    away: bool,
) -> None:
    """Switching presence_auto on applies the presence without delay (package: gerade_an)."""
    coordinator = await setup_home(
        hass,
        setup_heizplan,
        persons={JO: "home"},
        settings={"presence_auto": False},
        away=not away,
        away_source="manual",
    )
    await advance(hass, frozen, "2026-12-10T05:02:00+01:00")
    hass.states.async_set(JO, person)  # just now (or still at home)
    await hass.async_block_till_done()
    await hass.services.async_call(
        "heizplan", "set_settings", {"values": {"presence_auto": True}}, blocking=True
    )
    await hass.async_block_till_done()
    assert coordinator.data.away is away
    assert coordinator.data.away_source is AwaySource.PRESENCE
    assert coordinator.presence.away_due is None


async def test_no_changes_after_stop(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """A task scheduled before the unload changes nothing afterwards."""
    coordinator = await setup_home(hass, setup_heizplan, persons={}, absences=[ABSENCE])
    coordinator.async_stop()
    await coordinator.async_set_away(True, AwaySource.PRESENCE)
    result = await coordinator.absences.async_end(source=AwaySource.PRESENCE)
    assert coordinator.data.away is False
    assert (result.ended, result.deleted) == ([], [])
    assert coordinator.data.absences[0].end.isoformat() == "2026-12-20T18:00:00"


OVERRIDES = {
    WOHNZIMMER: {
        "since": "2026-12-10T03:00:00+00:00",
        "until": None,
        "kind": "manual",
        "temperature": None,
    },
    "climate.bad": {
        "since": "2026-12-10T03:30:00+00:00",
        "until": "2026-12-10T20:00:00+00:00",
        "kind": "boost",
        "temperature": 24.0,
    },
}


async def test_automatic_away_clears_manual_and_boost_overrides(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Presence switching away on ends all manual changes and boosts, once."""
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "home"}, overrides=OVERRIDES)
    assert set(coordinator.data.overrides) == set(OVERRIDES)
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    await advance(hass, frozen, "2026-12-10T05:20:00+01:00")

    assert coordinator.data.away is True
    assert coordinator.data.overrides == {}
    cleared = events(coordinator, "overrides_cleared")
    assert len(cleared) == 1
    assert cleared[0]["rooms"] == sorted(OVERRIDES)
    # the room follows the away state although it was overridden
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "away")]


async def test_manual_away_keeps_overrides(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """A manually set away state leaves manual changes and boosts alone."""
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "home"}, overrides=OVERRIDES)
    await coordinator.async_set_away(True)
    assert set(coordinator.data.overrides) == set(OVERRIDES)
    assert not events(coordinator, "overrides_cleared")


async def test_observe_mode_away_keeps_overrides(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Observe mode only logs the automatic away state, overrides stay."""
    coordinator = await setup_home(
        hass, setup_heizplan, persons={JO: "home"}, mode=Mode.OBSERVE, overrides=OVERRIDES
    )
    await coordinator.async_set_away(True, AwaySource.PRESENCE)
    assert set(coordinator.data.overrides) == set(OVERRIDES)
    assert events(coordinator, "would_set_away")
    assert not events(coordinator, "overrides_cleared")


async def test_automatic_away_clears_once_and_plan_resumes_on_return(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Our own write is no new override, a second automatic "on" clears nothing, and
    the room follows its plan again once someone is back."""
    climate_calls.update_state = True
    coordinator = await setup_home(hass, setup_heizplan, persons={JO: "home"}, overrides=OVERRIDES)
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    await advance(hass, frozen, "2026-12-10T05:20:00+01:00")
    assert coordinator.data.away is True
    assert coordinator.data.overrides == {}  # also not through our own preset change

    # away already on: another automatic "on" changes nothing
    coordinator.data.overrides[WOHNZIMMER] = Override.from_dict(OVERRIDES[WOHNZIMMER])
    await coordinator.async_set_away(True, AwaySource.PRESENCE)
    assert WOHNZIMMER in coordinator.data.overrides
    assert len(events(coordinator, "overrides_cleared")) == 1
    coordinator.data.overrides.clear()

    climate_calls.clear()
    hass.states.async_set(JO, "home")
    await hass.async_block_till_done()
    assert coordinator.data.away is False
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "sleep")]  # the plan (22:00 slot)
    assert coordinator.data.overrides == {}


async def test_absence_still_beats_automatic_away(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """A planned absence keeps its priority: its temperature applies after the clearing."""
    coordinator = await setup_home(
        hass, setup_heizplan, persons={JO: "home"}, overrides=OVERRIDES, absences=[ABSENCE]
    )
    climate_calls.clear()
    hass.states.async_set(JO, "not_home")
    await hass.async_block_till_done()
    await advance(hass, frozen, "2026-12-10T05:20:00+01:00")
    assert coordinator.data.overrides == {}
    assert climate_calls.all()[-1] == (WOHNZIMMER, "temp", 16.0)

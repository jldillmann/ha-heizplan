"""``heizplan_event`` on the event bus and its German logbook messages."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import Context, Event, HomeAssistant
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import (
    async_capture_events,
)

from custom_components.heizplan import logbook
from custom_components.heizplan.const import DOMAIN, EVENT_HEIZPLAN
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.models import AwaySource
from custom_components.heizplan.runtime import LOGBOOK_EVENTS, EventLog

from .conftest import BAD, WOHNZIMMER, ClimateCalls, SetupHeizplan, advance, set_climate
from .test_services import call


def describer(hass: HomeAssistant) -> Callable[[Event], dict[str, Any]]:
    """The callback the logbook gets from ``async_describe_events``."""
    registered: list[tuple[str, str, Callable[[Event], dict[str, Any]]]] = []
    logbook.async_describe_events(hass, lambda *args: registered.append(args))
    assert [(domain, event) for domain, event, _ in registered] == [(DOMAIN, EVENT_HEIZPLAN)]
    return registered[0][2]


def named_rooms(hass: HomeAssistant) -> None:
    """Living room is an area of its thermostat, the bathroom only has a name."""
    area = ar.async_get(hass).async_create("Wohnzimmer")
    registry = er.async_get(hass)
    entry = registry.async_get_or_create(
        "climate", "better_thermostat", "wz", suggested_object_id="wohnzimmer"
    )
    assert entry.entity_id == WOHNZIMMER
    registry.async_update_entity(WOHNZIMMER, area_id=area.id)


def message(hass: HomeAssistant, **data: Any) -> str:
    entry = describe(hass, data)
    assert entry["name"] == "Heizplan"
    text: str = entry["message"]
    return text


def describe(hass: HomeAssistant, data: dict[str, Any]) -> dict[str, Any]:
    return describer(hass)(Event(EVENT_HEIZPLAN, data))


async def test_messages(hass: HomeAssistant, frozen: FrozenDateTimeFactory) -> None:
    named_rooms(hass)
    hass.states.async_set(BAD, "heat", {"friendly_name": "Bad"})
    day = "2026-12-10T05:00:00+00:00"  # 06:00 local
    # target set, per reason
    assert message(hass, event="set", entity_id=WOHNZIMMER, reason="schedule", target=21.0) == (
        "Wohnzimmer → 21,0 °C nach Plan"
    )
    assert message(hass, event="set", entity_id=BAD, reason="no_slot", target=18.5) == (
        "Bad → 18,5 °C nach Plan"
    )
    assert message(hass, event="set", entity_id=BAD, reason="away", target="eco") == (
        "Bad → Eco weil niemand zu Hause ist"
    )
    assert message(hass, event="set", entity_id=BAD, reason="absence", target=16) == (
        "Bad → 16,0 °C wegen geplanter Abwesenheit"
    )
    assert message(hass, event="set", entity_id=BAD, target=16.0) == "Bad → 16,0 °C"
    # where a scheduled target comes from
    for source, text in (
        ("plan", "nach Plan"),
        ("exception", "nach Ausnahme"),
        ("quick", "heute geändert"),
    ):
        assert (
            message(hass, event="set", entity_id=BAD, reason="schedule", source=source, target=20.0)
            == f"Bad → 20,0 °C {text}"
        )
    # German names of the presets (an unknown one as it is)
    for preset, name in (
        ("comfort", "Komfort"),
        ("eco", "Eco"),
        ("sleep", "Schlafen"),
        ("away", "Abwesend"),
        ("boost", "Boost"),
        ("home", "Zuhause"),
        ("activity", "Aktivität"),
        ("party", "party"),
    ):
        assert message(hass, event="set", entity_id=BAD, reason="away", target=preset) == (
            f"Bad → {name} weil niemand zu Hause ist"
        )
    # manual change: with the time, on another day with the date, without end
    assert message(
        hass, event="manual_change", entity_id=BAD, time=day, until="2026-12-10T07:30:00+00:00"
    ) == ("Bad manuell bis 08:30")
    assert message(
        hass, event="manual_change", entity_id=BAD, time=day, until="2026-12-11T07:30:00+00:00"
    ) == ("Bad manuell bis 11.12. 08:30")
    assert message(hass, event="manual_change", entity_id=BAD, time=day, until=None) == (
        "Bad manuell geändert (bis Zurücksetzen)"
    )
    # boost
    assert message(
        hass, event="boost", entity_id=WOHNZIMMER, time=day, until="2026-12-10T05:30:00+00:00"
    ) == ("Wohnzimmer Boost bis 06:30")
    assert message(hass, event="boost", entity_id=WOHNZIMMER, until=None) == "Wohnzimmer Boost"
    # ends of manual changes and boosts
    assert message(hass, event="override_expired", entity_id=BAD, kind="boost") == (
        "Bad: Boost beendet, Plan gilt wieder"
    )
    assert message(hass, event="override_expired", entity_id=BAD, kind="manual") == (
        "Bad: manuelle Änderung beendet, Plan gilt wieder"
    )
    # what applies afterwards
    assert message(
        hass, event="override_expired", entity_id=BAD, kind="manual", following="away"
    ) == ("Bad: manuelle Änderung beendet, Abwesend gilt")
    assert message(
        hass, event="override_expired", entity_id=BAD, kind="boost", following="absence"
    ) == ("Bad: Boost beendet, Geplante Abwesenheit gilt")
    assert message(hass, event="override_reset", entity_id=BAD, kind="boost") == (
        "Bad: Boost vorzeitig beendet"
    )
    assert message(hass, event="override_reset", entity_id=BAD, kind="manual") == (
        "Bad: manuelle Änderung zurückgesetzt"
    )
    # away, with the source
    assert message(hass, event="away", away=True, source="presence") == (
        "Abwesend an (Anwesenheitserkennung)"
    )
    assert message(hass, event="away", away=False, source="manual") == "Abwesend aus (von Hand)"
    assert message(hass, event="away", away=False) == "Abwesend aus"
    assert message(hass, event="overrides_cleared", reason="preheat_away", rooms=[BAD]) == (
        "Manuelle Änderungen und Boosts beendet (1 Raum): Abwesend durch Vorheizen"
    )
    assert message(hass, event="overrides_cleared", reason="x", rooms=[BAD, WOHNZIMMER]) == (
        "Manuelle Änderungen und Boosts beendet (2 Räume): Abwesend durch automatisch"
    )
    # absences
    assert message(
        hass, event="absence_set", start="2027-02-01T08:00:00", end="2027-02-08T18:00:00"
    ) == ("Geplante Abwesenheit angelegt: 01.02. 08:00 bis 08.02. 18:00")
    assert message(hass, event="absence_set") == "Geplante Abwesenheit angelegt"
    assert message(hass, event="absence_ended", ended=["a"], deleted=[], source="presence") == (
        "Geplante Abwesenheit beendet (Anwesenheitserkennung)"
    )
    assert (
        message(hass, event="absence_ended", ended=[], deleted=["a"])
        == "Geplante Abwesenheit gelöscht"
    )
    assert message(
        hass, event="absence_started", start="2027-02-01T08:00:00", end="2027-02-08T18:00:00"
    ) == ("Geplante Abwesenheit beginnt: 01.02. 08:00 bis 08.02. 18:00")
    assert message(hass, event="absence_ended", ended=["a"], deleted=[], source="schedule") == (
        "Geplante Abwesenheit beendet"
    )
    # pause, resume, exceptions
    assert message(hass, event="room_paused", entity_id=BAD) == "Bad: Plan pausiert"
    assert message(hass, event="room_resumed", entity_id=BAD) == "Bad: Plan fortgesetzt"
    assert message(
        hass, event="exception_set", entity_id=BAD, via="exception", day="2026-12-24", removed=False
    ) == ("Bad: Ausnahme für 24.12. gesetzt")
    assert message(
        hass, event="exception_set", entity_id=BAD, via="exception", day="2026-12-24", removed=True
    ) == ("Bad: Ausnahme für 24.12. entfernt")
    assert message(
        hass, event="exception_set", entity_id=BAD, via="today", day="2026-12-10", target=22.0
    ) == ("Bad: heute geändert auf 22,0 °C")
    assert message(
        hass, event="exception_set", entity_id=BAD, via="tomorrow", day="2026-12-11", target="eco"
    ) == ("Bad: morgen (11.12.) auf Eco")
    # backup
    assert message(hass, event="backup", rooms=3) == "Sicherung geschrieben (3 Räume)"
    assert message(hass, event="backup", rooms=1) == "Sicherung geschrieben (1 Raum)"
    # something unknown shows its name
    assert message(hass, event="surprise") == "surprise"


async def test_entry_links_the_room(hass: HomeAssistant) -> None:
    assert describe(hass, {"event": "set", "entity_id": BAD, "target": 20.0})["entity_id"] == BAD
    assert "entity_id" not in describe(hass, {"event": "backup", "entity_id": None, "rooms": 1})


async def test_only_whitelisted_events_are_fired(hass: HomeAssistant) -> None:
    events = async_capture_events(hass, EVENT_HEIZPLAN)
    log = EventLog(hass)
    for name in sorted(LOGBOOK_EVENTS):
        log.add(None, name)
    log.add(None, "error")
    log.add(WOHNZIMMER, "notify", kind="window")
    await hass.async_block_till_done()
    assert [e.data["event"] for e in events] == sorted(LOGBOOK_EVENTS)
    assert len(log) == len(LOGBOOK_EVENTS) + 2  # everything is in the log for diagnostics
    # without Home Assistant (unit tests, tools) nothing is fired
    EventLog().add(None, "set")


async def test_events_of_a_day(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    climate_calls.update_state = True
    events = async_capture_events(hass, EVENT_HEIZPLAN)
    set_climate(hass, WOHNZIMMER, preset_mode="none", temperature=21.0)
    entry = await setup_heizplan()
    coordinator: HeizplanCoordinator = entry.runtime_data

    # the target set at start: in the context of the climate call
    assert [e.data["event"] for e in events] == ["set"]
    first = events[0]
    assert first.data["entity_id"] == WOHNZIMMER
    assert first.data["target"] == "sleep"
    assert first.data["trigger"] == "start"
    call_contexts = {call.context.id for call in climate_calls.calls}
    assert first.context.id in call_contexts
    assert message(hass, **first.data) == "climate.wohnzimmer → Schlafen nach Plan"

    # 06:00: the plan
    events.clear()
    await advance(hass, frozen, "2026-12-10T06:00:01+01:00")
    assert [(e.data["event"], e.data["target"]) for e in events] == [("set", 21.0)]

    # a manual change: in the context of the one who made it
    events.clear()
    user = Context(user_id="user-1")
    set_climate(hass, WOHNZIMMER, preset_mode="none", temperature=23.0, context=user)
    await hass.async_block_till_done()
    manual = [e for e in events if e.data["event"] == "manual_change"]
    assert len(manual) == 1
    assert manual[0].context.id == user.id
    assert manual[0].context.user_id == "user-1"
    assert manual[0].data["until"] == "2026-12-10T22:00:00+01:00"

    # reset, boost, expiry of the boost
    events.clear()
    await call(hass, "reset_override", {"entity_id": WOHNZIMMER})
    await call(hass, "boost", {"entity_id": WOHNZIMMER, "minutes": 10})
    await advance(hass, frozen, "2026-12-10T06:15:00+01:00")
    names = [(e.data["event"], e.data.get("kind")) for e in events if e.data["event"] != "set"]
    assert names == [("override_reset", "manual"), ("boost", None), ("override_expired", "boost")]
    boost = next(e for e in events if e.data["event"] == "boost")
    assert boost.context.id in {c.context.id for c in climate_calls.calls}

    # away and absence
    events.clear()
    await coordinator.async_set_away(True, AwaySource.PRESENCE)
    await call(
        hass,
        "set_absence",
        {"start": "2026-12-12T08:00:00", "end": "2026-12-14T18:00:00"},
    )
    kinds = [e.data["event"] for e in events]
    assert "away" in kinds
    assert "absence_set" in kinds
    away = next(e for e in events if e.data["event"] == "away")
    assert (away.data["away"], away.data["source"]) == (True, "presence")


@pytest.mark.parametrize("source", [AwaySource.PRESENCE, AwaySource.PREHEAT])
async def test_automatic_away_clears_overrides(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    source: AwaySource,
) -> None:
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    coordinator: HeizplanCoordinator = entry.runtime_data
    await call(hass, "boost", {"entity_id": WOHNZIMMER})
    events = async_capture_events(hass, EVENT_HEIZPLAN)
    await coordinator.async_set_away(True, source)
    cleared = next(e for e in events if e.data["event"] == "overrides_cleared")
    assert cleared.data["rooms"] == [WOHNZIMMER]
    assert f"Abwesend durch {logbook.SOURCES[str(source)]}" in message(hass, **cleared.data)


async def test_absence_end_event(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    coordinator: HeizplanCoordinator = entry.runtime_data
    events = async_capture_events(hass, EVENT_HEIZPLAN)
    response = await call(
        hass,
        "set_absence",
        {"start": "2026-12-10T05:00:00", "end": "2026-12-14T18:00:00"},
        return_response=True,
    )
    await coordinator.absences.async_end(response["id"])
    assert [e.data["event"] for e in events if e.data["event"].startswith("absence")] == [
        "absence_set",
        "absence_started",
        "absence_ended",
    ]
    ended = next(e for e in events if e.data["event"] == "absence_ended")
    assert ended.data["ended"] == [response["id"]]


async def test_absence_begins_and_ends_by_itself(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    await setup_heizplan()
    events = async_capture_events(hass, EVENT_HEIZPLAN)
    await call(hass, "set_absence", {"start": "2026-12-10T08:00:00", "end": "2026-12-10T12:00:00"})
    await advance(hass, frozen, "2026-12-10T08:00:30+01:00")
    await advance(hass, frozen, "2026-12-10T12:00:30+01:00")
    names = [e.data["event"] for e in events if e.data["event"].startswith("absence")]
    assert names == ["absence_set", "absence_started", "absence_ended"]
    ended = events[-1] if events[-1].data["event"] == "absence_ended" else None
    assert ended is None or ended.data["source"] == "schedule"


async def test_a_running_absence_is_not_a_beginning_after_a_restart(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    events = async_capture_events(hass, EVENT_HEIZPLAN)
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    await setup_heizplan(
        absences=[
            {
                "id": "a1",
                "name": "",
                "start": "2026-12-09T08:00",
                "end": "2026-12-12T18:00",
                "temp": 16.0,
                "temps": {},
            }
        ]
    )
    assert "absence_started" not in [e.data["event"] for e in events]


async def test_pause_resume_exception_and_source_events(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    climate_calls.update_state = True
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    coordinator: HeizplanCoordinator = entry.runtime_data
    events = async_capture_events(hass, EVENT_HEIZPLAN)

    await coordinator.async_set_room_enabled(WOHNZIMMER, False)
    await coordinator.async_set_room_enabled(WOHNZIMMER, True)
    assert [e.data["event"] for e in events if e.data["event"].startswith("room_")] == [
        "room_paused",
        "room_resumed",
    ]

    def sources() -> list[str]:
        return [e.data["source"] for e in events if e.data["event"] == "set"]

    # an exception of the day by hand: "nach Ausnahme"
    events.clear()
    await call(
        hass,
        "set_exception",
        {"entity_id": WOHNZIMMER, "date": "2026-12-10", "slots": [{"t": "04:00", "temp": 19.0}]},
    )
    exception = next(e for e in events if e.data["event"] == "exception_set")
    assert (exception.data["via"], exception.data["day"], exception.data["removed"]) == (
        "exception",
        "2026-12-10",
        False,
    )
    assert sources() == ["exception"]

    # a quick action: "heute geändert"
    events.clear()
    await call(hass, "set_today", {"entity_id": WOHNZIMMER, "temperature": 22.0})
    quick = next(e for e in events if e.data["event"] == "exception_set")
    assert (quick.data["via"], quick.data["target"]) == ("today", 22.0)
    assert sources() == ["quick"]
    assert "heute geändert" in message(
        hass, **next(e for e in events if e.data["event"] == "set").data
    )

    # removing the exception: the plan again
    events.clear()
    await call(hass, "set_exception", {"entity_id": WOHNZIMMER, "date": "2026-12-10"})
    assert sources() == ["plan"]


async def test_expired_override_tells_what_follows(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    coordinator: HeizplanCoordinator = entry.runtime_data
    events = async_capture_events(hass, EVENT_HEIZPLAN)
    await call(hass, "boost", {"entity_id": WOHNZIMMER, "minutes": 10})
    await coordinator.async_set_away(True)
    await advance(hass, frozen, "2026-12-10T05:15:00+01:00")
    expired = next(e for e in events if e.data["event"] == "override_expired")
    assert expired.data["following"] == "away"
    assert message(hass, **expired.data).endswith("Boost beendet, Abwesend gilt")

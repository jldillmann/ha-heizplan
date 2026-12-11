"""Holidays from a calendar (holidays.py)."""

from __future__ import annotations

import asyncio
from dataclasses import replace
from datetime import date, datetime
import logging
from typing import Any
from unittest.mock import patch

from freezegun.api import FrozenDateTimeFactory
from homeassistant.const import STATE_UNAVAILABLE
from homeassistant.core import (
    CoreState,
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import issue_registry as ir
import pytest
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.heizplan.const import DOMAIN, Mode
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.holidays import CACHE_KEY, calendar_issue_id, parse_events

from .conftest import (
    WOHNZIMMER,
    ClimateCalls,
    SetupHeizplan,
    legacy_plan,
    room,
    set_climate,
    set_legacy,
)

CALENDAR = "calendar.feiertage"
# Thursday 2026-12-10 is the frozen "today"; Sunday's plan differs.
PLAN = room({"t": "04:00", "temp": 20.5})
PLAN["days"][6] = [{"t": "04:00", "temp": 19.0}]
SETTINGS = {"holidays": True, "holiday_calendar": CALENDAR}


class FakeCalendar:
    """Fake ``calendar.get_events``: records calls, may block or fail."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.calls: list[dict[str, Any]] = []
        self.events: list[dict[str, Any]] = [{"start": "2026-12-10", "summary": "Testtag"}]
        self.gate: asyncio.Event | None = None
        self.error: Exception | None = None
        hass.services.async_register(
            "calendar", "get_events", self.handle, supports_response=SupportsResponse.ONLY
        )

    async def handle(self, call: ServiceCall) -> ServiceResponse:
        self.calls.append(dict(call.data))
        events = self.events  # as when the call started
        if self.gate is not None:
            await self.gate.wait()
        if self.error is not None:
            raise self.error
        return {call.data["entity_id"]: {"events": events}}


@pytest.fixture(autouse=True)
def thermostat_follows(climate_calls: ClimateCalls) -> None:
    """The fake thermostat takes every value it is given."""
    climate_calls.update_state = True


@pytest.fixture
def calendar(hass: HomeAssistant) -> FakeCalendar:
    hass.states.async_set(CALENDAR, "off")
    return FakeCalendar(hass)


def coordinator_of(entry: Any) -> HeizplanCoordinator:
    coordinator: HeizplanCoordinator = entry.runtime_data
    return coordinator


async def settle(hass: HomeAssistant) -> None:
    await hass.async_block_till_done(wait_background_tasks=True)


async def at(hass: HomeAssistant, freezer: FrozenDateTimeFactory, when: str) -> None:
    freezer.move_to(when)
    async_fire_time_changed(hass)
    await settle(hass)


async def test_first_evaluation_uses_loaded_holidays(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    calendar: FakeCalendar,
) -> None:
    """The first evaluation waits for the holidays: today is a holiday -> Sunday plan."""
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    entry = await setup_heizplan({WOHNZIMMER: PLAN}, settings=SETTINGS)
    await settle(hass)

    assert climate_calls.all() == [(WOHNZIMMER, "temp", 19.0)]
    assert calendar.calls == [
        {
            "entity_id": CALENDAR,
            "start_date_time": "2026-12-02T00:00:00+01:00",
            "end_date_time": "2027-02-10T00:00:00+01:00",
        }
    ]
    coordinator = coordinator_of(entry)
    assert coordinator.holiday_calendar.holidays == {date(2026, 12, 10): "Testtag"}
    assert coordinator.snapshot().holidays == frozenset({date(2026, 12, 10)})


async def test_first_evaluation_does_not_wait_forever(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    calendar: FakeCalendar,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """A hanging calendar: evaluate with the weekday plan, re-evaluate once loaded."""
    calendar.gate = asyncio.Event()
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    with patch("custom_components.heizplan.holidays.HOLIDAY_WAIT_SECONDS", 0):
        await setup_heizplan({WOHNZIMMER: PLAN}, settings=SETTINGS)
        await hass.async_block_till_done()
        assert climate_calls.all() == [(WOHNZIMMER, "temp", 20.5)]
        assert "evaluating without them" in caplog.text

        calendar.gate.set()
        await settle(hass)
    assert climate_calls.all()[-1] == (WOHNZIMMER, "temp", 19.0)


async def test_no_evaluation_before_the_holidays_are_loaded(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    calendar: FakeCalendar,
) -> None:
    """An evaluation requested during startup waits for the holidays too."""
    set_climate(hass, WOHNZIMMER, state=STATE_UNAVAILABLE, temperature=18.0)
    hass.set_state(CoreState.starting)
    with patch("custom_components.heizplan.holidays.HOLIDAY_WAIT_SECONDS", 5):
        await setup_heizplan({WOHNZIMMER: PLAN}, settings=SETTINGS)
        set_climate(hass, WOHNZIMMER, temperature=18.0)  # online: catch-up evaluation
        for _ in range(10):
            await asyncio.sleep(0)
        assert climate_calls.all() == []

        hass.set_state(CoreState.running)
        hass.bus.async_fire("homeassistant_started")
        await settle(hass)
    assert climate_calls.all() == [(WOHNZIMMER, "temp", 19.0)]


async def test_reload_at_midnight(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    calendar: FakeCalendar,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Daily reload at local midnight; unchanged holidays evaluate nothing again."""
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    entry = await setup_heizplan({WOHNZIMMER: PLAN}, settings=SETTINGS)
    await settle(hass)
    holidays = coordinator_of(entry).holiday_calendar

    calendar.events = [
        {"start": "2026-12-10", "summary": "Testtag"},
        {"start": "2026-12-25", "summary": "1. Weihnachtstag"},
    ]
    await at(hass, frozen, "2026-12-10T23:59:59+01:00")
    assert len(calendar.calls) == 1
    await at(hass, frozen, "2026-12-11T00:00:00+01:00")
    assert len(calendar.calls) == 2
    assert calendar.calls[1]["start_date_time"] == "2026-12-03T00:00:00+01:00"
    assert holidays.holidays == {
        date(2026, 12, 10): "Testtag",
        date(2026, 12, 25): "1. Weihnachtstag",
    }

    history = len(coordinator_of(entry).history)
    await at(hass, frozen, "2026-12-12T00:00:00+01:00")
    assert len(calendar.calls) == 3
    assert not any(h["event"] == "holidays" for h in list(coordinator_of(entry).history)[history:])


async def test_reload_when_the_setting_changes(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    calendar: FakeCalendar,
) -> None:
    """Another calendar is loaded at once; no calendar means no holidays."""
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    entry = await setup_heizplan({WOHNZIMMER: PLAN})
    await settle(hass)
    coordinator = coordinator_of(entry)
    assert calendar.calls == []
    assert climate_calls.all() == [(WOHNZIMMER, "temp", 20.5)]

    settings = coordinator.data.settings
    await coordinator.async_set_settings(replace(settings, **SETTINGS))
    await settle(hass)
    assert len(calendar.calls) == 1
    assert climate_calls.all()[-1] == (WOHNZIMMER, "temp", 19.0)

    # other settings do not reload
    await coordinator.async_set_settings(replace(coordinator.data.settings, boost_minutes=20))
    await settle(hass)
    assert len(calendar.calls) == 1

    await coordinator.async_set_settings(replace(coordinator.data.settings, holiday_calendar=""))
    await settle(hass)
    assert coordinator.holiday_calendar.holidays == {}
    assert climate_calls.all()[-1] == (WOHNZIMMER, "temp", 20.5)


async def test_overlapping_loads_keep_the_newest_calendar(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    calendar: FakeCalendar,
) -> None:
    """A slow load of the old calendar never overwrites the new calendar's holidays."""
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    entry = await setup_heizplan({WOHNZIMMER: PLAN}, settings=SETTINGS)
    await settle(hass)
    coordinator = coordinator_of(entry)
    holidays = coordinator.holiday_calendar

    calendar.gate = asyncio.Event()
    calendar.events = [{"start": "2026-12-11", "summary": "Alt"}]
    holidays._request_load("midnight")  # slow load of the old calendar
    await hass.async_block_till_done()
    assert len(calendar.calls) == 2

    hass.states.async_set("calendar.neu", "off")
    calendar.events = [{"start": "2026-12-12", "summary": "Neu"}]
    await coordinator.async_set_settings(
        replace(coordinator.data.settings, holiday_calendar="calendar.neu")
    )
    await hass.async_block_till_done()
    assert len(calendar.calls) == 2  # the new load waits for the old one

    calendar.gate.set()
    await settle(hass)
    assert [c["entity_id"] for c in calendar.calls] == [CALENDAR, CALENDAR, "calendar.neu"]
    assert holidays.holidays == {date(2026, 12, 12): "Neu"}
    assert holidays.calendar == "calendar.neu"


def cache(data: dict[str, Any]) -> dict[str, Any]:
    return {"version": 1, "minor_version": 1, "key": CACHE_KEY, "data": data}


async def test_cached_holidays_until_the_first_load(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    calendar: FakeCalendar,
) -> None:
    """After a restart the cached holidays apply while the calendar is not there yet."""
    hass_storage[CACHE_KEY] = cache(
        {"calendar": CALENDAR, "holidays": {"2026-12-10": "Aus dem Cache", "kaputt": "x"}}
    )
    hass.states.async_set(CALENDAR, STATE_UNAVAILABLE)
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    entry = await setup_heizplan({WOHNZIMMER: PLAN}, settings=SETTINGS)
    await settle(hass)
    assert calendar.calls == []
    assert climate_calls.all() == [(WOHNZIMMER, "temp", 19.0)]
    assert coordinator_of(entry).holiday_calendar.holidays == {date(2026, 12, 10): "Aus dem Cache"}

    calendar.events = [{"start": "2026-12-11", "summary": "Frisch"}]
    hass.states.async_set(CALENDAR, "off")
    await settle(hass)
    assert coordinator_of(entry).holiday_calendar.holidays == {date(2026, 12, 11): "Frisch"}
    assert hass_storage[CACHE_KEY]["data"] == {
        "calendar": CALENDAR,
        "holidays": {"2026-12-11": "Frisch"},
    }


@pytest.mark.parametrize(
    "data",
    [
        {"calendar": "calendar.anderer", "holidays": {"2026-12-10": "Fremd"}},
        {"calendar": CALENDAR, "holidays": None},
    ],
)
async def test_cache_of_another_calendar_is_ignored(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    calendar: FakeCalendar,
    data: dict[str, Any],
) -> None:
    hass_storage[CACHE_KEY] = cache(data)
    hass.states.async_set(CALENDAR, STATE_UNAVAILABLE)
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    entry = await setup_heizplan({WOHNZIMMER: PLAN}, settings=SETTINGS)
    await settle(hass)
    assert coordinator_of(entry).holiday_calendar.holidays == {}
    assert climate_calls.all() == [(WOHNZIMMER, "temp", 20.5)]


async def test_missing_calendar_is_a_repair_issue(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    issue_registry: ir.IssueRegistry,
) -> None:
    """A calendar that does not exist: repair issue; it appears -> loaded, issue gone."""
    calendar = FakeCalendar(hass)  # no state: the entity does not exist
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    entry = await setup_heizplan({WOHNZIMMER: PLAN}, settings=SETTINGS)
    await settle(hass)
    issue = issue_registry.async_get_issue(DOMAIN, calendar_issue_id(CALENDAR))
    assert issue is not None
    assert issue.translation_placeholders == {"entity_id": CALENDAR}
    assert calendar.calls == []
    assert climate_calls.all() == [(WOHNZIMMER, "temp", 20.5)]

    hass.states.async_set(CALENDAR, "off")
    await settle(hass)
    assert issue_registry.async_get_issue(DOMAIN, calendar_issue_id(CALENDAR)) is None
    assert coordinator_of(entry).holiday_calendar.holidays == {date(2026, 12, 10): "Testtag"}
    assert climate_calls.all()[-1] == (WOHNZIMMER, "temp", 19.0)


async def test_unavailable_calendar_and_errors_keep_holidays(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    calendar: FakeCalendar,
    frozen: FrozenDateTimeFactory,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Unavailable calendar or a failing call: the last holidays stay (like the package)."""
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    entry = await setup_heizplan({WOHNZIMMER: PLAN}, settings=SETTINGS)
    await settle(hass)
    holidays = coordinator_of(entry).holiday_calendar

    hass.states.async_set(CALENDAR, STATE_UNAVAILABLE)
    await at(hass, frozen, "2026-12-11T00:00:00+01:00")
    assert len(calendar.calls) == 1  # not called while unavailable
    assert holidays.holidays == {date(2026, 12, 10): "Testtag"}

    calendar.error = HomeAssistantError("kaputt")
    with caplog.at_level(logging.WARNING):
        hass.states.async_set(CALENDAR, "off")  # available again -> reload
        await settle(hass)
    assert len(calendar.calls) == 2
    assert "Could not load the holidays" in caplog.text
    assert holidays.holidays == {date(2026, 12, 10): "Testtag"}

    hass.states.async_set(CALENDAR, "on")  # no availability change: no reload
    await settle(hass)
    assert len(calendar.calls) == 2


async def test_observe_mode_uses_the_package_holidays(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    calendar: FakeCalendar,
) -> None:
    """In observe mode the package's holidays are authoritative."""
    set_legacy(
        hass,
        {WOHNZIMMER: legacy_plan({"t": "04:00", "temp": 20.5})},
        feiertage={"2026-12-24": "Heiligabend"},
    )
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    entry = await setup_heizplan({WOHNZIMMER: PLAN}, mode=Mode.OBSERVE, settings=SETTINGS)
    await settle(hass)
    coordinator = coordinator_of(entry)
    assert coordinator.holiday_calendar.holidays == {date(2026, 12, 10): "Testtag"}
    assert coordinator.decision_inputs().holidays == {date(2026, 12, 24)}


async def test_unload_stops_loading(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    calendar: FakeCalendar,
    frozen: FrozenDateTimeFactory,
) -> None:
    """After unloading nothing reloads at midnight."""
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    entry = await setup_heizplan({WOHNZIMMER: PLAN}, settings=SETTINGS)
    await settle(hass)
    assert await hass.config_entries.async_unload(entry.entry_id)
    await at(hass, frozen, "2026-12-11T00:00:00+01:00")
    hass.states.async_set(CALENDAR, STATE_UNAVAILABLE)
    hass.states.async_set(CALENDAR, "off")
    await settle(hass)
    assert len(calendar.calls) == 1


WINDOW = (date(2026, 12, 1), date(2027, 1, 31))


async def test_no_load_or_tracking_after_stop(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    calendar: FakeCalendar,
) -> None:
    """A load that was in flight when the entry unloaded does not subscribe again."""
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    entry = await setup_heizplan({WOHNZIMMER: PLAN}, settings=SETTINGS)
    await settle(hass)
    holidays = coordinator_of(entry).holiday_calendar
    calendar.gate = asyncio.Event()
    holidays.calendar = "calendar.vorher"  # the in-flight load re-subscribes
    holidays._request_load("midnight")
    await hass.async_block_till_done()
    assert len(calendar.calls) == 2

    holidays.async_stop()
    holidays._track(CALENDAR)
    assert holidays._unsub_state is None
    calendar.gate.set()
    await settle(hass)
    await holidays.async_load("late")
    assert len(calendar.calls) == 2
    hass.states.async_set(CALENDAR, STATE_UNAVAILABLE)
    hass.states.async_set(CALENDAR, "off")
    await settle(hass)
    assert len(calendar.calls) == 2


@pytest.mark.parametrize(
    ("start", "end", "expected"),
    [
        # all-day events: end is exclusive
        ("2026-12-25", "2026-12-26", ["2026-12-25"]),
        ("2026-12-24", "2026-12-27", ["2026-12-24", "2026-12-25", "2026-12-26"]),
        ("2026-12-25", None, ["2026-12-25"]),
        ("2026-12-25", "2026-12-25", ["2026-12-25"]),
        (date(2026, 12, 25), date(2026, 12, 27), ["2026-12-25", "2026-12-26"]),
        # timed events: every local date touched (Berlin)
        ("2026-12-25T10:00:00+01:00", "2026-12-25T12:00:00+01:00", ["2026-12-25"]),
        ("2026-12-25T23:30:00+00:00", "2026-12-26T01:00:00+00:00", ["2026-12-26"]),
        ("2026-12-25T22:00:00+01:00", "2026-12-26T00:00:00+01:00", ["2026-12-25"]),
        ("2026-12-25T22:00:00+01:00", "2026-12-26T00:00:01+01:00", ["2026-12-25", "2026-12-26"]),
        ("2026-12-25T10:00:00", "kaputt", ["2026-12-25"]),
        (
            datetime(2026, 12, 25, 23, 0),
            datetime(2026, 12, 27, 1, 0),
            ["2026-12-25", "2026-12-26", "2026-12-27"],
        ),
        # invalid
        ("kein Datum", "2026-12-26", []),
        (None, None, []),
        (42, None, []),
    ],
)
async def test_parse_events(hass: HomeAssistant, start: Any, end: Any, expected: list[str]) -> None:
    """Every local date an event covers counts (unlike the package: start only)."""
    await hass.config.async_set_time_zone("Europe/Berlin")
    response = {CALENDAR: {"events": [{"start": start, "end": end, "summary": "Tag"}, "kaputt"]}}
    assert parse_events(response, CALENDAR, WINDOW) == {
        date.fromisoformat(d): "Tag" for d in expected
    }


def test_parse_events_without_events() -> None:
    assert parse_events({}, CALENDAR, WINDOW) == {}
    assert parse_events({CALENDAR: {"events": None}}, CALENDAR, WINDOW) == {}


async def test_multi_day_events_are_limited_to_the_window(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    calendar: FakeCalendar,
) -> None:
    """Multi-day events count on every day, but only within today -8 ... today +61."""
    calendar.events = [
        # crosses the lower edge (2026-12-02): only 12-02 and 12-03 remain
        {"start": "2026-11-30", "end": "2026-12-04", "summary": "Vorher"},
        {"start": "2026-12-23", "end": "2026-12-27", "summary": "Weihnachtsferien"},
        # crosses the upper edge (window ends before 2027-02-10): 02-08 and 02-09 remain
        {
            "start": "2027-02-08T08:00:00+01:00",
            "end": "2027-02-12T08:00:00+01:00",
            "summary": "Nachher",
        },
    ]
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    entry = await setup_heizplan({WOHNZIMMER: PLAN}, settings=SETTINGS)
    await settle(hass)
    holidays = coordinator_of(entry).holiday_calendar.holidays
    assert sorted(d.isoformat() for d in holidays) == [
        "2026-12-02",
        "2026-12-03",
        "2026-12-23",
        "2026-12-24",
        "2026-12-25",
        "2026-12-26",
        "2027-02-08",
        "2027-02-09",
    ]
    assert holidays[date(2026, 12, 24)] == "Weihnachtsferien"

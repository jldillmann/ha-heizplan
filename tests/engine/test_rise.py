"""Next planned rise of a room's temperature (``engine.next_rise``)."""

from __future__ import annotations

from datetime import date, datetime, timedelta

from custom_components.heizplan.engine import Rise, RoomTraits, next_rise
from custom_components.heizplan.models import (
    Absence,
    HeizplanData,
    Override,
    OverrideKind,
    RoomPlan,
)
from custom_components.heizplan.settings import Settings

from .helpers import BERLIN, THU, local, plan, slot
from .test_resolve import NOW, OTHER, ROOM

FRI = THU.replace(day=11)
SAT = THU.replace(day=12)
DAY = [slot("06:00", 21), slot("22:00", 17)]


def rise_of(
    data: HeizplanData,
    now: datetime = NOW,
    holidays: set[date] | None = None,
    traits: RoomTraits | None = None,
) -> Rise | None:
    rooms = {ROOM: traits} if traits is not None else {}
    return next_rise(data, now, BERLIN, holidays or set(), rooms)


def house(
    room_plan: RoomPlan | None = None,
    *,
    overrides: dict[str, Override] | None = None,
    absences: list[Absence] | None = None,
    settings: Settings | None = None,
    away: bool = False,
) -> HeizplanData:
    return HeizplanData(
        rooms={ROOM: room_plan or plan(every_day=DAY)},
        overrides=overrides or {},
        absences=absences or [],
        settings=settings or Settings(),
        away=away,
    )


def absence(start: datetime, end: datetime, temperature: float) -> Absence:
    return Absence(id="u1", start=start, end=end, temperature=temperature)


def test_a_drop_is_no_rise_the_next_morning_is() -> None:
    assert rise_of(house()) == Rise(local(FRI, "06:00"), ROOM, 21.0, 4.0)


def test_the_earliest_room_wins_and_the_room_order_breaks_ties() -> None:
    early = plan(every_day=[slot("05:30", 20), slot("22:00", 17)])
    late = plan(every_day=[slot("06:00", 22), slot("22:00", 16)])
    assert rise_of(HeizplanData(rooms={ROOM: late, OTHER: early})) == Rise(
        local(FRI, "05:30"), OTHER, 20.0, 3.0
    )
    same = HeizplanData(rooms={ROOM: early, OTHER: early}, order=[OTHER, ROOM])
    at = local(FRI, "05:30")
    assert rise_of(same) == Rise(at, OTHER, 20.0, 3.0, (Rise(at, ROOM, 20.0, 3.0),))
    # an earlier room found later drops the ones found before
    third = "climate.flur"
    rooms = {ROOM: late, OTHER: late, third: early}
    assert rise_of(HeizplanData(rooms=rooms)) == Rise(at, third, 20.0, 3.0)


def test_paused_plans_and_equal_temperatures_do_not_count() -> None:
    flat = plan(every_day=[slot("06:00", 20), slot("22:00", 20)])
    paused = plan(every_day=DAY, enabled=False)
    assert rise_of(HeizplanData(rooms={ROOM: flat, OTHER: paused})) is None


def test_a_preset_counts_with_its_temperature_only_when_known() -> None:
    data = house(plan(every_day=[slot("06:00", preset="comfort"), slot("22:00", 17)]))
    assert rise_of(data) is None
    known = rise_of(data, traits=RoomTraits(preset_temperatures={"comfort": 21.5}))
    assert known == Rise(local(FRI, "06:00"), ROOM, 21.5, 4.5)


def test_a_date_exception_and_a_holiday_change_the_morning() -> None:
    later = house(plan(every_day=DAY, exceptions={FRI: [slot("09:00", 22)]}))
    assert rise_of(later) == Rise(local(FRI, "09:00"), ROOM, 22.0, 5.0)

    week = plan(days={6: [slot("08:00", 21), slot("22:00", 17)]}, every_day=DAY)
    holiday = house(week, settings=Settings(holidays=True, holiday_weekday=6))
    assert rise_of(holiday, holidays={FRI}) == Rise(local(FRI, "08:00"), ROOM, 21.0, 4.0)


def test_the_end_and_the_start_of_a_planned_absence() -> None:
    running = absence(datetime(2026, 12, 9, 8), datetime(2026, 12, 10, 18), 15)
    assert rise_of(house(absences=[running])) == Rise(local(THU, "18:00"), ROOM, 21.0, 6.0)

    warm = absence(datetime(2026, 12, 11, 2), datetime(2026, 12, 11, 5), 19)
    assert rise_of(house(absences=[warm])) == Rise(local(FRI, "02:00"), ROOM, 19.0, 2.0)


def test_the_end_of_a_manual_change_counts_from_the_setpoint() -> None:
    data = house(overrides={ROOM: Override(since=NOW, until=local(FRI, "07:00"))})
    # setpoint unknown: no rise at 07:00 (06:00 is still manual), the next morning is
    assert rise_of(data) == Rise(local(SAT, "06:00"), ROOM, 21.0, 4.0)
    lowered = rise_of(data, traits=RoomTraits(setpoint=17.0))
    assert lowered == Rise(local(FRI, "07:00"), ROOM, 21.0, 4.0)


def test_a_boost_ending_is_no_rise_and_until_reset_hides_everything() -> None:
    boost = Override(since=NOW, until=local(THU, "13:00"), kind=OverrideKind.BOOST)
    result = rise_of(house(overrides={ROOM: boost}), traits=RoomTraits(setpoint=24.0))
    assert result == Rise(local(FRI, "06:00"), ROOM, 21.0, 4.0)

    forever = house(overrides={ROOM: Override(since=NOW, until=None)})
    assert rise_of(forever, traits=RoomTraits(setpoint=17.0)) is None


def test_away_hides_the_plan_but_not_the_way_back_from_an_absence() -> None:
    assert rise_of(house(away=True)) is None
    # after the absence the away temperature applies (not the plan): 15 -> 17 °C
    running = absence(datetime(2026, 12, 9, 8), datetime(2026, 12, 10, 18), 15)
    assert rise_of(house(away=True, absences=[running])) == Rise(
        local(THU, "18:00"), ROOM, Settings().away_temperature, Settings().away_temperature - 15
    )


def test_an_absence_beyond_the_slot_window_is_compared_with_its_eve() -> None:
    far = absence(datetime(2026, 12, 25, 12), datetime(2026, 12, 30, 12), 19)
    flat = plan(every_day=[slot("06:00", 18)])
    assert rise_of(house(flat, absences=[far])) == Rise(
        local(THU.replace(day=25), "12:00"), ROOM, 19.0, 1.0
    )
    # beyond the window the slots are not candidates: a colder absence there is no rise
    # at its end, although the plan of that day is warmer than the eve of its start
    cold = absence(datetime(2026, 12, 25, 12), datetime(2026, 12, 30, 12), 15)
    assert rise_of(house(flat, absences=[cold])) == Rise(
        local(THU.replace(day=30), "12:00"), ROOM, 18.0, 3.0
    )


def test_a_slot_in_the_repeated_hour_rises_at_its_first_occurrence() -> None:
    # 2026-10-25: Berlin goes from +02:00 back to +01:00 at 03:00
    sunday = date(2026, 10, 25)
    data = house(plan(every_day=[slot("02:30", 21), slot("22:00", 17)]))
    result = rise_of(data, local(date(2026, 10, 24), "23:00"))
    assert result is not None
    assert result.at == local(sunday, "02:30", fold=0)
    assert result.at.utcoffset() == timedelta(hours=2)

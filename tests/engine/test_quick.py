"""Quick exception of ``set_today`` / ``set_tomorrow``."""

from __future__ import annotations

from datetime import date, timedelta

from custom_components.heizplan.engine import Target, quick_exception, scheduled_target
from custom_components.heizplan.settings import Settings

from .helpers import BERLIN, THU, local, plan, slot

WORKDAY = [slot("06:00", 21.0), slot("08:30", 18.0), slot("22:00", preset="sleep")]
WEEK = plan(every_day=WORKDAY)
FRIDAY = THU + timedelta(days=1)
NOW = local(THU, "10:07")


def quick(
    target: Target, *, day: date = THU, from_now: bool = True, week: object = WEEK
) -> list[tuple[str, float | str | None]]:
    slots = quick_exception(
        week,  # type: ignore[arg-type]
        day,
        target,
        now=NOW,
        tz=BERLIN,
        holidays=set(),
        settings=Settings(),
        from_now=from_now,
    )
    return [
        (s.start.strftime("%H:%M"), s.temperature if s.preset is None else s.preset) for s in slots
    ]


def test_today_keeps_the_past_and_holds_the_target_from_now() -> None:
    # 06:00 and 08:30 are over; from 10:07 22 °C; at 23:59 the plan (22:00 sleep) again
    assert quick(Target(temperature=22.0)) == [
        ("06:00", 21.0),
        ("08:30", 18.0),
        ("10:07", 22.0),
        ("23:59", "sleep"),
    ]


def test_tomorrow_is_all_day() -> None:
    assert quick(Target(preset="eco"), day=FRIDAY, from_now=False) == [
        ("00:00", "eco"),
        ("23:59", "sleep"),
    ]


def test_no_hand_over_when_the_plan_has_the_same_target_then() -> None:
    assert quick(Target(preset="sleep")) == [
        ("06:00", 21.0),
        ("08:30", 18.0),
        ("10:07", "sleep"),
    ]


def test_hand_over_uses_what_the_plan_has_without_the_exception() -> None:
    # an earlier exception of the day is replaced; the plan applies at the end
    week = plan(every_day=WORKDAY, exceptions={THU: [slot("07:00", 25.0), slot("23:00", 15.0)]})
    assert quick(Target(temperature=22.0), week=week) == [
        ("07:00", 25.0),
        ("10:07", 22.0),
        ("23:59", "sleep"),
    ]


def test_plan_without_slots_has_nothing_to_hand_back() -> None:
    assert quick(Target(temperature=22.0), week=plan()) == [("10:07", 22.0)]


def test_from_the_last_minute_there_is_no_hand_over() -> None:
    late = local(THU, "23:59")
    slots = quick_exception(
        WEEK,
        THU,
        Target(temperature=22.0),
        now=late,
        tz=BERLIN,
        holidays=set(),
        settings=Settings(),
        from_now=True,
    )
    assert [s.start.strftime("%H:%M") for s in slots] == ["06:00", "08:30", "22:00", "23:59"]


def test_the_next_morning_follows_the_plan_not_the_target() -> None:
    slots = quick_exception(
        WEEK,
        THU,
        Target(temperature=22.0),
        now=NOW,
        tz=BERLIN,
        holidays=set(),
        settings=Settings(),
        from_now=True,
    )
    week = WEEK.with_exception(THU, slots)
    # Friday 00:30, before its first slot: what the plan ended the day with, not 22 °C
    assert scheduled_target(week, local(FRIDAY, "00:30"), BERLIN, set(), Settings()) == Target(
        preset="sleep"
    )
    assert scheduled_target(week, local(THU, "12:00"), BERLIN, set(), Settings()) == Target(
        temperature=22.0
    )

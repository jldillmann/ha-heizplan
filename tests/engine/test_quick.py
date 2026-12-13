"""Quick exception of ``set_today`` / ``set_tomorrow``."""

from __future__ import annotations

from datetime import date, datetime, timedelta

from custom_components.heizplan.engine import Target, quick_exception, scheduled_target
from custom_components.heizplan.models import RoomPlan
from custom_components.heizplan.settings import Settings

from .helpers import BERLIN, THU, local, plan, slot

WORKDAY = [slot("06:00", 21.0), slot("08:30", 18.0), slot("22:00", preset="sleep")]
WEEK = plan(every_day=WORKDAY)
FRIDAY = THU + timedelta(days=1)
NOW = local(THU, "10:07")
SLEEP = Target(preset="sleep")


def run(
    target: Target,
    *,
    day: date = THU,
    now: datetime = NOW,
    from_now: bool = True,
    week: RoomPlan = WEEK,
) -> list[tuple[str, float | str | None]] | None:
    slots = quick_exception(
        week,
        day,
        target,
        now=now,
        tz=BERLIN,
        holidays=set(),
        settings=Settings(),
        from_now=from_now,
    )
    if slots is None:
        return None
    return [
        (s.start.strftime("%H:%M"), s.temperature if s.preset is None else s.preset) for s in slots
    ]


def target_at(week: RoomPlan, when: datetime) -> Target | None:
    return scheduled_target(week, when, BERLIN, set(), Settings())


def test_today_holds_until_the_last_slot() -> None:
    # 06:00 and 08:30 are over; from 10:07 22 °C; the evening setback (22:00) stays
    assert run(Target(temperature=22.0)) == [
        ("06:00", 21.0),
        ("08:30", 18.0),
        ("10:07", 22.0),
        ("22:00", "sleep"),
    ]


def test_today_before_the_first_slot() -> None:
    assert run(Target(temperature=22.0), now=local(THU, "05:00")) == [
        ("05:00", 22.0),
        ("22:00", "sleep"),
    ]


def test_tomorrow_starts_with_the_first_slot_not_at_midnight() -> None:
    assert run(Target(preset="eco"), day=FRIDAY, from_now=False) == [
        ("06:00", "eco"),
        ("22:00", "sleep"),
    ]


def test_the_morning_after_set_tomorrow_follows_the_plan() -> None:
    slots = quick_exception(
        WEEK,
        FRIDAY,
        Target(temperature=22.0),
        now=NOW,
        tz=BERLIN,
        holidays=set(),
        settings=Settings(),
        from_now=False,
    )
    assert slots is not None
    week = WEEK.with_exception(FRIDAY, slots)
    saturday = FRIDAY + timedelta(days=1)
    # Friday: before the first slot the evening of today, then 22 °C, the setback from 22:00
    assert target_at(week, local(FRIDAY, "00:30")) == SLEEP
    assert target_at(week, local(FRIDAY, "05:59")) == SLEEP
    assert target_at(week, local(FRIDAY, "06:00")) == Target(temperature=22.0)
    assert target_at(week, local(FRIDAY, "21:59")) == Target(temperature=22.0)
    assert target_at(week, local(FRIDAY, "22:00")) == SLEEP
    # Saturday morning: the plan, not 22 °C
    assert target_at(week, local(saturday, "00:30")) == SLEEP
    assert target_at(week, local(saturday, "06:00")) == Target(temperature=21.0)


def test_same_target_as_the_last_slot() -> None:
    assert run(SLEEP) == [("06:00", 21.0), ("08:30", 18.0), ("10:07", "sleep"), ("22:00", "sleep")]


def test_no_later_slot_hands_back_at_the_end_of_the_day() -> None:
    # 23:00 is after the last slot (22:00): until 23:59, then what the plan has then
    assert run(Target(temperature=22.0), now=local(THU, "23:00")) == [
        ("06:00", 21.0),
        ("08:30", 18.0),
        ("22:00", "sleep"),
        ("23:00", 22.0),
        ("23:59", "sleep"),
    ]
    assert run(Target(temperature=22.0), now=local(THU, "23:58"))[-1] == ("23:59", "sleep")  # type: ignore[index]


def test_a_day_with_one_slot_hands_back_at_23_59() -> None:
    week = plan(every_day=[slot("07:00", 20.0)])
    assert run(Target(preset="eco"), day=FRIDAY, from_now=False, week=week) == [
        ("07:00", "eco"),
        ("23:59", 20.0),
    ]


def test_plan_without_slots_has_nothing_to_hand_back() -> None:
    assert run(Target(temperature=22.0), week=plan()) == [("10:07", 22.0)]
    assert run(Target(temperature=22.0), day=FRIDAY, from_now=False, week=plan()) == [
        ("00:00", 22.0)
    ]


def test_an_earlier_exception_is_replaced_but_its_past_stays() -> None:
    week = plan(every_day=WORKDAY, exceptions={THU: [slot("07:00", 25.0), slot("23:00", 15.0)]})
    assert run(Target(temperature=22.0), week=week) == [
        ("07:00", 25.0),
        ("10:07", 22.0),
        ("22:00", "sleep"),  # the plan's last slot, not the exception's
    ]


def test_nothing_is_left_of_today_from_23_59() -> None:
    assert run(Target(temperature=22.0), now=local(THU, "23:59")) is None
    assert run(Target(temperature=22.0), now=local(THU, "23:59"), from_now=False) is not None


# ---------------------------------------------------------------------------
# daylight saving time
# ---------------------------------------------------------------------------

DST_PLAN = plan(every_day=[slot("02:30", 18.0), slot("06:00", 21.0), slot("22:00", preset="sleep")])
SPRING = date(2026, 3, 29)  # 02:30 does not exist
AUTUMN = date(2026, 10, 25)  # 02:30 happens twice


def test_tomorrow_on_the_day_clocks_go_forward() -> None:
    day, eve = SPRING, SPRING - timedelta(days=1)
    slots = quick_exception(
        DST_PLAN,
        day,
        Target(temperature=23.0),
        now=local(eve, "12:00"),
        tz=BERLIN,
        holidays=set(),
        settings=Settings(),
        from_now=False,
    )
    assert slots is not None
    assert [s.start.strftime("%H:%M") for s in slots] == ["02:30", "22:00"]
    week = DST_PLAN.with_exception(day, slots)
    # 02:30 does not exist: the exception starts when the gap ends (03:00)
    assert target_at(week, local(day, "01:59")) == SLEEP
    assert target_at(week, local(day, "03:00")) == Target(temperature=23.0)
    assert target_at(week, local(day, "21:59")) == Target(temperature=23.0)
    assert target_at(week, local(day, "22:00")) == SLEEP
    assert target_at(week, local(day + timedelta(days=1), "00:30")) == SLEEP


def test_tomorrow_on_the_day_clocks_go_back() -> None:
    day, eve = AUTUMN, AUTUMN - timedelta(days=1)
    slots = quick_exception(
        DST_PLAN,
        day,
        Target(temperature=23.0),
        now=local(eve, "12:00"),
        tz=BERLIN,
        holidays=set(),
        settings=Settings(),
        from_now=False,
    )
    assert slots is not None
    week = DST_PLAN.with_exception(day, slots)
    # 02:30 twice: from its first occurrence on, also in the repeated hour
    assert target_at(week, local(day, "02:29")) == SLEEP
    assert target_at(week, local(day, "02:30")) == Target(temperature=23.0)
    assert target_at(week, local(day, "02:30", fold=1)) == Target(temperature=23.0)
    assert target_at(week, local(day, "22:00")) == SLEEP


def test_today_on_a_day_with_a_time_change() -> None:
    now = local(SPRING, "10:07")
    assert run(Target(temperature=23.0), day=SPRING, now=now, week=DST_PLAN) == [
        ("02:30", 18.0),
        ("06:00", 21.0),
        ("10:07", 23.0),
        ("22:00", "sleep"),
    ]

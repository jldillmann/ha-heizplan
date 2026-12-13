"""Next planned rise of a target temperature (``engine.next_rise``)."""

from __future__ import annotations

from datetime import datetime

from custom_components.heizplan.engine import Rise, next_rise
from custom_components.heizplan.models import Absence, HeizplanData, Override, RoomPlan

from .helpers import BERLIN, THU, local, plan, slot
from .test_resolve import NOW, OTHER, ROOM

FRI = THU.replace(day=11)


def rise_of(
    data: HeizplanData,
    now: datetime = NOW,
    *,
    preset_temperatures: dict[str, dict[str, float]] | None = None,
) -> Rise | None:
    return next_rise(
        data,
        now,
        BERLIN,
        set(),
        preset_modes={},
        preset_temperatures=preset_temperatures or {},
    )


def rooms(**plans: RoomPlan) -> dict[str, RoomPlan]:
    return {f"climate.{name}": room_plan for name, room_plan in plans.items()}


def test_a_drop_is_no_rise_the_next_morning_is() -> None:
    data = HeizplanData(
        rooms=rooms(wohnzimmer=plan(every_day=[slot("06:00", 21), slot("22:00", 17)]))
    )
    assert rise_of(data) == Rise(local(FRI, "06:00"), ROOM, 21.0, 4.0)


def test_the_earliest_room_wins_and_the_room_order_breaks_ties() -> None:
    early = plan(every_day=[slot("05:30", 20), slot("22:00", 17)])
    late = plan(every_day=[slot("06:00", 22), slot("22:00", 16)])
    data = HeizplanData(rooms={ROOM: late, OTHER: early})
    assert rise_of(data) == Rise(local(FRI, "05:30"), OTHER, 20.0, 3.0)

    same = HeizplanData(rooms={ROOM: early, OTHER: early}, order=[OTHER, ROOM])
    assert rise_of(same) == Rise(local(FRI, "05:30"), OTHER, 20.0, 3.0)


def test_paused_plans_and_equal_temperatures_do_not_count() -> None:
    flat = plan(every_day=[slot("06:00", 20), slot("22:00", 20)])
    paused = plan(every_day=[slot("06:00", 21), slot("22:00", 17)], enabled=False)
    assert rise_of(HeizplanData(rooms={ROOM: flat, OTHER: paused})) is None


def test_a_preset_counts_with_its_temperature_only_when_known() -> None:
    data = HeizplanData(
        rooms={ROOM: plan(every_day=[slot("06:00", preset="comfort"), slot("22:00", 17)])}
    )
    assert rise_of(data) is None
    known = rise_of(data, preset_temperatures={ROOM: {"comfort": 21.5}})
    assert known == Rise(local(FRI, "06:00"), ROOM, 21.5, 4.5)


def test_the_end_of_a_planned_absence_is_a_rise() -> None:
    holiday = Absence(
        id="u1",
        start=datetime(2026, 12, 9, 8, 0),
        end=datetime(2026, 12, 10, 18, 0),
        temperature=15,
    )
    data = HeizplanData(
        rooms={ROOM: plan(every_day=[slot("06:00", 21), slot("22:00", 17)])}, absences=[holiday]
    )
    assert rise_of(data) == Rise(local(THU, "18:00"), ROOM, 21.0, 6.0)


def test_a_manual_change_hides_rises_until_it_ends_and_its_end_is_none() -> None:
    day = [slot("06:00", 21), slot("22:00", 17)]
    until_reset = HeizplanData(
        rooms={ROOM: plan(every_day=day)}, overrides={ROOM: Override(since=NOW, until=None)}
    )
    assert rise_of(until_reset) is None

    ends = Override(since=NOW, until=local(FRI, "07:00"))
    data = HeizplanData(rooms={ROOM: plan(every_day=day)}, overrides={ROOM: ends})
    # 06:00 is still manual; the end at 07:00 comes from an unknown temperature
    assert rise_of(data) == Rise(local(THU.replace(day=12), "06:00"), ROOM, 21.0, 4.0)


def test_away_hides_the_plan() -> None:
    data = HeizplanData(
        rooms={ROOM: plan(every_day=[slot("06:00", 21), slot("22:00", 17)])}, away=True
    )
    assert rise_of(data) is None


def test_a_rise_on_a_dst_day_keeps_the_local_time() -> None:
    # 2026-03-29: clocks go forward at 02:00 in Berlin
    day = THU.replace(month=3, day=28)
    data = HeizplanData(rooms={ROOM: plan(every_day=[slot("06:00", 21), slot("22:00", 17)])})
    result = rise_of(data, local(day, "23:00"))
    assert result is not None
    assert result.at == local(day.replace(day=29), "06:00")
    assert result.at.utcoffset() is not None
    assert result.at.utcoffset().total_seconds() == 7200  # type: ignore[union-attr]

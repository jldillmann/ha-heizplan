"""Slot lookup, active target, next slot change and DST handling."""

from __future__ import annotations

from datetime import UTC, date, datetime, timedelta, timezone

import pytest

from custom_components.heizplan.engine import (
    Target,
    day_slots,
    localize,
    next_slot_change,
    scheduled_target,
)
from custom_components.heizplan.settings import Settings

from .helpers import BERLIN, MON, THU, local, plan, slot

WORKDAY = [slot("06:00", 21.0), slot("08:30", 18.0), slot("22:00", preset="sleep")]
WEEKEND = [slot("08:00", 22.0), slot("23:00", 17.0)]
WEEK = plan(dict.fromkeys(range(5), WORKDAY) | {5: WEEKEND, 6: WEEKEND})
HOLIDAYS = Settings(holidays=True, holiday_weekday=6)
CHRISTMAS = date(2026, 12, 24)  # Thursday


# ---------------------------------------------------------------------------
# day_slots
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("room", "day", "holidays", "settings", "expected"),
    [
        pytest.param(WEEK, THU, set(), Settings(), WORKDAY, id="weekday"),
        pytest.param(WEEK, date(2026, 12, 12), set(), Settings(), WEEKEND, id="saturday"),
        pytest.param(
            plan(every_day=WORKDAY, exceptions={THU: [slot("07:00", 23.0)]}),
            THU,
            set(),
            Settings(),
            [slot("07:00", 23.0)],
            id="exception",
        ),
        pytest.param(
            plan(every_day=WORKDAY, exceptions={THU: []}),
            THU,
            set(),
            Settings(),
            [],
            id="empty-exception-means-no-slots",
        ),
        pytest.param(WEEK, CHRISTMAS, {CHRISTMAS}, HOLIDAYS, WEEKEND, id="holiday-set"),
        pytest.param(
            WEEK, CHRISTMAS, {CHRISTMAS: "Heiligabend"}, HOLIDAYS, WEEKEND, id="holiday-mapping"
        ),
        pytest.param(
            plan({5: [slot("09:00", 19.0)]}),
            CHRISTMAS,
            {CHRISTMAS},
            Settings(holidays=True, holiday_weekday=5),
            [slot("09:00", 19.0)],
            id="holiday-uses-saturday",
        ),
        pytest.param(WEEK, CHRISTMAS, {CHRISTMAS}, Settings(), WORKDAY, id="holidays-off"),
        pytest.param(
            plan(every_day=WORKDAY, exceptions={CHRISTMAS: [slot("05:00", 20.0)]}),
            CHRISTMAS,
            {CHRISTMAS},
            HOLIDAYS,
            [slot("05:00", 20.0)],
            id="exception-beats-holiday",
        ),
        pytest.param(
            plan({3: [slot("22:00", 17.0), slot("06:00", 21.0)]}),
            THU,
            set(),
            Settings(),
            [slot("06:00", 21.0), slot("22:00", 17.0)],
            id="sorted",
        ),
    ],
)
def test_day_slots(room, day, holidays, settings, expected) -> None:
    assert day_slots(room, day, holidays, settings) == tuple(expected)


# ---------------------------------------------------------------------------
# scheduled_target
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("room", "now", "holidays", "settings", "expected"),
    [
        pytest.param(WEEK, local(THU, "07:00"), set(), Settings(), Target(21.0), id="first-slot"),
        pytest.param(WEEK, local(THU, "08:30"), set(), Settings(), Target(18.0), id="at-start"),
        pytest.param(WEEK, local(THU, "08:29"), set(), Settings(), Target(21.0), id="before"),
        pytest.param(
            WEEK, local(THU, "23:59"), set(), Settings(), Target(preset="sleep"), id="preset"
        ),
        pytest.param(
            WEEK,
            local(THU, "05:00"),
            set(),
            Settings(),
            Target(preset="sleep"),
            id="before-first-uses-yesterday",
        ),
        pytest.param(
            WEEK,
            local(MON, "05:00"),
            set(),
            Settings(),
            Target(17.0),
            id="monday-morning-uses-sunday",
        ),
        pytest.param(
            plan({0: [slot("06:00", 20.0), slot("21:00", 16.5)]}),
            local(THU, "12:00"),
            set(),
            Settings(),
            Target(16.5),
            id="look-back-over-empty-days",
        ),
        pytest.param(
            plan({3: [slot("06:00", 20.0), slot("21:00", 16.5)]}),
            local(THU, "05:00"),
            set(),
            Settings(),
            Target(16.5),
            id="look-back-full-week",
        ),
        pytest.param(plan(), local(THU, "12:00"), set(), Settings(), None, id="empty-plan"),
        pytest.param(
            plan(every_day=WORKDAY, exceptions={THU - timedelta(days=1): [slot("10:00", 25.0)]}),
            local(THU, "05:00"),
            set(),
            Settings(),
            Target(25.0),
            id="look-back-uses-exception",
        ),
        pytest.param(
            plan(every_day=WORKDAY, exceptions={THU - timedelta(days=1): []}),
            local(THU, "05:00"),
            set(),
            Settings(),
            Target(preset="sleep"),
            id="look-back-skips-empty-exception",
        ),
        pytest.param(
            WEEK,
            local(CHRISTMAS, "07:00"),
            {CHRISTMAS},
            HOLIDAYS,
            Target(preset="sleep"),
            id="holiday-before-first-slot-uses-wednesday",
        ),
        pytest.param(
            WEEK,
            local(THU, "07:00").astimezone(UTC),
            set(),
            Settings(),
            Target(21.0),
            id="now-in-utc",
        ),
    ],
)
def test_scheduled_target(room, now, holidays, settings, expected) -> None:
    assert scheduled_target(room, now, BERLIN, holidays, settings) == expected


# ---------------------------------------------------------------------------
# next_slot_change
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("room", "now", "holidays", "settings", "expected"),
    [
        pytest.param(WEEK, local(THU, "07:00"), set(), Settings(), local(THU, "08:30"), id="today"),
        pytest.param(
            WEEK, local(THU, "08:30"), set(), Settings(), local(THU, "22:00"), id="strictly-after"
        ),
        pytest.param(
            WEEK,
            local(THU, "22:30"),
            set(),
            Settings(),
            local(THU + timedelta(days=1), "06:00"),
            id="across-midnight",
        ),
        pytest.param(
            WEEK,
            local(date(2026, 12, 11), "23:00"),
            set(),
            Settings(),
            local(date(2026, 12, 12), "08:00"),
            id="friday-to-weekend",
        ),
        pytest.param(
            plan({0: [slot("06:00", 20.0)]}),
            local(THU, "12:00"),
            set(),
            Settings(),
            local(date(2026, 12, 14), "06:00"),
            id="skips-empty-days",
        ),
        pytest.param(
            plan({3: [slot("06:00", 20.0)]}),
            local(THU, "12:00"),
            set(),
            Settings(),
            local(THU + timedelta(days=7), "06:00"),
            id="one-week-ahead",
        ),
        pytest.param(
            WEEK,
            local(date(2026, 12, 23), "23:00"),
            {CHRISTMAS},
            HOLIDAYS,
            local(CHRISTMAS, "08:00"),
            id="holiday-tomorrow",
        ),
        pytest.param(
            plan(every_day=WORKDAY, exceptions={THU + timedelta(days=1): []}),
            local(THU, "23:00"),
            set(),
            Settings(),
            local(THU + timedelta(days=2), "06:00"),
            id="skips-empty-exception",
        ),
        pytest.param(plan(), local(THU, "12:00"), set(), Settings(), None, id="empty-plan"),
    ],
)
def test_next_slot_change(room, now, holidays, settings, expected) -> None:
    result = next_slot_change(room, now, BERLIN, holidays, settings)
    if expected is None:
        assert result is None
    else:
        assert result is not None
        assert result.astimezone(UTC) == expected.astimezone(UTC)
        assert result.tzinfo is BERLIN


# ---------------------------------------------------------------------------
# DST (Europe/Berlin): 2026-03-29 02:00 CET -> 03:00 CEST,
#                      2026-10-25 03:00 CEST -> 02:00 CET
# ---------------------------------------------------------------------------

SPRING = date(2026, 3, 29)  # Sunday
FALL = date(2026, 10, 25)  # Sunday
DST_ROOM = plan(
    {
        5: [slot("20:00", 18.0)],
        6: [slot("01:30", 19.0), slot("02:30", 20.0), slot("05:00", 21.0)],
    }
)


@pytest.mark.parametrize(
    ("naive", "expected_utc"),
    [
        pytest.param(datetime(2026, 3, 29, 2, 30), datetime(2026, 3, 29, 1, 0), id="gap-middle"),
        pytest.param(datetime(2026, 3, 29, 2, 0), datetime(2026, 3, 29, 1, 0), id="gap-start"),
        pytest.param(datetime(2026, 3, 29, 2, 59), datetime(2026, 3, 29, 1, 0), id="gap-end"),
        pytest.param(datetime(2026, 3, 29, 3, 0), datetime(2026, 3, 29, 1, 0), id="after-gap"),
        pytest.param(datetime(2026, 3, 29, 1, 59), datetime(2026, 3, 29, 0, 59), id="before-gap"),
        pytest.param(datetime(2026, 10, 25, 2, 30), datetime(2026, 10, 25, 0, 30), id="fold-first"),
        pytest.param(datetime(2026, 10, 25, 3, 0), datetime(2026, 10, 25, 2, 0), id="after-fold"),
    ],
)
def test_localize(naive: datetime, expected_utc: datetime) -> None:
    result = localize(naive, BERLIN)
    assert result.astimezone(UTC) == expected_utc.replace(tzinfo=UTC)
    assert result.tzinfo is BERLIN


def test_localize_fixed_offset() -> None:
    tz = timezone(timedelta(hours=2))
    assert localize(datetime(2026, 3, 29, 2, 30), tz) == datetime(2026, 3, 29, 2, 30, tzinfo=tz)


def test_spring_forward_next_change_maps_to_end_of_gap() -> None:
    now = local(SPRING, "01:45")
    result = next_slot_change(DST_ROOM, now, BERLIN, set(), Settings())
    assert result is not None
    assert result.astimezone(UTC) == datetime(2026, 3, 29, 1, 0, tzinfo=UTC)  # 03:00 CEST
    assert result.utcoffset() == timedelta(hours=2)


def test_spring_forward_slot_in_gap_is_active_after_gap() -> None:
    assert scheduled_target(DST_ROOM, local(SPRING, "01:59"), BERLIN, set(), Settings()) == Target(
        19.0
    )
    assert scheduled_target(DST_ROOM, local(SPRING, "03:00"), BERLIN, set(), Settings()) == Target(
        20.0
    )


def test_spring_forward_next_change_after_gap() -> None:
    result = next_slot_change(DST_ROOM, local(SPRING, "03:00"), BERLIN, set(), Settings())
    assert result is not None
    assert result.astimezone(UTC) == datetime(2026, 3, 29, 3, 0, tzinfo=UTC)  # 05:00 CEST


def test_fall_back_uses_first_occurrence() -> None:
    now = local(FALL, "01:45")  # CEST
    result = next_slot_change(DST_ROOM, now, BERLIN, set(), Settings())
    assert result is not None
    assert result.astimezone(UTC) == datetime(2026, 10, 25, 0, 30, tzinfo=UTC)  # 02:30 CEST


def test_fall_back_repeated_hour_keeps_slot_active() -> None:
    second_pass = local(FALL, "02:10", fold=1)  # 02:10 CET = 01:10 UTC
    assert second_pass.astimezone(UTC) == datetime(2026, 10, 25, 1, 10, tzinfo=UTC)
    # the 02:30 slot already started in the first pass and must not switch back
    assert scheduled_target(DST_ROOM, second_pass, BERLIN, set(), Settings()) == Target(20.0)
    result = next_slot_change(DST_ROOM, second_pass, BERLIN, set(), Settings())
    assert result is not None
    assert result.astimezone(UTC) == datetime(2026, 10, 25, 4, 0, tzinfo=UTC)  # 05:00 CET


def test_fall_back_now_given_in_utc() -> None:
    now = datetime(2026, 10, 25, 1, 10, tzinfo=UTC)  # second 02:10
    assert scheduled_target(DST_ROOM, now, BERLIN, set(), Settings()) == Target(20.0)


def test_target_requires_exactly_one_value() -> None:
    with pytest.raises(ValueError, match="exactly one"):
        Target()
    with pytest.raises(ValueError, match="exactly one"):
        Target(20.0, "eco")

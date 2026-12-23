"""Priority resolution, override expiry, wake-up time and climate steps."""

from __future__ import annotations

from datetime import UTC, date, datetime, timedelta

import pytest

from custom_components.heizplan.engine import (
    Decision,
    Reason,
    SetPreset,
    SetTemperature,
    Target,
    apply_steps,
    boost_target,
    due_times,
    override_until,
    resolve,
)
from custom_components.heizplan.models import Absence, HeizplanData, Override, OverrideKind
from custom_components.heizplan.settings import AwayMode, OverrideMode, Settings

from .helpers import BERLIN, THU, local, plan, slot

ROOM = "climate.wohnzimmer"
OTHER = "climate.bad"
DAY = [slot("06:00", 21.0), slot("22:00", 17.0)]
NOW = local(THU, "12:00")
ALL_PRESETS = ["none", "away", "eco", "comfort", "sleep", "boost"]

HOLIDAY = Absence(
    id="u1",
    name="Skiurlaub",
    start=datetime(2026, 12, 10, 8, 0),
    end=datetime(2026, 12, 10, 18, 0),
    temperature=15.0,
    temperatures={OTHER: 19.0},
)


def data(
    *,
    overrides: dict[str, Override] | None = None,
    absences: list[Absence] | None = None,
    settings: Settings | None = None,
    enabled: bool = True,
    room_plan: list | None = None,
) -> HeizplanData:
    return HeizplanData(
        rooms={
            ROOM: plan(every_day=DAY if room_plan is None else room_plan, enabled=enabled),
            OTHER: plan(every_day=DAY),
        },
        overrides=overrides or {},
        absences=absences or [],
        settings=settings or Settings(),
    )


def manual(until: datetime | None, kind: OverrideKind = OverrideKind.MANUAL) -> Override:
    return Override(since=NOW - timedelta(hours=1), until=until, kind=kind)


# ---------------------------------------------------------------------------
# resolve
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("entity_id", "heizplan", "now", "away", "modes", "expected"),
    [
        pytest.param(
            ROOM,
            data(),
            NOW,
            False,
            ALL_PRESETS,
            Decision(Reason.SCHEDULE, Target(21.0)),
            id="plan",
        ),
        pytest.param(
            "climate.unbekannt", data(), NOW, False, [], Decision(Reason.NO_PLAN), id="no-plan"
        ),
        pytest.param(
            ROOM,
            data(enabled=False, absences=[HOLIDAY]),
            NOW,
            True,
            ALL_PRESETS,
            Decision(Reason.DISABLED),
            id="disabled-beats-everything",
        ),
        pytest.param(
            ROOM,
            data(overrides={ROOM: manual(NOW + timedelta(hours=1))}, absences=[HOLIDAY]),
            NOW,
            True,
            ALL_PRESETS,
            Decision(Reason.OVERRIDE),
            id="override-beats-absence-and-away",
        ),
        pytest.param(
            ROOM,
            data(overrides={ROOM: manual(None)}),
            NOW,
            False,
            ALL_PRESETS,
            Decision(Reason.OVERRIDE),
            id="unlimited-override",
        ),
        pytest.param(
            ROOM,
            data(overrides={ROOM: manual(NOW + timedelta(minutes=5), OverrideKind.BOOST)}),
            NOW,
            False,
            ALL_PRESETS,
            Decision(Reason.OVERRIDE),
            id="boost",
        ),
        pytest.param(
            ROOM,
            data(overrides={ROOM: manual(NOW)}),
            NOW,
            False,
            ALL_PRESETS,
            Decision(Reason.SCHEDULE, Target(21.0)),
            id="override-expired-at-until",
        ),
        pytest.param(
            ROOM,
            data(overrides={OTHER: manual(None)}),
            NOW,
            False,
            ALL_PRESETS,
            Decision(Reason.SCHEDULE, Target(21.0)),
            id="override-of-other-room",
        ),
        pytest.param(
            ROOM,
            data(absences=[HOLIDAY]),
            NOW,
            True,
            ALL_PRESETS,
            Decision(Reason.ABSENCE, Target(15.0)),
            id="absence-beats-away",
        ),
        pytest.param(
            OTHER,
            data(absences=[HOLIDAY]),
            NOW,
            False,
            ALL_PRESETS,
            Decision(Reason.ABSENCE, Target(19.0)),
            id="absence-room-temperature",
        ),
        pytest.param(
            ROOM,
            data(absences=[HOLIDAY]),
            local(THU, "08:00"),
            False,
            ALL_PRESETS,
            Decision(Reason.ABSENCE, Target(15.0)),
            id="absence-start-inclusive",
        ),
        pytest.param(
            ROOM,
            data(absences=[HOLIDAY]),
            local(THU, "07:59"),
            False,
            ALL_PRESETS,
            Decision(Reason.SCHEDULE, Target(21.0)),
            id="before-absence",
        ),
        pytest.param(
            ROOM,
            data(absences=[HOLIDAY]),
            local(THU, "17:59"),
            False,
            ALL_PRESETS,
            Decision(Reason.ABSENCE, Target(15.0)),
            id="absence-last-minute",
        ),
        pytest.param(
            ROOM,
            data(absences=[HOLIDAY]),
            local(THU, "18:00"),
            False,
            ALL_PRESETS,
            Decision(Reason.SCHEDULE, Target(21.0)),
            id="absence-end-exclusive",
        ),
        pytest.param(
            ROOM,
            data(absences=[HOLIDAY]),
            local(THU, "08:00").astimezone(UTC),
            False,
            ALL_PRESETS,
            Decision(Reason.ABSENCE, Target(15.0)),
            id="absence-now-in-utc",
        ),
        pytest.param(
            ROOM,
            data(),
            NOW,
            True,
            ALL_PRESETS,
            Decision(Reason.AWAY, Target(preset="away")),
            id="away-preset",
        ),
        pytest.param(
            ROOM,
            data(),
            NOW,
            True,
            ["none", "eco"],
            Decision(Reason.AWAY, Target(17.0)),
            id="away-preset-missing",
        ),
        pytest.param(
            ROOM,
            data(settings=Settings(away_mode=AwayMode.ECO)),
            NOW,
            True,
            ["none", "eco"],
            Decision(Reason.AWAY, Target(preset="eco")),
            id="eco-preset",
        ),
        pytest.param(
            ROOM,
            data(settings=Settings(away_mode=AwayMode.ECO, away_temperature=16.5)),
            NOW,
            True,
            ["none", "away"],
            Decision(Reason.AWAY, Target(16.5)),
            id="eco-preset-missing",
        ),
        pytest.param(
            ROOM,
            data(settings=Settings(away_mode=AwayMode.TEMPERATURE, away_temperature=18.0)),
            NOW,
            True,
            ALL_PRESETS,
            Decision(Reason.AWAY, Target(18.0)),
            id="away-temperature",
        ),
        pytest.param(
            ROOM,
            data(room_plan=[]),
            NOW,
            False,
            ALL_PRESETS,
            Decision(Reason.NO_SLOT),
            id="no-slot",
        ),
    ],
)
def test_resolve(*, entity_id, heizplan, now, away, modes, expected) -> None:
    assert resolve(entity_id, heizplan, now, BERLIN, set(), away=away, preset_modes=modes) == (
        expected
    )


def test_resolve_first_matching_absence_wins() -> None:
    second = Absence(
        id="u2", start=datetime(2026, 12, 9), end=datetime(2026, 12, 12), temperature=12.0
    )
    heizplan = data(absences=[second, HOLIDAY])
    decision = resolve(ROOM, heizplan, NOW, BERLIN, set(), away=False, preset_modes=[])
    assert decision == Decision(Reason.ABSENCE, Target(12.0))


# DST: absences are local wall times, compared as localized instants.
# 2026-03-29: 02:00 CET -> 03:00 CEST (gap), 2026-10-25: 03:00 CEST -> 02:00 CET.
SPRING = date(2026, 3, 29)
AUTUMN = date(2026, 10, 25)


def _reason(absence: Absence, now: datetime) -> Reason:
    heizplan = data(absences=[absence])
    return resolve(ROOM, heizplan, now, BERLIN, set(), away=False, preset_modes=[]).reason


@pytest.mark.parametrize(
    ("now", "expected"),
    [
        pytest.param(local(AUTUMN, "02:10"), Reason.ABSENCE, id="first-pass-before-end"),
        pytest.param(local(AUTUMN, "02:30"), Reason.SCHEDULE, id="first-pass-at-end"),
        pytest.param(local(AUTUMN, "02:10", fold=1), Reason.SCHEDULE, id="second-pass-before"),
        pytest.param(local(AUTUMN, "02:40", fold=1), Reason.SCHEDULE, id="second-pass-after"),
    ],
)
def test_resolve_absence_ending_in_repeated_hour(now: datetime, expected: Reason) -> None:
    absence = Absence(
        id="x", start=datetime(2026, 10, 24, 12, 0), end=datetime(2026, 10, 25, 2, 30)
    )
    assert _reason(absence, now) is expected


@pytest.mark.parametrize(
    ("now", "expected"),
    [
        pytest.param(local(AUTUMN, "02:10"), Reason.SCHEDULE, id="first-pass-before"),
        pytest.param(local(AUTUMN, "02:30"), Reason.ABSENCE, id="first-pass-at-start"),
        pytest.param(local(AUTUMN, "02:10", fold=1), Reason.ABSENCE, id="second-pass"),
    ],
)
def test_resolve_absence_starting_in_repeated_hour(now: datetime, expected: Reason) -> None:
    absence = Absence(id="x", start=datetime(2026, 10, 25, 2, 30), end=datetime(2026, 10, 26))
    assert _reason(absence, now) is expected


@pytest.mark.parametrize(
    ("now", "expected"),
    [
        pytest.param(local(SPRING, "01:59"), Reason.SCHEDULE, id="before-gap"),
        pytest.param(local(SPRING, "03:00"), Reason.ABSENCE, id="first-instant-after-gap"),
    ],
)
def test_resolve_absence_starting_in_dst_gap(now: datetime, expected: Reason) -> None:
    absence = Absence(id="x", start=datetime(2026, 3, 29, 2, 30), end=datetime(2026, 3, 30))
    assert _reason(absence, now) is expected


@pytest.mark.parametrize(
    ("now", "expected"),
    [
        pytest.param(local(SPRING, "01:59"), Reason.ABSENCE, id="before-gap"),
        pytest.param(local(SPRING, "03:00"), Reason.SCHEDULE, id="first-instant-after-gap"),
    ],
)
def test_resolve_absence_ending_in_dst_gap(now: datetime, expected: Reason) -> None:
    absence = Absence(id="x", start=datetime(2026, 3, 28), end=datetime(2026, 3, 29, 2, 30))
    assert _reason(absence, now) is expected


@pytest.mark.parametrize(
    ("absence", "now"),
    [
        pytest.param(
            Absence(id="x", start=datetime(2026, 10, 24), end=datetime(2026, 10, 25, 2, 30)),
            local(AUTUMN, "02:10"),
            id="end-in-repeated-hour",
        ),
        pytest.param(
            Absence(id="x", start=datetime(2026, 10, 25, 2, 30), end=datetime(2026, 10, 26)),
            local(AUTUMN, "02:10"),
            id="start-in-repeated-hour",
        ),
        pytest.param(
            Absence(id="x", start=datetime(2026, 3, 28), end=datetime(2026, 3, 29, 2, 30)),
            local(SPRING, "01:30"),
            id="end-in-gap",
        ),
        pytest.param(
            Absence(id="x", start=datetime(2026, 3, 29, 2, 30), end=datetime(2026, 3, 30)),
            local(SPRING, "01:30"),
            id="start-in-gap",
        ),
    ],
)
def test_absence_wakeup_matches_resolve(absence: Absence, now: datetime) -> None:
    """The decision flips exactly at the wake-up instant and not again later."""
    heizplan = HeizplanData(rooms={ROOM: plan(every_day=DAY)}, absences=[absence])
    wakeup = due_times(heizplan, now, BERLIN, set()).earliest
    assert wakeup is not None
    before = _reason(absence, wakeup.astimezone(UTC) - timedelta(seconds=1))
    at = _reason(absence, wakeup)
    assert before is not at
    for minutes in range(0, 121, 10):
        later = (wakeup + timedelta(minutes=minutes)).astimezone(BERLIN)
        assert _reason(absence, later) is at


def test_resolve_uses_holidays() -> None:
    heizplan = HeizplanData(
        rooms={ROOM: plan({3: [slot("06:00", 21.0)], 6: [slot("06:00", 23.0)]})},
        settings=Settings(holidays=True, holiday_weekday=6),
    )
    decision = resolve(ROOM, heizplan, NOW, BERLIN, {THU: "Feiertag"}, away=False, preset_modes=[])
    assert decision == Decision(Reason.SCHEDULE, Target(23.0))


# ---------------------------------------------------------------------------
# override_until
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("mode", "hours", "room_plan", "now", "expected"),
    [
        pytest.param(OverrideMode.UNLIMITED, 3.0, DAY, NOW, None, id="unlimited"),
        pytest.param(OverrideMode.DURATION, 3.0, DAY, NOW, local(THU, "15:00"), id="duration"),
        pytest.param(OverrideMode.DURATION, 1.5, DAY, NOW, local(THU, "13:30"), id="duration-frac"),
        pytest.param(OverrideMode.NEXT_SLOT, 3.0, DAY, NOW, local(THU, "22:00"), id="next-slot"),
        pytest.param(
            OverrideMode.NEXT_SLOT,
            3.0,
            DAY,
            local(THU, "22:00"),
            local(date(2026, 12, 11), "06:00"),
            id="next-slot-at-slot-start",
        ),
        pytest.param(OverrideMode.NEXT_SLOT, 2.0, [], NOW, local(THU, "14:00"), id="fallback"),
        pytest.param(
            OverrideMode.DURATION,
            3.0,
            DAY,
            local(date(2026, 10, 25), "01:30"),  # CEST, 23:30 UTC
            datetime(2026, 10, 25, 2, 30, tzinfo=UTC),  # 03:30 CET, not 04:30
            id="duration-across-fall-back",
        ),
        pytest.param(
            OverrideMode.DURATION,
            3.0,
            DAY,
            local(date(2026, 3, 29), "01:30"),  # CET, 00:30 UTC
            datetime(2026, 3, 29, 3, 30, tzinfo=UTC),  # 05:30 CEST
            id="duration-across-spring-forward",
        ),
    ],
)
def test_override_until(mode, hours, room_plan, now, expected) -> None:
    settings = Settings(override_mode=mode, override_hours=hours)
    result = override_until(plan(every_day=room_plan), now, BERLIN, set(), settings)
    if expected is None:
        assert result is None
    else:
        assert result is not None
        assert result.astimezone(UTC) == expected.astimezone(UTC)
        assert result.tzinfo is BERLIN


# ---------------------------------------------------------------------------
# due_times: earliest instant
# ---------------------------------------------------------------------------


def _wakeup(heizplan: HeizplanData, now: datetime = NOW) -> datetime | None:
    return due_times(heizplan, now, BERLIN, set()).earliest


def test_wakeup_slot_change() -> None:
    result = _wakeup(data())
    assert result is not None
    assert result == local(THU, "22:00")
    assert result.tzinfo is UTC


def test_wakeup_earliest_room() -> None:
    heizplan = data()
    heizplan.rooms[OTHER] = plan(every_day=[slot("06:00", 20.0), slot("13:15", 19.0)])
    assert _wakeup(heizplan) == local(THU, "13:15")


def test_wakeup_override_expiry() -> None:
    heizplan = data(overrides={ROOM: manual(NOW + timedelta(minutes=30))})
    assert _wakeup(heizplan) == local(THU, "12:30")


def test_wakeup_ignores_unlimited_and_expired_overrides() -> None:
    heizplan = data(overrides={ROOM: manual(None), OTHER: manual(NOW - timedelta(minutes=1))})
    assert _wakeup(heizplan) == local(THU, "22:00")


def test_wakeup_absence_end() -> None:
    assert _wakeup(data(absences=[HOLIDAY])) == local(THU, "18:00")


def test_wakeup_absence_start() -> None:
    assert _wakeup(data(absences=[HOLIDAY]), local(THU, "07:00")) == local(THU, "08:00")


def test_wakeup_absence_start_in_dst_gap() -> None:
    absence = Absence(id="x", start=datetime(2026, 3, 29, 2, 30), end=datetime(2026, 3, 30))
    heizplan = HeizplanData(absences=[absence])
    result = _wakeup(heizplan, local(date(2026, 3, 29), "01:00"))
    assert result is not None
    assert result.astimezone(UTC) == datetime(2026, 3, 29, 1, 0, tzinfo=UTC)


def test_wakeup_skips_disabled_rooms() -> None:
    heizplan = HeizplanData(rooms={ROOM: plan(every_day=DAY, enabled=False)})
    assert _wakeup(heizplan) is None


def test_wakeup_nothing_pending() -> None:
    assert _wakeup(HeizplanData()) is None


def test_due_times_per_room_and_for_all_rooms() -> None:
    """Each room is due at its own next change; absences concern all rooms."""
    heizplan = data(overrides={OTHER: manual(NOW + timedelta(minutes=30))}, absences=[HOLIDAY])
    heizplan.rooms[OTHER] = plan(every_day=[slot("06:00", 20.0), slot("13:15", 19.0)])
    due = due_times(heizplan, NOW, BERLIN, set())
    assert due.rooms == {
        ROOM: local(THU, "22:00").astimezone(UTC),
        OTHER: local(THU, "12:30").astimezone(UTC),  # override ends before 13:15
    }
    assert due.all_rooms == local(THU, "18:00").astimezone(UTC)
    assert due.earliest == local(THU, "12:30").astimezone(UTC)


def test_due_times_nothing_pending() -> None:
    due = due_times(HeizplanData(), NOW, BERLIN, set())
    assert (due.rooms, due.all_rooms, due.earliest) == ({}, None, None)


@pytest.mark.parametrize(
    ("preset_modes", "temperature", "expected"),
    [
        (["none", "boost"], None, Target(preset="boost")),
        (["none"], None, Target(temperature=24.0)),
        (["none", "boost"], 22.5, Target(temperature=22.5)),
    ],
)
def test_boost_target(preset_modes: list[str], temperature: float | None, expected: Target) -> None:
    """An explicit temperature wins, then the boost preset, then the setting."""
    assert boost_target(Settings(), preset_modes, temperature) == expected


# ---------------------------------------------------------------------------
# apply_steps
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("target", "preset", "temperature", "modes", "expected"),
    [
        pytest.param(Target(preset="eco"), "none", 20.0, ALL_PRESETS, [SetPreset("eco")], id="p"),
        pytest.param(Target(preset="eco"), "eco", 20.0, ALL_PRESETS, [], id="preset-same"),
        pytest.param(Target(preset="eco"), "ECO", 20.0, ALL_PRESETS, [], id="preset-case"),
        pytest.param(Target(preset="eco"), "none", 20.0, ["none"], [], id="preset-unavailable"),
        pytest.param(
            Target(preset="sleep"), None, None, ["sleep"], [SetPreset("sleep")], id="preset-unset"
        ),
        pytest.param(Target(21.0), "none", 21.0, ALL_PRESETS, [], id="temp-same"),
        pytest.param(Target(21.0), "none", 21.04, ALL_PRESETS, [], id="temp-within-tolerance"),
        pytest.param(
            Target(21.0), "none", 20.5, ALL_PRESETS, [SetTemperature(21.0)], id="temp-differs"
        ),
        pytest.param(Target(21.0), "none", None, [], [SetTemperature(21.0)], id="temp-unknown"),
        pytest.param(
            Target(21.0),
            "eco",
            20.0,
            ALL_PRESETS,
            [SetPreset("none"), SetTemperature(21.0)],
            id="clear-preset-first",
        ),
        pytest.param(
            Target(21.0),
            "eco",
            21.0,  # the preset's; "none" restores the one from before
            ALL_PRESETS,
            [SetPreset("none"), SetTemperature(21.0)],
            id="clear-preset-same-temp",
        ),
        pytest.param(
            Target(21.0), "eco", 20.0, ["eco"], [SetTemperature(21.0)], id="no-none-preset"
        ),
        pytest.param(Target(21.0), None, 21.0, ALL_PRESETS, [], id="preset-attr-missing"),
        pytest.param(Target(21.0), "", 21.0, ALL_PRESETS, [], id="preset-empty"),
    ],
)
def test_apply_steps(target, preset, temperature, modes, expected) -> None:
    assert apply_steps(target, preset, temperature, modes) == expected


def test_wakeup_ignores_empty_plans() -> None:
    heizplan = HeizplanData(rooms={ROOM: plan(), OTHER: plan(every_day=DAY)})
    assert _wakeup(heizplan) == local(THU, "22:00")

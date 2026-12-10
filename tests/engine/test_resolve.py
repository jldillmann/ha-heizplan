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
    next_wakeup,
    override_until,
    resolve,
)
from custom_components.heizplan.models import (
    Absence,
    AwayMode,
    HeizplanData,
    Override,
    OverrideKind,
    OverrideMode,
    Settings,
)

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
# next_wakeup
# ---------------------------------------------------------------------------


def _wakeup(heizplan: HeizplanData, now: datetime = NOW) -> datetime | None:
    return next_wakeup(heizplan, now, BERLIN, set())


def test_next_wakeup_slot_change() -> None:
    result = _wakeup(data())
    assert result is not None
    assert result.astimezone(UTC) == local(THU, "22:00").astimezone(UTC)
    assert result.tzinfo is BERLIN


def test_next_wakeup_earliest_room() -> None:
    heizplan = data()
    heizplan.rooms[OTHER] = plan(every_day=[slot("06:00", 20.0), slot("13:15", 19.0)])
    assert _wakeup(heizplan) == local(THU, "13:15")


def test_next_wakeup_override_expiry() -> None:
    heizplan = data(overrides={ROOM: manual(NOW + timedelta(minutes=30))})
    assert _wakeup(heizplan) == local(THU, "12:30")


def test_next_wakeup_ignores_unlimited_and_expired_overrides() -> None:
    heizplan = data(overrides={ROOM: manual(None), OTHER: manual(NOW - timedelta(minutes=1))})
    assert _wakeup(heizplan) == local(THU, "22:00")


def test_next_wakeup_absence_end() -> None:
    assert _wakeup(data(absences=[HOLIDAY])) == local(THU, "18:00")


def test_next_wakeup_absence_start() -> None:
    assert _wakeup(data(absences=[HOLIDAY]), local(THU, "07:00")) == local(THU, "08:00")


def test_next_wakeup_absence_start_in_dst_gap() -> None:
    absence = Absence(id="x", start=datetime(2026, 3, 29, 2, 30), end=datetime(2026, 3, 30))
    heizplan = HeizplanData(absences=[absence])
    result = _wakeup(heizplan, local(date(2026, 3, 29), "01:00"))
    assert result is not None
    assert result.astimezone(UTC) == datetime(2026, 3, 29, 1, 0, tzinfo=UTC)


def test_next_wakeup_skips_disabled_rooms() -> None:
    heizplan = HeizplanData(rooms={ROOM: plan(every_day=DAY, enabled=False)})
    assert _wakeup(heizplan) is None


def test_next_wakeup_nothing_pending() -> None:
    assert _wakeup(HeizplanData()) is None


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
            Target(21.0), "eco", 21.0, ALL_PRESETS, [SetPreset("none")], id="clear-preset-only"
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


def test_next_wakeup_ignores_empty_plans() -> None:
    heizplan = HeizplanData(rooms={ROOM: plan(), OTHER: plan(every_day=DAY)})
    assert _wakeup(heizplan) == local(THU, "22:00")

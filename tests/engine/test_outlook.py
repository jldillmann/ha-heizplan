"""Status of a room (``engine.outlook``): what the card shows next to a decision."""

from __future__ import annotations

from datetime import datetime

import pytest

from custom_components.heizplan.engine import (
    DecisionInputs,
    Outlook,
    Reason,
    RoomStatus,
    Target,
    outlook,
    resolve,
)
from custom_components.heizplan.models import Absence, HeizplanData, Override, OverrideKind

from .helpers import BERLIN, THU, local
from .test_resolve import HOLIDAY, NOW, ROOM, data


def outlook_of(room_data: HeizplanData, now: datetime = NOW, *, away: bool = False) -> Outlook:
    decision = resolve(ROOM, room_data, now, BERLIN, set(), away=away, preset_modes=["none"])
    return outlook(ROOM, decision.reason, DecisionInputs(room_data, set()), now, BERLIN)


def test_plan_status_knows_the_next_slot() -> None:
    result = outlook_of(data())
    assert result == Outlook(
        RoomStatus.PLAN, next_at=local(THU, "22:00"), next_target=Target(temperature=17.0)
    )


def test_plan_status_after_the_last_slot_looks_into_the_next_day() -> None:
    result = outlook_of(data(), local(THU, "23:00"))
    assert result.status is RoomStatus.PLAN
    assert result.next_at is not None
    assert result.next_at.date().isoformat() == "2026-12-11"
    assert result.next_target == Target(temperature=21.0)


def test_plan_without_slots_has_no_next() -> None:
    assert outlook_of(data(room_plan=[])) == Outlook(RoomStatus.PLAN)


@pytest.mark.parametrize(
    ("kind", "status"),
    [(OverrideKind.MANUAL, RoomStatus.MANUAL), (OverrideKind.BOOST, RoomStatus.BOOST)],
)
def test_override_status_ends_with_the_override(kind: OverrideKind, status: RoomStatus) -> None:
    until = local(THU, "13:00")
    override = Override(since=NOW, until=until, kind=kind)
    assert outlook_of(data(overrides={ROOM: override})) == Outlook(status, until=until)


def test_manual_change_until_reset_has_no_end() -> None:
    override = Override(since=NOW, until=None)
    assert outlook_of(data(overrides={ROOM: override})) == Outlook(RoomStatus.MANUAL)


def test_absence_status_ends_with_the_absence() -> None:
    result = outlook_of(data(absences=[HOLIDAY]))
    assert result == Outlook(RoomStatus.ABSENCE, until=local(THU, "18:00"))


def test_absence_beats_away_and_away_has_no_end() -> None:
    assert outlook_of(data(absences=[HOLIDAY]), away=True).status is RoomStatus.ABSENCE
    assert outlook_of(data(), away=True) == Outlook(RoomStatus.AWAY)


def test_paused_unavailable_and_unknown_rooms() -> None:
    assert outlook_of(data(enabled=False)) == Outlook(RoomStatus.PAUSED)
    inputs = DecisionInputs(data(), set())
    assert outlook(ROOM, Reason.UNAVAILABLE, inputs, NOW, BERLIN) == Outlook(RoomStatus.OFFLINE)
    assert outlook("climate.nowhere", Reason.NO_PLAN, inputs, NOW, BERLIN) == Outlook(
        RoomStatus.NO_PLAN
    )


def test_only_the_active_absence_counts() -> None:
    later = Absence(
        id="u2",
        name="später",
        start=datetime(2026, 12, 20, 8, 0),
        end=datetime(2026, 12, 21, 8, 0),
        temperature=15.0,
    )
    result = outlook_of(data(absences=[later, HOLIDAY]))
    assert result.until == local(THU, "18:00")

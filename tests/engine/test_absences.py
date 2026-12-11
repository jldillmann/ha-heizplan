"""Ending planned absences (return home, ``end_absence``)."""

from __future__ import annotations

from datetime import date, datetime

from custom_components.heizplan.engine import active_absences, end_absences, ended_absences
from custom_components.heizplan.models import Absence, HeizplanData

from .helpers import BERLIN, THU, local

RUNNING = Absence(id="run", start=datetime(2026, 12, 9, 8, 0), end=datetime(2026, 12, 20, 18, 0))
LATER = Absence(id="later", start=datetime(2027, 2, 1, 8, 0), end=datetime(2027, 2, 8, 18, 0))
JUST_STARTED = Absence(
    id="new", start=datetime(2026, 12, 10, 12, 30), end=datetime(2026, 12, 11, 8, 0)
)


def test_active_absences() -> None:
    now = local(THU, "12:30")
    assert active_absences([RUNNING, LATER, JUST_STARTED], now, BERLIN) == [
        RUNNING,
        JUST_STARTED,
    ]


def test_end_all_active_at_current_minute() -> None:
    now = local(THU, "12:30").replace(second=42)
    result = end_absences([RUNNING, LATER, JUST_STARTED], now, BERLIN)
    assert (result.ended, result.deleted) == (["run", "new"], [])
    assert result.absences[0].end == datetime(2026, 12, 10, 12, 30)
    # started in this minute: empty after ending, dropped
    assert result.absences[1:] == [LATER]
    assert active_absences(result.absences, now, BERLIN) == []


def test_end_one_absence_only() -> None:
    now = local(THU, "12:31")
    result = end_absences([RUNNING, JUST_STARTED], now, BERLIN, "new")
    assert (result.ended, result.deleted) == (["new"], [])
    assert result.absences[0] == RUNNING
    assert result.absences[1].end == datetime(2026, 12, 10, 12, 31)


def test_end_future_absence_deletes_it() -> None:
    now = local(THU, "05:00")
    result = end_absences([RUNNING, LATER], now, BERLIN, "later")
    assert (result.absences, result.ended, result.deleted) == ([RUNNING], [], ["later"])


def test_end_nothing_running() -> None:
    now = local(THU, "05:00")
    result = end_absences([LATER], now, BERLIN)
    assert (result.absences, result.ended, result.deleted) == ([LATER], [], [])


def test_end_in_repeated_dst_hour() -> None:
    """Second 02:30 of the fall-back night: the end (first 02:30) is in the past."""
    absence = Absence(id="x", start=datetime(2026, 10, 24, 8, 0), end=datetime(2026, 10, 30, 8, 0))
    now = local(date(2026, 10, 25), "02:30", fold=1)
    result = end_absences([absence], now, BERLIN)
    assert result.ended == ["x"]
    assert active_absences(result.absences, now, BERLIN) == []


def test_ended_absences() -> None:
    now = local(THU, "12:30")
    over = Absence(id="over", start=datetime(2026, 12, 1, 8, 0), end=datetime(2026, 12, 10, 12, 30))
    assert ended_absences([over, RUNNING, LATER], now, BERLIN) == ["over"]


def test_upsert_absence() -> None:
    data = HeizplanData(absences=[RUNNING])
    changed = Absence(id="run", start=RUNNING.start, end=RUNNING.end, temperature=14.0)
    data.upsert_absence(changed)
    data.upsert_absence(LATER)
    assert data.absences == [changed, LATER]

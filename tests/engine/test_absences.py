"""Ending planned absences (return home, ``end_absence``)."""

from __future__ import annotations

from datetime import date, datetime

from custom_components.heizplan.engine import active_absences, end_absences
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
    absences, ended = end_absences([RUNNING, LATER, JUST_STARTED], now, BERLIN)
    assert ended == ["run", "new"]
    assert absences[0].end == datetime(2026, 12, 10, 12, 30)
    assert absences[1] == LATER
    # started in this minute: ends at its start (empty, no longer active)
    assert absences[2].end == absences[2].start
    assert active_absences(absences, now, BERLIN) == []


def test_end_one_absence_only() -> None:
    now = local(THU, "12:31")
    absences, ended = end_absences([RUNNING, JUST_STARTED], now, BERLIN, "new")
    assert ended == ["new"]
    assert absences[0] == RUNNING
    assert absences[1].end == datetime(2026, 12, 10, 12, 31)


def test_end_nothing_active() -> None:
    now = local(THU, "05:00")
    assert end_absences([LATER], now, BERLIN, None) == ([LATER], [])
    assert end_absences([RUNNING], now, BERLIN, "later") == ([RUNNING], [])


def test_end_in_repeated_dst_hour() -> None:
    """Second 02:30 of the fall-back night: the end (first 02:30) is in the past."""
    absence = Absence(id="x", start=datetime(2026, 10, 24, 8, 0), end=datetime(2026, 10, 30, 8, 0))
    now = local(date(2026, 10, 25), "02:30", fold=1)
    absences, ended = end_absences([absence], now, BERLIN)
    assert ended == ["x"]
    assert active_absences(absences, now, BERLIN) == []


def test_upsert_absence() -> None:
    data = HeizplanData(absences=[RUNNING])
    changed = Absence(id="run", start=RUNNING.start, end=RUNNING.end, temperature=14.0)
    data.upsert_absence(changed)
    data.upsert_absence(LATER)
    assert data.absences == [changed, LATER]

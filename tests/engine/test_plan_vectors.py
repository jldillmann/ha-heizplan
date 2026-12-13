"""Plan vectors shared with the card.

The card draws the plan with its own copy of the slot rules (``frontend/src/plan.ts``:
exception > holiday > weekday, carry-over of the last slot across midnight), because its
editor previews plans that are not saved yet. This test asks the engine which slot is
active at a set of local times and writes the answers to
``frontend/test/fixtures/plan-vectors.json``; ``test/unit/plan-vectors.test.ts`` checks
``segments()`` of the card against them. Regenerate with
``UPDATE_CONTRACT=1 pytest tests/engine/test_plan_vectors.py``.
"""

from __future__ import annotations

from datetime import date
import json
import os
from pathlib import Path
from typing import Any

from custom_components.heizplan.engine import scheduled_target
from custom_components.heizplan.settings import Settings

from .helpers import BERLIN, local, plan, slot

VECTORS = Path(__file__).parents[2] / "frontend" / "test" / "fixtures" / "plan-vectors.json"

PLAN = plan(
    {
        0: [slot("06:00", 21.0), slot("22:00", 17.0)],
        1: [slot("06:30", 20.0), slot("22:30", preset="eco")],
        2: [],  # Wednesday: Tuesday's last slot carries over all day
        3: [slot("05:00", preset="comfort"), slot("21:00", preset="sleep")],
        4: [slot("06:00", 20.5), slot("23:00", 16.5)],
        5: [slot("08:00", 21.5)],
        6: [slot("02:30", 18.0), slot("08:00", 22.0), slot("23:00", 16.0)],
    },
    {
        date(2026, 12, 24): [slot("07:00", 22.0)],  # exception
        date(2026, 12, 31): [],  # exception without switching: carry-over
        date(2026, 12, 25): [slot("09:00", 19.0)],  # exception beats the holiday
    },
)
HOLIDAYS = {date(2026, 12, 25): "1. Weihnachtstag", date(2026, 12, 26): "2. Weihnachtstag"}
SETTINGS = Settings(holidays=True, holiday_weekday=6)  # holidays use Sunday's plan
DAYS = [
    *(date(2026, 12, d) for d in range(7, 14)),  # a week, Wednesday without slots
    date(2026, 12, 24),
    date(2026, 12, 25),
    date(2026, 12, 26),  # holiday: Sunday's plan
    date(2026, 12, 27),  # after a holiday: its last slot carries over
    date(2026, 12, 31),
    date(2026, 3, 29),  # DST starts: 02:30 does not exist
    date(2026, 10, 25),  # DST ends: 02:00-03:00 twice
]
# local wall times, none in the skipped or repeated hour: between slots, exactly at the
# slot starts of the plan and one second before them
STARTS = ["05:00", "06:00", "06:30", "07:00", "08:00", "09:00", "21:00", "22:00", "22:30", "23:00"]
TIMES = sorted(
    {"00:00", "01:30", "03:30", "05:30", "06:15", "07:30", "12:00", "22:15", "23:30"}
    | set(STARTS)
    | {
        f"{int(t[:2]) - 1:02d}:59:59" if t[3:] == "00" else f"{t[:2]}:{int(t[3:]) - 1:02d}:59"
        for t in STARTS
    }
)


def vectors() -> dict[str, Any]:
    probes = []
    for day in DAYS:
        for hhmm in TIMES:
            target = scheduled_target(PLAN, local(day, hhmm), BERLIN, HOLIDAYS, SETTINGS)
            expected = None
            if target is not None:
                expected = (
                    {"preset": target.preset}
                    if target.preset is not None
                    else {"temp": target.temperature}
                )
            probes.append({"date": day.isoformat(), "time": hhmm, "slot": expected})
    return {
        "plan": PLAN.to_dict(),
        "holidays": {d.isoformat(): name for d, name in HOLIDAYS.items()},
        "holiday_weekday": SETTINGS.holiday_weekday,
        "probes": probes,
    }


def test_plan_vectors_are_current() -> None:
    text = json.dumps(vectors(), indent=2) + "\n"
    if os.environ.get("UPDATE_CONTRACT"):  # pragma: no cover - developer tool
        VECTORS.write_text(text, encoding="utf-8")
    assert VECTORS.read_text(encoding="utf-8") == text, (
        "frontend/test/fixtures/plan-vectors.json is outdated: run "
        "UPDATE_CONTRACT=1 pytest tests/engine/test_plan_vectors.py"
    )


def test_plan_vectors_cover_the_rules() -> None:
    """Spot checks of the engine's answers the card is held to."""
    probes = {(p["date"], p["time"]): p["slot"] for p in vectors()["probes"]}
    assert probes["2026-12-09", "12:00"] == {"preset": "eco"}  # Wednesday: carry-over
    # an exception replaces the whole day: before its first slot the day before carries over
    assert probes["2026-12-24", "06:15"] == {"preset": "eco"}
    assert probes["2026-12-24", "07:30"] == {"temp": 22.0}
    assert probes["2026-12-25", "12:00"] == {"temp": 19.0}  # exception beats holiday
    assert probes["2026-12-26", "12:00"] == {"temp": 22.0}  # holiday: Sunday's plan
    # empty exception, Wednesday without slots before it: Tuesday carries over
    assert probes["2026-12-31", "12:00"] == {"preset": "eco"}
    assert probes["2026-03-29", "03:30"] == {"temp": 18.0}  # slot in the skipped hour
    assert probes["2026-12-07", "05:59:59"] == {"temp": 16.0}  # Sunday's last slot
    assert probes["2026-12-07", "06:00"] == {"temp": 21.0}  # a slot applies from its start

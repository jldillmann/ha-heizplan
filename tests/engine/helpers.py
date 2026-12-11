"""Shared builders for engine tests."""

from __future__ import annotations

from datetime import UTC, date, datetime, time
from zoneinfo import ZoneInfo

from custom_components.heizplan.models import RoomPlan, Slot
from custom_components.heizplan.settings import WEEKDAYS

BERLIN = ZoneInfo("Europe/Berlin")

# Week of 2026-12-07 (Monday) .. 2026-12-13 (Sunday)
MON = date(2026, 12, 7)
THU = date(2026, 12, 10)


def slot(hhmm: str, temp: float | None = None, preset: str | None = None) -> Slot:
    return Slot(start=time.fromisoformat(hhmm), temperature=temp, preset=preset)


def plan(
    days: dict[int, list[Slot]] | None = None,
    exceptions: dict[date, list[Slot]] | None = None,
    *,
    enabled: bool = True,
    every_day: list[Slot] | None = None,
) -> RoomPlan:
    week = [list(every_day or []) for _ in range(WEEKDAYS)]
    for index, slots in (days or {}).items():
        week[index] = slots
    return RoomPlan(
        enabled=enabled,
        days=tuple(tuple(d) for d in week),
        exceptions={k: tuple(v) for k, v in (exceptions or {}).items()},
    )


def local(day: date, hhmm: str, *, fold: int = 0) -> datetime:
    """Aware Berlin datetime for a local wall time."""
    return datetime.combine(day, time.fromisoformat(hhmm), tzinfo=BERLIN).replace(fold=fold)


def utc(*args: int) -> datetime:
    return datetime(*args, tzinfo=UTC)  # type: ignore[misc]

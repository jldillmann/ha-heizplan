"""Planned absences: create, end and delete them (actions, presence, preheat).

Not a component (no listeners or timers): the coordinator owns it as
``coordinator.absences``. Every change is saved, logged in the event log and
re-evaluates all rooms.
"""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from homeassistant.util import dt as dt_util

from . import engine
from .models import Absence, AwaySource
from .runtime import ChangeKind

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator


class Absences:
    """Changes of the planned absences."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        self.coordinator = coordinator
        self._running: set[str] | None = None  # ids running at the last check (None: none yet)

    def track(self, now: datetime) -> None:
        """Log absences that began or ended by themselves since the last check.

        The first check only remembers what runs (a restart is no beginning).
        """
        coordinator = self.coordinator
        absences = {a.id: a for a in coordinator.data.absences}
        running = {
            a.id for a in engine.active_absences(coordinator.data.absences, now, coordinator.tz)
        }
        before, self._running = self._running, running
        if before is None:
            return
        for absence_id in sorted(running - before):
            absence = absences[absence_id]
            coordinator.history.add(
                None,
                "absence_started",
                id=absence_id,
                start=absence.start.isoformat(),
                end=absence.end.isoformat(),
            )
        for absence_id in sorted(before - running):
            if absence_id in absences:  # still there, but over: it ended by itself
                coordinator.history.add(
                    None, "absence_ended", ended=[absence_id], deleted=[], source="schedule"
                )

    async def async_set(self, absence: Absence) -> None:
        """Create an absence or replace the one with the same id; drop those that are over."""
        coordinator = self.coordinator
        data = coordinator.data
        over = set(engine.ended_absences(data.absences, dt_util.utcnow(), coordinator.tz))
        data.absences = [a for a in data.absences if a.id not in over]
        data.upsert_absence(absence)
        coordinator.history.add(
            None,
            "absence_set",
            id=absence.id,
            start=absence.start.isoformat(),
            end=absence.end.isoformat(),
        )
        coordinator.save()
        await coordinator.async_evaluate(reason="absence", kind=ChangeKind.SETTINGS)

    async def async_end(
        self, absence_id: str | None = None, source: AwaySource = AwaySource.MANUAL
    ) -> engine.AbsenceEnd:
        """End the running absences, or only ``absence_id`` (deleted if not running)."""
        coordinator = self.coordinator
        unchanged = engine.AbsenceEnd(coordinator.data.absences, [], [])
        if coordinator.stopped:  # a task scheduled before the unload
            return unchanged
        now = dt_util.utcnow()
        if source is not AwaySource.MANUAL and not engine.active_absences(
            coordinator.data.absences, now, coordinator.tz
        ):
            return unchanged  # return home: only a running absence ends
        result = engine.end_absences(coordinator.data.absences, now, coordinator.tz, absence_id)
        if result.ended or result.deleted:
            if self._running is not None:
                self._running.difference_update(result.ended)  # logged here, not by track()
            coordinator.data.absences = result.absences
            coordinator.history.add(
                None,
                "absence_ended",
                ended=result.ended,
                deleted=result.deleted,
                source=str(source),
            )
            coordinator.save()
            await coordinator.async_evaluate(reason="absence", kind=ChangeKind.SETTINGS)
        return result

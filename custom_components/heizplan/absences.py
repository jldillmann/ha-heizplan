"""Planned absences: create, end and delete them (actions, presence, preheat).

Not a component (no listeners or timers): the coordinator owns it as
``coordinator.absences``. Every change is saved, logged in the event log and
re-evaluates all rooms. Automatic sources (return home detected by presence
or preheat) are only logged in observe mode (``HeizplanCoordinator.logs_only``).
"""

from __future__ import annotations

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

    async def async_set(self, absence: Absence) -> None:
        """Create an absence or replace the one with the same id; drop those that are over."""
        coordinator = self.coordinator
        data = coordinator.data
        over = set(engine.ended_absences(data.absences, dt_util.utcnow(), coordinator.tz))
        data.absences = [a for a in data.absences if a.id not in over]
        data.upsert_absence(absence)
        coordinator.history.add(None, "absence_set", id=absence.id)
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
        if source is not AwaySource.MANUAL:
            # return home: only running absences of the data decisions are made from
            running = engine.active_absences(
                coordinator.decision_inputs().data.absences, now, coordinator.tz
            )
            if not running or coordinator.logs_only(
                source, "would_end_absence", ids=[a.id for a in running]
            ):
                return unchanged
        result = engine.end_absences(coordinator.data.absences, now, coordinator.tz, absence_id)
        if result.ended or result.deleted:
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

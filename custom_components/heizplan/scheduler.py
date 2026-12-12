"""The timer of the runtime.

One exact timer at the earliest of ``engine.due_times`` (re-planned after
every change) plus a daily refresh at local midnight. No minute polling:
every run of the old package's control automation pushed the interesting
trace out of the five stored traces.

When the timer fires, only the rooms that are due are evaluated; an absence
start or end evaluates all rooms.
"""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from homeassistant.core import callback
from homeassistant.helpers.event import async_track_time_change
from homeassistant.util import dt as dt_util

from . import engine
from .engine import DecisionInputs
from .runtime import ClimateState, ComponentBase, NextChange

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator


class Scheduler(ComponentBase):
    """Keeps the single timer and the next planned switching point."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self.next_change: NextChange | None = None
        self._due = engine.DueTimes(rooms={}, all_rooms=None)
        self._timer = self.timer(self._on_timer)

    def on_start(self) -> None:
        """Plan the first timer and the daily refresh."""
        self.track(
            async_track_time_change(self.hass, self._async_on_midnight, hour=0, minute=0, second=0)
        )
        self.replan(dt_util.utcnow())

    def replan(self, now: datetime) -> None:
        """Set the timer to the next instant any decision may change."""
        self._timer.cancel()
        coordinator = self.coordinator
        inputs = coordinator.decision_inputs()
        self._due = engine.due_times(inputs.data, now, coordinator.tz, inputs.holidays)
        wakeup = self._due.earliest
        self.next_change = None if wakeup is None else self._next_change(inputs, wakeup)
        if wakeup is not None:
            self._timer.at(wakeup)

    def _next_change(self, inputs: DecisionInputs, at: datetime) -> NextChange:
        coordinator = self.coordinator
        data = inputs.data
        wakeup = at.astimezone(coordinator.tz)
        rooms = data.ordered(
            e for e, due in self._due.rooms.items() if due == at and e in data.rooms
        )
        if not rooms:
            return NextChange(at=wakeup, entity_id=None, target=None)
        entity_id = rooms[0]
        climate = ClimateState.from_state(self.hass.states.get(entity_id))
        decision = engine.resolve(
            entity_id,
            data,
            wakeup,
            coordinator.tz,
            inputs.holidays,
            away=data.away,
            preset_modes=climate.preset_modes if climate is not None else [],
        )
        return NextChange(at=wakeup, entity_id=entity_id, target=decision.target)

    def _on_timer(self, _now: datetime) -> None:
        # a background task of the entry: cancelled on unload, never blocks startup
        self.coordinator.entry.async_create_background_task(
            self.hass, self._async_on_timer(), "heizplan_schedule"
        )

    async def _async_on_timer(self) -> None:
        now = dt_util.utcnow()
        if self._due.all_rooms is not None and self._due.all_rooms <= now:
            due: list[str] | None = None
        else:
            due = [e for e, at in self._due.rooms.items() if at <= now]
        await self.coordinator.async_evaluate(due, reason="schedule")

    @callback
    def _async_on_midnight(self, _now: datetime) -> None:
        # Clear expired overrides and re-plan; nothing is set unless a room
        # is due. The holidays reload themselves (see holidays.py).
        self.coordinator.async_request_evaluate([], "midnight", notify_all=True)

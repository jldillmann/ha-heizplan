"""The timer of the runtime.

One exact timer at the earliest of ``engine.due_times`` (re-planned after
every change) plus a daily refresh at local midnight. No minute polling.
Each re-plan also finds the next planned rise of a target temperature
(``engine.next_rise``).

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
from .heat import preset_temperatures
from .runtime import ClimateState, ComponentBase, NextChange

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator


class Scheduler(ComponentBase):
    """Keeps the single timer and the next planned switching point."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self.next_change: NextChange | None = None
        self.next_rise: engine.Rise | None = None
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
        self.next_rise = self._next_rise(inputs, now)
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

    def update_next_rise(self) -> bool:
        """Find the next rise again (a thermostat's traits changed); whether it changed."""
        rise = self._next_rise(self.coordinator.decision_inputs(), dt_util.utcnow())
        changed = rise != self.next_rise
        self.next_rise = rise
        return changed

    def rose_since(self, since: datetime) -> datetime | None:
        """When a target rose as planned after ``since`` (while Heizplan did not run)."""
        if not self.coordinator.data.active:
            return None
        rise = self._next_rise(self.coordinator.decision_inputs(), since)
        return rise.at if rise is not None and rise.at <= dt_util.utcnow() else None

    def _next_rise(self, inputs: DecisionInputs, now: datetime) -> engine.Rise | None:
        rooms: dict[str, engine.RoomTraits] = {}
        for entity_id in inputs.data.rooms:
            climate = ClimateState.from_state(self.hass.states.get(entity_id))
            if climate is not None:
                rooms[entity_id] = engine.RoomTraits(
                    preset_modes=climate.preset_modes,
                    preset_temperatures=preset_temperatures(self.hass, entity_id, climate),
                    setpoint=climate.temperature,
                )
        return engine.next_rise(inputs.data, now, self.coordinator.tz, inputs.holidays, rooms)

    def _on_timer(self, _now: datetime) -> None:
        # a background task of the entry: cancelled on unload, never blocks startup
        self.spawn(self._async_on_timer(), "heizplan_schedule", background=True)

    def due(self, now: datetime) -> list[str] | None:
        """Rooms whose switching time has come since the last re-plan (``None``: all)."""
        if self._due.all_rooms is not None and self._due.all_rooms <= now:
            return None
        return [e for e, at in self._due.rooms.items() if at <= now]

    async def _async_on_timer(self) -> None:
        await self.coordinator.async_evaluate(self.due(dt_util.utcnow()), reason="schedule")

    @callback
    def _async_on_midnight(self, _now: datetime) -> None:
        # Clear expired overrides and re-plan; nothing is set unless a room
        # is due. The holidays reload themselves (see holidays.py).
        self.coordinator.async_request_evaluate([], "midnight", notify_all=True)

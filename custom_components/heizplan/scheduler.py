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

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.event import async_track_point_in_utc_time, async_track_time_change
from homeassistant.util import dt as dt_util

from . import engine
from .engine import DecisionInputs
from .runtime import ClimateState, NextChange

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator


class Scheduler:
    """Keeps the single timer and the next planned switching point."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        self.coordinator = coordinator
        self.hass: HomeAssistant = coordinator.hass
        self.next_change: NextChange | None = None
        self._due = engine.DueTimes(rooms={}, all_rooms=None)
        self._unsub_timer: CALLBACK_TYPE | None = None
        self._unsub_midnight: CALLBACK_TYPE | None = None

    async def async_start(self) -> None:
        """Plan the first timer and the daily refresh."""
        self._unsub_midnight = async_track_time_change(
            self.hass, self._async_on_midnight, hour=0, minute=0, second=0
        )
        self.replan(dt_util.utcnow())

    @callback
    def async_stop(self) -> None:
        """Cancel both timers."""
        for unsub in (self._unsub_timer, self._unsub_midnight):
            if unsub is not None:
                unsub()
        self._unsub_timer = self._unsub_midnight = None

    def replan(self, now: datetime) -> None:
        """Set the timer to the next instant any decision may change."""
        if self._unsub_timer is not None:
            self._unsub_timer()
            self._unsub_timer = None
        coordinator = self.coordinator
        inputs = coordinator.decision_inputs()
        self._due = engine.due_times(inputs.data, now, coordinator.tz, inputs.holidays)
        wakeup = self._due.earliest
        self.next_change = None if wakeup is None else self._next_change(inputs, wakeup)
        if wakeup is not None:
            self._unsub_timer = async_track_point_in_utc_time(
                self.hass, self._async_on_timer, wakeup
            )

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

    async def _async_on_timer(self, _now: datetime) -> None:
        self._unsub_timer = None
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
        self.coordinator.async_request_evaluate([], "midnight")

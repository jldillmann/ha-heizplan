"""Retrying thermostats that could not be set or left their target.

While :attr:`.climate_writer.ClimateWriter.failing` lists rooms, the failing
rooms are evaluated again every :data:`RETRY_INTERVAL`: the plan is retried,
and a streak that keeps failing reaches the threshold of the repair issue
``climate_unreachable`` (about ten minutes after the first failure) even when
nothing else would evaluate the room.

:class:`Realign` brings thermostats back that left the target of the plan by themselves,
e.g. because Better Thermostat restored an old setpoint after a restart or a closed
window. A change made by hand is an override, not a deviation, and stays.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import TYPE_CHECKING

from homeassistant.core import callback
from homeassistant.util import dt as dt_util

from .runtime import ChangeKind, ClimateState, ComponentBase

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

RETRY_INTERVAL = timedelta(minutes=5)
# wait before each correction of the same target; the last one repeats. Growing, so that
# Heizplan does not wrestle with a thermostat that keeps going its own way.
REALIGN_AFTER = tuple(timedelta(minutes=m) for m in (1, 5, 15, 30))


class ClimateRetry(ComponentBase):
    """Re-evaluates the failing rooms while there are any."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self._retry = self.timer(self._on_retry)

    def on_start(self) -> None:
        """Check after every evaluation whether rooms still fail."""
        self.track(self.coordinator.async_add_listener(self._async_check, ChangeKind.DECISIONS))

    @callback
    def _async_check(self, _kind: ChangeKind) -> None:
        if not self.coordinator.writer.failing:
            self._retry.cancel()
        elif not self._retry.armed:
            self._retry.after(RETRY_INTERVAL)

    @callback
    def _on_retry(self, _now: datetime) -> None:
        failing = self.coordinator.writer.failing
        if failing:
            self.coordinator.async_request_evaluate(failing, "retry")


@dataclass(slots=True)
class _Drift:
    """A target its thermostat left, and when it is set again."""

    since: datetime  # since when the target applies: another one starts anew
    due: datetime | None = None
    tries: int = 0


class Realign(ComponentBase):
    """Sets the target again at thermostats that deviate from it."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self._drifts: dict[str, _Drift] = {}
        self._timer = self.timer(self._on_due)

    def on_start(self) -> None:
        """Follow the deviations (they are part of ``DECISIONS``)."""
        self.track(self.coordinator.async_add_listener(self._async_check, ChangeKind.DECISIONS))

    @callback
    def _async_check(self, _kind: ChangeKind) -> None:
        now = dt_util.utcnow()
        decisions = self.coordinator.decisions
        failing = self.coordinator.writer.failing  # those are up to ClimateRetry
        deviations = {
            room: deviation
            for room, deviation in self.coordinator.deviation_tracker.deviations.items()
            if room not in failing
        }
        # kept while the target applies: a thermostat that falls back again and again must
        # not start with the short wait every time
        self._drifts = {
            room: drift
            for room, drift in self._drifts.items()
            if room in decisions and decisions[room].since == drift.since
        }
        for room, drift in self._drifts.items():
            if room not in deviations:
                drift.due = None
        for room, deviation in deviations.items():
            drift = self._drifts.setdefault(room, _Drift(deviation.since))
            if drift.due is None:
                drift.due = now + REALIGN_AFTER[min(drift.tries, len(REALIGN_AFTER) - 1)]
        self._arm()

    def _arm(self) -> None:
        self._timer.cancel()
        if waiting := [drift.due for drift in self._drifts.values() if drift.due is not None]:
            self._timer.at(min(waiting))

    @callback
    def _on_due(self, _now: datetime) -> None:
        now = dt_util.utcnow()
        rooms = []
        for room, drift in self._drifts.items():
            if drift.due is None or drift.due > now:
                continue
            climate = ClimateState.from_state(self.hass.states.get(room))
            if climate is not None and climate.window_open:
                # Better Thermostat may restore its setpoint when the window closes
                drift.due = now + REALIGN_AFTER[0]
                continue
            drift.due = None
            drift.tries += 1
            rooms.append(room)
        self._arm()
        if rooms:
            self.coordinator.async_request_evaluate(rooms, "realign")

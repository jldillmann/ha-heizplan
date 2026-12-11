"""Deviations: thermostats not at the decided target.

:class:`DeviationTracker` (both modes) reports rooms whose thermostat still
differs from the decided target ``DEVIATION_GRACE_SECONDS`` after that
target started to apply. In observe mode this is the comparison between
package and integration; in control mode it shows thermostats that did not
follow.
"""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import TYPE_CHECKING, Any

from homeassistant.core import CALLBACK_TYPE, callback
from homeassistant.helpers.event import async_call_later
from homeassistant.util import dt as dt_util

from .const import DEVIATION_GRACE_SECONDS
from .runtime import ChangeKind, ClimateState, target_value

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator


class DeviationTracker:
    """Rooms whose thermostat differs from the decided target (both modes)."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        self.coordinator = coordinator
        self.deviations: dict[str, dict[str, Any]] = {}
        self._unsub_check: CALLBACK_TYPE | None = None

    async def async_start(self) -> None:
        """Nothing to subscribe: the coordinator updates the deviations."""

    @callback
    def async_stop(self) -> None:
        """Cancel the pending re-check."""
        if self._unsub_check is not None:
            self._unsub_check()
            self._unsub_check = None

    def update(self, now: datetime) -> bool:
        """Recompute the deviations; return True if they changed."""
        self.async_stop()
        coordinator = self.coordinator
        deviations: dict[str, dict[str, Any]] = {}
        next_check: datetime | None = None
        grace = timedelta(seconds=DEVIATION_GRACE_SECONDS)
        active = coordinator.decision_inputs().data.active
        for entity_id, decision in coordinator.decisions.items() if active else ():
            climate = ClimateState.from_state(coordinator.hass.states.get(entity_id))
            if decision.target is None or climate is None:
                continue
            settled = decision.since + grace
            if settled > now:
                next_check = settled if next_check is None else min(next_check, settled)
            elif climate.steps(decision.target):
                deviations[entity_id] = {
                    "entity_id": entity_id,
                    "target": target_value(decision.target),
                    "preset_mode": climate.preset,
                    "temperature": climate.temperature,
                    "since": decision.since.isoformat(),
                }
        changed = deviations != self.deviations
        self.deviations = deviations
        if next_check is not None:
            self._unsub_check = async_call_later(
                coordinator.hass, next_check - now, self._async_on_check
            )
        return changed

    @callback
    def _async_on_check(self, _now: datetime) -> None:
        self._unsub_check = None
        if self.update(dt_util.utcnow()):
            self.coordinator.notify(ChangeKind.DECISIONS)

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

from homeassistant.core import callback
from homeassistant.util import dt as dt_util

from .const import DEVIATION_GRACE_SECONDS
from .runtime import ChangeKind, ClimateState, ComponentBase, target_value

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator


class DeviationTracker(ComponentBase):
    """Rooms whose thermostat differs from the decided target (both modes).

    Nothing to subscribe: the coordinator calls :meth:`update`; the component
    only owns the timer of the next re-check.
    """

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self.deviations: dict[str, dict[str, Any]] = {}
        self._check = self.timer(self._async_on_check)

    def update(self, now: datetime) -> frozenset[str]:
        """Recompute the deviations; return the rooms whose deviation changed."""
        self._check.cancel()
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
        changed = frozenset(
            e
            for e in deviations.keys() | self.deviations.keys()
            if deviations.get(e) != self.deviations.get(e)
        )
        self.deviations = deviations
        if next_check is not None:
            self._check.at(next_check)
        return changed

    @callback
    def _async_on_check(self, _now: datetime) -> None:
        if changed := self.update(dt_util.utcnow()):
            self.coordinator.notify(ChangeKind.DECISIONS, changed)

"""Observe mode and deviations: compare like with like.

In observe mode the YAML package keeps controlling the thermostats. To
compare the integration with what the package does, the decisions are made
from the package's own data, not from the integration's storage:

* plans, overrides, settings (with absences and room order) and holidays
  from the attributes of ``sensor.heizplan_speicher`` (``legacy.from_legacy``),
* master switch and away state from ``input_boolean.heizplan_aktiv`` and
  ``input_boolean.heizplan_abwesend``.

The mirror follows every state change of these entities. The integration's
own stored data stays untouched. Without the package's storage sensor the
decisions fall back to the integration's own data (see diagnostics).

:class:`DeviationTracker` (both modes) reports rooms whose thermostat still
differs from the decided target ``DEVIATION_GRACE_SECONDS`` after that
target started to apply. In observe mode this is the comparison between
package and integration; in control mode it shows thermostats that did not
follow.
"""

from __future__ import annotations

from collections.abc import Callable, Mapping
from datetime import date, datetime, timedelta
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.const import STATE_ON, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import CALLBACK_TYPE, Event, EventStateChangedData, HomeAssistant, callback
from homeassistant.helpers.event import async_call_later, async_track_state_change_event
from homeassistant.util import dt as dt_util

from .const import (
    DEVIATION_GRACE_SECONDS,
    LEGACY_ACTIVE_ENTITY,
    LEGACY_AWAY_ENTITY,
    LEGACY_STORAGE_ENTITY,
)
from .legacy import from_legacy
from .models import HeizplanData
from .runtime import ChangeKind, ClimateState, target_value

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

_LOGGER = logging.getLogger(__name__)

MIRRORED_ENTITIES = (LEGACY_STORAGE_ENTITY, LEGACY_ACTIVE_ENTITY, LEGACY_AWAY_ENTITY)
SOURCE_LEGACY = "legacy"  # decisions use the package's data
SOURCE_OWN = "own_data"  # package storage sensor missing: own data


def _mapping(value: Any) -> Mapping[str, Any]:
    return value if isinstance(value, Mapping) else {}


def _holidays(raw: Any) -> set[date]:
    """Local dates of the package's ``feiertage`` attribute (date -> name)."""
    days: set[date] = set()
    for key in _mapping(raw):
        try:
            days.add(date.fromisoformat(str(key)))
        except ValueError:
            continue
    return days


class LegacyMirror:
    """The YAML package's data as input for observe-mode decisions."""

    def __init__(self, hass: HomeAssistant, on_change: Callable[[], None]) -> None:
        self.hass = hass
        self._on_change = on_change
        self.data: HeizplanData | None = None  # None: package storage not available
        self.holidays: set[date] = set()
        self.warnings: list[str] = []
        self._unsub: CALLBACK_TYPE | None = None

    @property
    def source(self) -> str:
        """Where the observe-mode decisions come from."""
        return SOURCE_LEGACY if self.data is not None else SOURCE_OWN

    async def async_start(self) -> None:
        """Read the package's data and follow its changes."""
        self._load()
        self._unsub = async_track_state_change_event(
            self.hass, list(MIRRORED_ENTITIES), self._async_on_change
        )

    @callback
    def async_stop(self) -> None:
        """Stop following the package."""
        if self._unsub is not None:
            self._unsub()
            self._unsub = None

    @callback
    def _async_on_change(self, _event: Event[EventStateChangedData]) -> None:
        self._load()
        self._on_change()

    def _load(self) -> None:
        state = self.hass.states.get(LEGACY_STORAGE_ENTITY)
        if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            if self.data is not None:
                _LOGGER.info("%s is gone; observe mode uses its own data", LEGACY_STORAGE_ENTITY)
            self.data, self.holidays, self.warnings = None, set(), []
            return
        attributes = state.attributes
        data, warnings = from_legacy(
            _mapping(attributes.get("plans")),
            _mapping(attributes.get("einstellungen")),
            _mapping(attributes.get("overrides")),
        )
        data.active = self._is_on(LEGACY_ACTIVE_ENTITY, default=True)
        data.away = self._is_on(LEGACY_AWAY_ENTITY, default=False)
        if warnings != self.warnings:
            for warning in warnings:
                _LOGGER.debug("Package data: %s", warning)
        self.data, self.holidays, self.warnings = (
            data,
            _holidays(attributes.get("feiertage")),
            warnings,
        )

    def _is_on(self, entity_id: str, *, default: bool) -> bool:
        state = self.hass.states.get(entity_id)
        if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            return default
        return state.state == STATE_ON

    def as_diagnostics(self) -> dict[str, Any]:
        """Source of the decisions and problems found in the package's data."""
        return {"source": self.source, "warnings": list(self.warnings)}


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

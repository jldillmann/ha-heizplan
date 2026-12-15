"""State changes of the thermostats: manual changes and thermostats coming back.

Manual changes
    Changes caused by Better Thermostat (hvac state, window, call for heat,
    heating blocked by)
    or by Heizplan itself (own context) are never manual. A manual change
    becomes an override until the next slot (or as configured).

Settle delay
    While Home Assistant starts, Better Thermostat restores target
    temperatures and presets without our context. State changes count as
    manual only ``MANUAL_SETTLE_SECONDS`` after Home Assistant has started,
    or after Heizplan was (re)loaded while it runs.

Availability catch-up
    A thermostat that comes (back) online is evaluated at once, so missed
    switching points are caught up. This is not delayed by the settle delay.
"""

from __future__ import annotations

from datetime import datetime, timedelta
import logging
from typing import TYPE_CHECKING

from homeassistant.const import ATTR_TEMPERATURE
from homeassistant.core import (
    Context,
    Event,
    EventStateChangedData,
    State,
    callback,
)
from homeassistant.util import dt as dt_util

from . import engine
from .const import (
    ATTR_CALL_FOR_HEAT,
    ATTR_DOOR_OPEN,
    ATTR_HEATING_BLOCKED_BY,
    ATTR_PRESET_MODE,
    ATTR_WINDOW_OPEN,
    MANUAL_SETTLE_SECONDS,
)
from .models import OverrideKind
from .runtime import UNAVAILABLE_STATES, ComponentBase

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

_LOGGER = logging.getLogger(__name__)

# Better Thermostat writes its state every few seconds (current_temperature,
# valve position, ...). Only these attributes (and the hvac state) matter.
# Attributes Better Thermostat changes itself; a change of them is never manual. Not
# hvac_action: it follows every target change, a manual one too.
BETTER_THERMOSTAT_ATTRIBUTES = (
    ATTR_WINDOW_OPEN,
    ATTR_DOOR_OPEN,
    ATTR_CALL_FOR_HEAT,
    ATTR_HEATING_BLOCKED_BY,
)
RELEVANT_ATTRIBUTES = (ATTR_PRESET_MODE, ATTR_TEMPERATURE, *BETTER_THERMOSTAT_ATTRIBUTES)


def _relevant_change(old: State, new: State) -> bool:
    """Whether a thermostat update can change a decision or a deviation."""
    return old.state != new.state or any(
        old.attributes.get(attr) != new.attributes.get(attr) for attr in RELEVANT_ATTRIBUTES
    )


def _changed_target(old: State, new: State) -> bool:
    """Whether only the target (preset or temperature) changed, not Better Thermostat."""
    if old.state in UNAVAILABLE_STATES or new.state in UNAVAILABLE_STATES:
        return False
    if old.state != new.state:  # hvac mode changed (Better Thermostat or user)
        return False
    old_attrs, new_attrs = old.attributes, new.attributes
    if any(old_attrs.get(a) != new_attrs.get(a) for a in BETTER_THERMOSTAT_ATTRIBUTES):
        return False
    # An open window blocks manual detection (1.0 behaviour). An open door does not: BT
    # lowers the valves, not its own setpoint, so a setpoint change then is a real one
    # (the door_open flip itself is handled above).
    if new_attrs.get(ATTR_WINDOW_OPEN):
        return False
    return any(old_attrs.get(a) != new_attrs.get(a) for a in (ATTR_TEMPERATURE, ATTR_PRESET_MODE))


class OverrideWatch(ComponentBase):
    """Listens to the thermostats of all rooms."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self._settled = False  # manual changes are detected (see "Settle delay")
        self._settle = self.timer(self._on_settled)

    def on_start(self) -> None:
        """Track the rooms; the settle delay starts once Home Assistant runs."""
        self.track_rooms(self._async_on_state_change)

    # ------------------------------------------------------------------
    # settle delay
    # ------------------------------------------------------------------

    def on_started(self) -> None:
        """Start the settle delay."""
        if MANUAL_SETTLE_SECONDS <= 0:
            self._settled = True
            return
        self._settle.after(timedelta(seconds=MANUAL_SETTLE_SECONDS))

    @callback
    def _on_settled(self, _now: datetime) -> None:
        self._settled = True
        _LOGGER.debug("Heizplan: detecting manual changes from now on")

    # ------------------------------------------------------------------
    # state changes
    # ------------------------------------------------------------------

    @callback
    def _async_on_state_change(self, event: Event[EventStateChangedData]) -> None:
        entity_id = event.data["entity_id"]
        old = event.data["old_state"]
        new = event.data["new_state"]
        if (
            new is not None
            and new.state not in UNAVAILABLE_STATES
            and (old is None or old.state in UNAVAILABLE_STATES)
        ):
            # (Back) online: catch up on switching points missed meanwhile.
            self.coordinator.async_request_evaluate([entity_id], "available")
            return
        if (
            old is not None
            and old.state not in UNAVAILABLE_STATES
            and (new is None or new.state in UNAVAILABLE_STATES)
        ):
            # Gone: the room's status is "offline" (nothing is set).
            self.coordinator.async_request_evaluate([entity_id], "unavailable")
            return
        if old is not None and new is not None:
            if not _relevant_change(old, new):
                return
            if _changed_target(old, new) and self._is_manual(entity_id, event.context):
                self._handle_manual_change(entity_id, event.context)
                return
        self.coordinator.async_update_deviations()

    def _is_manual(self, entity_id: str, context: Context) -> bool:
        """Whether a target change of ``entity_id`` counts as a manual change."""
        data = self.coordinator.data
        if self.coordinator.writer.is_own_context(context) or not data.active:
            return False
        if not self._settled:
            _LOGGER.debug("Ignoring change of %s while Home Assistant settles", entity_id)
            return False
        plan = data.rooms.get(entity_id)
        if plan is None or not plan.enabled:
            return False
        override = data.overrides.get(entity_id)
        return not (
            override is not None
            and override.kind is OverrideKind.BOOST
            and override.active(dt_util.utcnow())
        )

    def _handle_manual_change(self, entity_id: str, context: Context) -> None:
        coordinator = self.coordinator
        now = dt_util.utcnow()
        data = coordinator.data
        until = engine.override_until(
            data.rooms[entity_id],
            now,
            coordinator.tz,
            coordinator.holiday_calendar.holidays,
            data.settings,
        )
        coordinator.history.add(
            entity_id,
            "manual_change",
            context=context,
            until=until.isoformat() if until else None,
        )
        coordinator.async_set_manual_override(entity_id, now, until)

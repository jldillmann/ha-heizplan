"""State changes of the thermostats: manual changes and thermostats coming back.

Manual changes
    Same guards as the package's ``heizplan_override_erkennung``: changes
    caused by Better Thermostat (hvac state, window, call for heat), by
    Heizplan itself (own context) or by the package's control automation
    (its context) are never manual. In control mode a manual change becomes
    an override until the next slot (or as configured); in observe mode it
    is only logged, because the package stores its own override and the
    observe mirror picks it up.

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

from datetime import datetime
import logging
from typing import TYPE_CHECKING

from homeassistant.const import ATTR_TEMPERATURE
from homeassistant.core import (
    CALLBACK_TYPE,
    Context,
    Event,
    EventStateChangedData,
    HomeAssistant,
    State,
    callback,
)
from homeassistant.helpers.event import async_call_later, async_track_state_change_event
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from . import engine
from .const import ATTR_CALL_FOR_HEAT, ATTR_PRESET_MODE, ATTR_WINDOW_OPEN, MANUAL_SETTLE_SECONDS
from .models import OverrideKind
from .runtime import UNAVAILABLE_STATES, ChangeKind

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

_LOGGER = logging.getLogger(__name__)

# Better Thermostat writes its state every few seconds (current_temperature,
# valve position, ...). Only these attributes (and the hvac state) matter.
RELEVANT_ATTRIBUTES = (ATTR_PRESET_MODE, ATTR_TEMPERATURE, ATTR_WINDOW_OPEN, ATTR_CALL_FOR_HEAT)
# Attributes Better Thermostat changes itself; a change of them is never manual.
BETTER_THERMOSTAT_ATTRIBUTES = (ATTR_WINDOW_OPEN, ATTR_CALL_FOR_HEAT)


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
    if new_attrs.get(ATTR_WINDOW_OPEN):
        return False
    return any(old_attrs.get(a) != new_attrs.get(a) for a in (ATTR_TEMPERATURE, ATTR_PRESET_MODE))


class OverrideWatch:
    """Listens to the thermostats of all rooms."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        self.coordinator = coordinator
        self.hass: HomeAssistant = coordinator.hass
        self._settled = False  # manual changes are detected (see "Settle delay")
        self._tracked: frozenset[str] = frozenset()
        self._unsub_states: CALLBACK_TYPE | None = None
        self._unsubs: list[CALLBACK_TYPE] = []

    async def async_start(self) -> None:
        """Track the rooms and start the settle delay once Home Assistant runs."""
        self._unsubs.append(
            self.coordinator.async_add_listener(self._async_on_rooms_changed, ChangeKind.ROOMS)
        )
        self._unsubs.append(async_at_started(self.hass, self._async_on_started))
        self._subscribe()

    @callback
    def async_stop(self) -> None:
        """Cancel all listeners and the settle timer."""
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        if self._unsub_states is not None:
            self._unsub_states()
            self._unsub_states = None
        self._tracked = frozenset()

    # ------------------------------------------------------------------
    # settle delay and subscriptions
    # ------------------------------------------------------------------

    @callback
    def _async_on_started(self, _hass: HomeAssistant) -> None:
        if MANUAL_SETTLE_SECONDS <= 0:
            self._settled = True
            return
        self._unsubs.append(async_call_later(self.hass, MANUAL_SETTLE_SECONDS, self._on_settled))

    @callback
    def _on_settled(self, _now: datetime) -> None:
        self._settled = True
        _LOGGER.debug("Heizplan: detecting manual changes from now on")

    @callback
    def _async_on_rooms_changed(self, _kind: ChangeKind) -> None:
        self._subscribe()

    def _subscribe(self) -> None:
        coordinator = self.coordinator
        rooms = set(coordinator.data.rooms).union(coordinator.decision_data().rooms)
        wanted = frozenset(rooms.difference(coordinator.orphaned))
        if wanted == self._tracked and self._unsub_states is not None:
            return
        if self._unsub_states is not None:
            self._unsub_states()
            self._unsub_states = None
        self._tracked = wanted
        if wanted:
            self._unsub_states = async_track_state_change_event(
                self.hass, sorted(wanted), self._async_on_state_change
            )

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
        if old is not None and new is not None:
            if not _relevant_change(old, new):
                return
            if _changed_target(old, new) and self._is_manual(entity_id, event.context):
                self._handle_manual_change(entity_id, event.context)
                return
        self.coordinator.async_update_deviations()

    def _is_manual(self, entity_id: str, context: Context) -> bool:
        """Whether a target change of ``entity_id`` counts as a manual change."""
        data = self.coordinator.decision_data()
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
        if coordinator.writer.is_legacy_change(context):
            coordinator.history.add(entity_id, "legacy_change")
            coordinator.async_update_deviations(force_notify=True)
            return
        now = dt_util.utcnow()
        data = coordinator.decision_data()
        until = engine.override_until(
            data.rooms[entity_id],
            now,
            coordinator.tz,
            coordinator.decision_holidays(),
            data.settings,
        )
        stored = coordinator.writer.controls
        coordinator.history.add(
            entity_id,
            "manual_change",
            until=until.isoformat() if until else None,
            stored=stored,
        )
        if stored:
            coordinator.async_set_manual_override(entity_id, now, until)
        # Observe mode: the package stores its own override; the mirror
        # re-evaluates once it does. Until then the room is no deviation.

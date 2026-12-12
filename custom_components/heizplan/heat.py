"""Heat demand of the rooms.

:meth:`HeatWatch.demand` computes the demand of one room on request (planned
target from the decision, the rest from the state of its Better Thermostat),
:meth:`HeatWatch.demands` that of every room with a plan; the room and house
sensors, the card and diagnostics read it.

Better Thermostat updates its state every few seconds; the component follows
the thermostats of the rooms and tells the listeners (``ChangeKind.DECISIONS``,
only that room) when the demand of a room really changed: another temperature,
demand or call for heat. Changes of the decision are told by the coordinator
itself, so the component only refreshes what it compares against then.
"""

from __future__ import annotations

from typing import TYPE_CHECKING

from homeassistant.core import CALLBACK_TYPE, Event, EventStateChangedData, callback
from homeassistant.helpers.event import async_track_state_change_event

from . import engine
from .runtime import ChangeKind, ClimateState, ComponentBase

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator


class HeatWatch(ComponentBase):
    """Heat demand per room, with a notification when it changes."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self._last: dict[str, engine.HeatDemand] = {}  # what listeners were told last
        self._tracked: frozenset[str] = frozenset()
        self._unsub_states: CALLBACK_TYPE | None = None

    def on_start(self) -> None:
        """Follow the rooms; remember what the decisions tell."""
        self.track(
            self.coordinator.async_add_room_listener(self._async_on_change, ChangeKind.DECISIONS)
        )
        self.track(self.coordinator.async_add_listener(self._subscribe, ChangeKind.ROOMS))
        self._subscribe()

    def on_stop(self) -> None:
        """Release the state subscription."""
        if self._unsub_states is not None:
            self._unsub_states()
            self._unsub_states = None
        self._tracked = frozenset()

    def demand(self, entity_id: str) -> engine.HeatDemand:
        """Heat demand of a room now."""
        decision = self.coordinator.decisions.get(entity_id)
        target = decision.target if decision is not None else None
        climate = ClimateState.from_state(self.hass.states.get(entity_id))
        if climate is None:
            return engine.heat_demand(target, online=False)
        return climate.heat(target)

    def demands(self) -> dict[str, engine.HeatDemand]:
        """Heat demand of every room with a plan whose thermostat exists, in room order."""
        coordinator = self.coordinator
        rooms = coordinator.data.ordered(
            set(coordinator.data.rooms) - coordinator.registry.orphaned
        )
        return {entity_id: self.demand(entity_id) for entity_id in rooms}

    # ------------------------------------------------------------------
    # listeners
    # ------------------------------------------------------------------

    @callback
    def _subscribe(self, _kind: ChangeKind | None = None) -> None:
        coordinator = self.coordinator
        wanted = frozenset(set(coordinator.data.rooms) - coordinator.registry.orphaned)
        if wanted == self._tracked and self._unsub_states is not None:
            return
        if self._unsub_states is not None:
            self._unsub_states()
            self._unsub_states = None
        self._tracked = wanted
        self._last = {e: d for e, d in self._last.items() if e in wanted}
        if wanted:
            self._unsub_states = async_track_state_change_event(
                self.hass, sorted(wanted), self._async_on_state_change
            )

    @callback
    def _async_on_change(self, _kind: ChangeKind, entity_ids: frozenset[str] | None) -> None:
        """The coordinator told listeners about the rooms: nothing to add, only to remember."""
        for entity_id in self._tracked if entity_ids is None else entity_ids & self._tracked:
            self._last[entity_id] = self.demand(entity_id)

    @callback
    def _async_on_state_change(self, event: Event[EventStateChangedData]) -> None:
        entity_id = event.data["entity_id"]
        demand = self.demand(entity_id)
        if self._last.get(entity_id) != demand:
            self._last[entity_id] = demand
            self.coordinator.notify(ChangeKind.DECISIONS, {entity_id})

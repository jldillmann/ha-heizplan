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

from dataclasses import replace
from typing import TYPE_CHECKING

from homeassistant.core import (
    CALLBACK_TYPE,
    Event,
    EventStateChangedData,
    HomeAssistant,
    callback,
)
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_state_change_event

from . import engine
from .runtime import ChangeKind, ClimateState, ComponentBase

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator


# Words in the name of a Better Thermostat number entity that tell which preset it sets
# (the same table as the card's ``presetTemperatures``).
PRESET_WORDS = {
    "eco": ("eco",),
    "away": ("away", "abwesend"),
    "boost": ("boost",),
    "comfort": ("comfort", "komfort"),
    "home": ("home", "zuhause"),
    "sleep": ("sleep", "schlaf"),
    "activity": ("activity", "aktiv"),
    "baby": ("baby",),
}


def device_preset_temperatures(hass: HomeAssistant, entity_id: str) -> dict[str, float]:
    """Preset temperatures from the number entities on the device of a thermostat.

    For Better Thermostat versions that do not tell ``bt_preset_temperatures``: number
    entities of the same device whose name says "preset" (or "Voreinstellung") and a
    preset word.
    """
    registry = er.async_get(hass)
    entry = registry.async_get(entity_id)
    if entry is None or entry.device_id is None:
        return {}
    found: dict[str, float] = {}
    for number in er.async_entries_for_device(registry, entry.device_id):
        state = hass.states.get(number.entity_id)
        if number.domain != "number" or state is None:
            continue
        name = state.attributes.get("friendly_name") or ""
        text = f"{number.entity_id} {number.translation_key or ''} {name}".lower()
        if "preset" not in text and "voreinstellung" not in text:
            continue
        try:
            value = float(state.state)
        except ValueError:
            continue
        for preset, words in PRESET_WORDS.items():
            if preset not in found and any(word in text for word in words):
                found[preset] = value
    return found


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
        if (
            target is not None
            and target.preset is not None
            and target.preset.lower() not in climate.preset_temperatures
        ):
            # Better Thermostat does not tell it: the number entities of the device may
            extra = device_preset_temperatures(self.hass, entity_id)
            climate = replace(climate, preset_temperatures={**extra, **climate.preset_temperatures})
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

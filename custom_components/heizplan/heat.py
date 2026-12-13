"""Heat demand of the rooms.

:class:`HeatWatch` keeps the heat demand of every room with a plan (planned target
from the decision, the rest from the state of its Better Thermostat) in a cache that
the room and house sensors, the card and diagnostics read: nobody recomputes it.

The cache is refreshed in two places. The coordinator calls :meth:`HeatWatch.refresh`
before it tells the listeners about new decisions (they are told ``DECISIONS`` anyway).
Better Thermostat writes its state every few seconds; the component follows the
thermostats and tells the listeners ``ChangeKind.HEAT`` (only that room) when the
demand of a room really changed: another temperature, demand, call for heat or goal.
A change of the decision alone never ends up as ``HEAT``.

``needing`` tells the rooms that need heat, with hysteresis (:func:`.engine.needs_heat`).
"""

from __future__ import annotations

from collections.abc import Iterable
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


def preset_temperatures(
    hass: HomeAssistant, entity_id: str, climate: ClimateState
) -> dict[str, float]:
    """Preset temperatures of a thermostat: Better Thermostat's, plus its number entities'."""
    return {**device_preset_temperatures(hass, entity_id), **climate.preset_temperatures}


class HeatWatch(ComponentBase):
    """Heat demand per room, cached, with a notification when it changes."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self._demands: dict[str, engine.HeatDemand] = {}
        self._needing: set[str] = set()  # rooms that need heat (with hysteresis)
        self._tracked: frozenset[str] = frozenset()
        self._unsub_states: CALLBACK_TYPE | None = None

    def on_start(self) -> None:
        """Follow the rooms."""
        self.track(self.coordinator.async_add_listener(self._subscribe, ChangeKind.ROOMS))
        self._subscribe()

    def on_stop(self) -> None:
        """Release the state subscription."""
        if self._unsub_states is not None:
            self._unsub_states()
            self._unsub_states = None
        self._tracked = frozenset()

    # ------------------------------------------------------------------
    # reading
    # ------------------------------------------------------------------

    def demand(self, entity_id: str) -> engine.HeatDemand:
        """Heat demand of a room (computed if it was not cached yet)."""
        return self._demands.get(entity_id) or self._compute(entity_id)

    def demands(self) -> dict[str, engine.HeatDemand]:
        """Heat demand of every room with a plan whose thermostat exists, in room order."""
        return {entity_id: self.demand(entity_id) for entity_id in self._rooms()}

    def needing(self) -> list[str]:
        """The rooms that need heat, in room order."""
        return [entity_id for entity_id in self._rooms() if entity_id in self._needing]

    # ------------------------------------------------------------------
    # refreshing
    # ------------------------------------------------------------------

    def refresh(self, entity_ids: Iterable[str] | None = None) -> None:
        """Recompute the cache (``None``: all rooms); no notification."""
        rooms = set(self._rooms())
        for entity_id in set(self._demands) - rooms:
            del self._demands[entity_id]
            self._needing.discard(entity_id)
        for entity_id in rooms if entity_ids is None else rooms.intersection(entity_ids):
            self._store(entity_id)

    def _rooms(self) -> list[str]:
        coordinator = self.coordinator
        return coordinator.data.ordered(set(coordinator.data.rooms) - coordinator.registry.orphaned)

    def _compute(self, entity_id: str) -> engine.HeatDemand:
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
            climate = replace(
                climate, preset_temperatures=preset_temperatures(self.hass, entity_id, climate)
            )
        return climate.heat(target)

    def _store(self, entity_id: str) -> bool:
        """Cache the demand of a room; whether it changed."""
        demand = self._compute(entity_id)
        changed = self._demands.get(entity_id) != demand
        self._demands[entity_id] = demand
        if engine.needs_heat(demand, entity_id in self._needing):
            self._needing.add(entity_id)
        else:
            self._needing.discard(entity_id)
        return changed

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
        if wanted:
            self._unsub_states = async_track_state_change_event(
                self.hass, sorted(wanted), self._async_on_state_change
            )

    @callback
    def _async_on_state_change(self, event: Event[EventStateChangedData]) -> None:
        entity_id = event.data["entity_id"]
        if self._store(entity_id):
            self.coordinator.notify(ChangeKind.HEAT, {entity_id})
        # the setpoint only counts while a manual change or boost holds it
        overridden = entity_id in self.coordinator.data.overrides
        old = _rise_traits(ClimateState.from_state(event.data["old_state"]), overridden)
        new = _rise_traits(ClimateState.from_state(event.data["new_state"]), overridden)
        if old != new:
            self.coordinator.thermostat_traits_changed(entity_id)


def _rise_traits(climate: ClimateState | None, overridden: bool) -> tuple[object, ...] | None:
    """What of a thermostat the next rise depends on (see ``engine.RoomTraits``)."""
    if climate is None:
        return None
    setpoint = climate.temperature if overridden else None
    return (climate.preset_modes, dict(climate.preset_temperatures), setpoint)

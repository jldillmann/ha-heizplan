"""Heat demand of the rooms.

:class:`HeatWatch` keeps the heat demand of every room with a plan and of every enabled
Better Thermostat without one (planned target from the decision; without a plan or with a
paused one the thermostat's own setpoint; the rest from the state of its thermostat) in a
cache that the room and house sensors, the card and diagnostics read: nobody recomputes it.

The cache is refreshed in two places. The coordinator calls :meth:`HeatWatch.refresh`
before it tells the listeners about new decisions (they are told ``DECISIONS`` anyway).
Better Thermostat writes its state every few seconds; the component follows the
thermostats and tells the listeners ``ChangeKind.HEAT`` (only that room) when the
demand of a room really changed: another temperature, demand, heating, blocked by or goal.
A change of the decision alone never ends up as ``HEAT``.

``needing`` tells the rooms that need heat, with hysteresis (:func:`.engine.needs_heat`).
"""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import replace
from typing import TYPE_CHECKING

from homeassistant.core import (
    Event,
    EventStateChangedData,
    HomeAssistant,
    callback,
)
from homeassistant.helpers import entity_registry as er

from . import engine
from .runtime import ChangeKind, ClimateState, ComponentBase, better_thermostats, parse_temperature

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator


# Words in the name of a Better Thermostat number entity that tell which preset it sets
# (the same table as the card's ``PRESET_WORDS``).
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


def number_text(entity_id: str, translation_key: str | None, name: str | None) -> str:
    """What the preset of a number entity is read from (lower case)."""
    return f"{entity_id} {translation_key or ''} {name or ''}".lower()


def number_preset_temperatures(numbers: Iterable[tuple[str, str]]) -> dict[str, float]:
    """Preset temperatures from number entities, each as (:func:`number_text`, state).

    A number counts if its text says "preset" (or "Voreinstellung") and a preset word;
    the first number of a preset wins. The same rule as ``numberPresetTemperatures`` in
    the card, checked by the shared vectors in ``tests/integration/test_contract.py``.
    """
    found: dict[str, float] = {}
    for text, state in numbers:
        if "preset" not in text and "voreinstellung" not in text:
            continue
        value = parse_temperature(state)
        if value is None:
            continue
        for preset, words in PRESET_WORDS.items():
            if preset not in found and any(word in text for word in words):
                found[preset] = value
    return found


def device_numbers(hass: HomeAssistant, entity_id: str) -> list[er.RegistryEntry]:
    """The number entities on the device of a thermostat."""
    registry = er.async_get(hass)
    entry = registry.async_get(entity_id)
    if entry is None or entry.device_id is None:
        return []
    return [
        number
        for number in er.async_entries_for_device(registry, entry.device_id)
        if number.domain == "number"
    ]


def device_preset_temperatures(hass: HomeAssistant, entity_id: str) -> dict[str, float]:
    """Preset temperatures from the number entities on the device of a thermostat.

    For Better Thermostat versions that do not tell ``bt_preset_temperatures``.
    """
    numbers: list[tuple[str, str]] = []
    for number in device_numbers(hass, entity_id):
        if (state := hass.states.get(number.entity_id)) is None:
            continue
        name = state.attributes.get("friendly_name")
        numbers.append((number_text(number.entity_id, number.translation_key, name), state.state))
    return number_preset_temperatures(numbers)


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
        self._numbers: dict[str, str] = {}  # number entity on a room's device -> room
        self._bts: frozenset[str] = frozenset()  # enabled Better Thermostats (re-read on re-track)

    def on_start(self) -> None:
        """Follow the rooms and the number entities on their devices (preset temperatures)."""
        self.track_rooms(self._async_on_state_change, extra=self._followed)
        # a number entity or a Better Thermostat added, removed or renamed
        self.track(
            self.hass.bus.async_listen(
                er.EVENT_ENTITY_REGISTRY_UPDATED,
                self._async_on_registry_updated,
                event_filter=_is_number_or_climate,
            )
        )

    def _followed(self) -> list[str]:
        """Besides the planned rooms: Better Thermostats without a plan (they heat too)
        and the number entities on the devices of all of them (preset temperatures).

        Re-reads the Better Thermostats and rebuilds :attr:`_numbers` (number entity -> room)
        on every re-track, so :meth:`_rooms` never scans the registry.
        """
        self._bts = frozenset(better_thermostats(self.hass))
        rooms = self._rooms()
        self._numbers = {
            number.entity_id: room for room in rooms for number in device_numbers(self.hass, room)
        }
        return [*rooms, *self._numbers]

    # ------------------------------------------------------------------
    # reading
    # ------------------------------------------------------------------

    def demand(self, entity_id: str) -> engine.HeatDemand:
        """Heat demand of a room (computed if it was not cached yet)."""
        return self._demands.get(entity_id) or self._compute(entity_id)

    def demands(self) -> dict[str, engine.HeatDemand]:
        """Heat demand of every room in room order: thermostats with a plan that exist
        and Better Thermostats without one (their own setpoint counts)."""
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
        return self.coordinator.data.ordered(self.planned_rooms() | self._bts)

    def _compute(self, entity_id: str) -> engine.HeatDemand:
        decision = self.coordinator.decisions.get(entity_id)
        target = decision.target if decision is not None else None
        climate = ClimateState.from_state(self.hass.states.get(entity_id))
        if climate is None:
            # the card still shows the preset temperatures the number entities tell
            return engine.heat_demand(
                target,
                online=False,
                preset_temperatures=device_preset_temperatures(self.hass, entity_id),
            )
        # what Better Thermostat does not tell, the number entities of the device may (the
        # card shows these temperatures for the presets of the plan)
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
    def _async_on_registry_updated(self, _event: Event[er.EventEntityRegistryUpdatedData]) -> None:
        before = self._bts
        self.retrack_rooms()
        if changed := before ^ self._bts:
            # a Better Thermostat added, removed or disabled: the house sensors follow now,
            # not only at the next state change
            self.refresh()
            self.coordinator.notify(ChangeKind.HEAT, changed)

    @callback
    def _async_on_state_change(self, event: Event[EventStateChangedData]) -> None:
        entity_id = event.data["entity_id"]
        room = self._numbers.get(entity_id)
        if room is not None:  # a preset number of a room's device
            if self._store(room):
                self.coordinator.notify(ChangeKind.HEAT, {room})
                if room in self.coordinator.data.rooms:  # next rise: planned rooms only
                    self.coordinator.thermostat_traits_changed(room)
            return
        if self._store(entity_id):
            self.coordinator.notify(ChangeKind.HEAT, {entity_id})
        # the setpoint only counts while a manual change or boost holds it
        overridden = entity_id in self.coordinator.data.overrides
        old = _rise_traits(ClimateState.from_state(event.data["old_state"]), overridden)
        new = _rise_traits(ClimateState.from_state(event.data["new_state"]), overridden)
        if old != new and entity_id in self.coordinator.data.rooms:
            self.coordinator.thermostat_traits_changed(entity_id)


@callback
def _is_number_or_climate(data: er.EventEntityRegistryUpdatedData) -> bool:
    """Preset number entities and thermostats (a Better Thermostat added or removed)."""
    return data["entity_id"].startswith(("number.", "climate."))


def _rise_traits(climate: ClimateState | None, overridden: bool) -> tuple[object, ...] | None:
    """What of a thermostat the next rise depends on (see ``engine.RoomTraits``)."""
    if climate is None:
        return None
    setpoint = climate.temperature if overridden else None
    return (climate.preset_modes, dict(climate.preset_temperatures), setpoint)

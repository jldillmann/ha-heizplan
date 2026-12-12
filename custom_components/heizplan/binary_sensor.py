"""Binary sensors of the Heizplan integration."""

from __future__ import annotations

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import HeizplanConfigEntry
from .entity import HeizplanEntity
from .runtime import ChangeKind

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: HeizplanConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the binary sensors."""
    async_add_entities([HeatNeededSensor(entry, "heat_needed")])


class HeatNeededSensor(HeizplanEntity, BinarySensorEntity):
    """On as soon as one room needs heat (for the heat source: boiler, heat pump ...)."""

    _unrecorded_attributes = frozenset({"rooms"})
    _change_kinds = ChangeKind.DECISIONS | ChangeKind.STATE

    def _update_from_coordinator(self) -> None:
        demands = self.coordinator.heat_watch.demands()
        rooms = [e for e, d in demands.items() if d.needs_heat]
        self._attr_is_on = bool(rooms)
        self._attr_extra_state_attributes = {"rooms": rooms}

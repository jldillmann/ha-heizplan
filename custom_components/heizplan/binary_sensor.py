"""Binary sensors of the Heizplan integration."""

from __future__ import annotations

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.components.binary_sensor.const import BinarySensorDeviceClass
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import HeizplanConfigEntry
from .entity import HeatSourceEntity, HeizplanEntity, async_setup_heat_source_entities
from .heat_source.logic import HeatSourceMode
from .runtime import ChangeKind

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: HeizplanConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the binary sensors."""
    async_add_entities([HeatNeededSensor(entry, "heat_needed")])
    async_setup_heat_source_entities(
        entry,
        async_add_entities,
        lambda entry, control: [
            HeatSourceConnectedSensor(entry, control, "heat_source_connected"),
            BoilerValueSensor(entry, control, "burner"),
            BoilerValueSensor(entry, control, "heat_source_pump"),
        ],
    )


class HeatNeededSensor(HeizplanEntity, BinarySensorEntity):
    """On as soon as one room needs heat (for the heat source: boiler, heat pump ...)."""

    _unrecorded_attributes = frozenset({"rooms"})
    _change_kinds = ChangeKind.DECISIONS | ChangeKind.HEAT

    def _update_from_coordinator(self) -> None:
        rooms = self.coordinator.heat_watch.needing()
        self._attr_is_on = bool(rooms)
        self._attr_extra_state_attributes = {"rooms": rooms}


class HeatSourceConnectedSensor(HeatSourceEntity, BinarySensorEntity):
    """Values arrive from the boiler (unavailable in mode off)."""

    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def _update_from_coordinator(self) -> None:
        self._attr_available = self.control.mode is not HeatSourceMode.OFF
        self._attr_is_on = self.control.reader.connected()


class BoilerValueSensor(HeatSourceEntity, BinarySensorEntity):
    """Burner (flame) or heating pump as read from the boiler; unavailable while unknown."""

    _attr_device_class = BinarySensorDeviceClass.RUNNING

    def _update_from_coordinator(self) -> None:
        values = self.control.reader.values()
        value = values.flame if self._attr_translation_key == "burner" else values.pump
        self._attr_available = value is not None
        self._attr_is_on = bool(value)

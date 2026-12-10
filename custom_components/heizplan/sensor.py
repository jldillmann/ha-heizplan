"""Sensors of the Heizplan integration."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import Mode
from .coordinator import target_value
from .data import HeizplanConfigEntry
from .entity import HeizplanEntity

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: HeizplanConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the sensors."""
    async_add_entities(
        [
            NextChangeSensor(entry, "next_change"),
            ModeSensor(entry, "mode"),
            DeviationsSensor(entry, "deviations"),
        ]
    )


class NextChangeSensor(HeizplanEntity, SensorEntity):
    """Instant of the next planned switching point."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP

    @property
    def native_value(self) -> datetime | None:
        change = self.coordinator.next_change
        return change.at if change is not None else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        change = self.coordinator.next_change
        if change is None:
            return {"thermostat": None, "target": None}
        return {"thermostat": change.entity_id, "target": target_value(change.target)}


class ModeSensor(HeizplanEntity, SensorEntity):
    """Operating mode (observe or control); changed in the options."""

    _attr_device_class = SensorDeviceClass.ENUM
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_options: list[str] | None = [mode.value for mode in Mode]  # noqa: RUF012

    @property
    def native_value(self) -> str:
        return self.coordinator.mode.value


class DeviationsSensor(HeizplanEntity, SensorEntity):
    """Rooms whose thermostat differs from the decided target.

    A room counts once its target has applied for a few minutes (see
    ``DEVIATION_GRACE_SECONDS``). In observe mode this compares the
    integration with what the YAML package actually set.
    """

    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_state_class = SensorStateClass.MEASUREMENT
    _unrecorded_attributes = frozenset({"rooms"})

    @property
    def native_value(self) -> int:
        return len(self.coordinator.deviations)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"rooms": list(self.coordinator.deviations.values())}

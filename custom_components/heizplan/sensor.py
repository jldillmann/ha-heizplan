"""Sensors of the Heizplan integration."""

from __future__ import annotations

from collections.abc import Mapping
from datetime import datetime

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import Mode
from .coordinator import HeizplanConfigEntry
from .entity import HeizplanEntity
from .room_watch import as_attributes
from .runtime import ChangeKind, target_value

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
            WindowOpenSensor(entry, "window_open"),
            OfflineSensor(entry, "thermostats_offline"),
        ]
    )


class NextChangeSensor(HeizplanEntity, SensorEntity):
    """Instant of the next planned switching point."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _change_kinds = ChangeKind.DECISIONS

    def _update_from_coordinator(self) -> None:
        change = self.coordinator.scheduler.next_change
        self._attr_native_value = change.at if change is not None else None
        self._attr_extra_state_attributes = {
            "thermostat": change.entity_id if change is not None else None,
            "target": target_value(change.target) if change is not None else None,
        }


class ModeSensor(HeizplanEntity, SensorEntity):
    """Operating mode (observe or control); changed in the options."""

    _attr_device_class = SensorDeviceClass.ENUM
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_options: list[str] | None = [mode.value for mode in Mode]  # noqa: RUF012
    _change_kinds = ChangeKind(0)  # changes only with a reload

    def _update_from_coordinator(self) -> None:
        self._attr_native_value = self.coordinator.mode.value


class DeviationsSensor(HeizplanEntity, SensorEntity):
    """Rooms whose thermostat differs from the decided target.

    A room counts once its target has applied for a few minutes (see
    ``DEVIATION_GRACE_SECONDS``). In observe mode this compares the
    integration with what the YAML package actually set.
    """

    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_state_class = SensorStateClass.MEASUREMENT
    _unrecorded_attributes = frozenset({"rooms"})
    _change_kinds = ChangeKind.DECISIONS

    def _update_from_coordinator(self) -> None:
        deviations = self.coordinator.deviation_tracker.deviations
        self._attr_native_value = len(deviations)
        self._attr_extra_state_attributes = {"rooms": [d.as_dict() for d in deviations.values()]}


class _RoomWatchSensor(HeizplanEntity, SensorEntity):
    """Count of rooms tracked by :mod:`.room_watch`, with ``rooms`` and ``since``."""

    _attr_state_class = SensorStateClass.MEASUREMENT
    _unrecorded_attributes = frozenset({"rooms", "since"})
    _change_kinds = ChangeKind.STATE

    def _since(self) -> Mapping[str, datetime]:
        raise NotImplementedError  # pragma: no cover

    def _update_from_coordinator(self) -> None:
        since = self._since()
        self._attr_native_value = len(since)
        self._attr_extra_state_attributes = as_attributes(since)


class WindowOpenSensor(_RoomWatchSensor):
    """Rooms whose window is open (Better Thermostat ``window_open``)."""

    def _since(self) -> Mapping[str, datetime]:
        return self.coordinator.room_watch.windows


class OfflineSensor(_RoomWatchSensor):
    """Thermostats with a plan that are missing or unavailable."""

    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def _since(self) -> Mapping[str, datetime]:
        return self.coordinator.room_watch.offline

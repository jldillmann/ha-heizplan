"""Sensors of the Heizplan integration."""

from __future__ import annotations

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import Mode
from .coordinator import HeizplanConfigEntry
from .entity import HeizplanEntity
from .notifications import Notifications, Watch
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
        self._attr_extra_state_attributes = {"rooms": [dict(d) for d in deviations.values()]}


class _NotificationsSensor(HeizplanEntity, SensorEntity):
    """Count of rooms tracked by :mod:`.notifications`, with ``rooms`` and ``since``."""

    _attr_state_class = SensorStateClass.MEASUREMENT
    _unrecorded_attributes = frozenset({"rooms", "since"})
    _change_kinds = ChangeKind(0)  # follows the notifications component instead

    def _watches(self) -> dict[str, Watch]:
        raise NotImplementedError  # pragma: no cover

    def _update_from_coordinator(self) -> None:
        watches = self._watches()
        self._attr_native_value = len(watches)
        self._attr_extra_state_attributes = Notifications.as_attributes(watches)

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.async_on_remove(
            self.coordinator.notifications.async_add_listener(self._async_on_change)
        )


class WindowOpenSensor(_NotificationsSensor):
    """Rooms whose window is open (Better Thermostat ``window_open``)."""

    def _watches(self) -> dict[str, Watch]:
        return self.coordinator.notifications.windows


class OfflineSensor(_NotificationsSensor):
    """Thermostats with a plan that are missing or unavailable."""

    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def _watches(self) -> dict[str, Watch]:
        return self.coordinator.notifications.offline

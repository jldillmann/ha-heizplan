"""Sensors of the Heizplan integration."""

from __future__ import annotations

from collections.abc import Mapping
from datetime import datetime

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.const import EntityCategory, UnitOfTemperature, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import HeizplanConfigEntry
from .engine import RoomStatus
from .entity import (
    HeatSourceEntity,
    HeizplanEntity,
    HeizplanRoomEntity,
    async_setup_heat_source_entities,
    async_setup_room_entities,
)
from .heat_source.control import HeatSourceControl
from .heat_source.logic import Reason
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
            NextRiseSensor(entry, "next_rise"),
            DeviationsSensor(entry, "deviations"),
            WindowOpenSensor(entry, "window_open"),
            DoorOpenSensor(entry, "doors_open"),
            OfflineSensor(entry, "thermostats_offline"),
            HeatDemandSensor(entry, "heat_demand"),
            RoomsHeatingSensor(entry, "rooms_heating"),
        ]
    )
    async_setup_room_entities(entry, async_add_entities, "sensor", _room_sensors)
    async_setup_heat_source_entities(entry, async_add_entities, _heat_source_sensors)


def _heat_source_sensors(
    entry: HeizplanConfigEntry, control: HeatSourceControl
) -> list[HeatSourceEntity]:
    return [
        FlowProposalSensor(entry, control, "flow_proposal"),
        ProposalReasonSensor(entry, control, "proposal_reason"),
        BurnerStartsSensor(entry, control, "burner_starts"),
        BurnerRunTimeSensor(entry, control, "burner_run_time"),
    ]


def _room_sensors(
    entry: HeizplanConfigEntry, climate: er.RegistryEntry
) -> list[HeizplanRoomEntity]:
    return [
        TargetSensor(entry, climate, "target"),
        StatusSensor(entry, climate, "status"),
        RoomHeatDemandSensor(entry, climate, "room_heat_demand"),
    ]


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


class NextRiseSensor(HeizplanEntity, SensorEntity):
    """Instant of the next planned rise of a target temperature, with room and height."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _change_kinds = ChangeKind.DECISIONS

    def _update_from_coordinator(self) -> None:
        rise = self.coordinator.scheduler.next_rise
        self._attr_native_value = rise.at if rise is not None else None
        self._attr_extra_state_attributes = {
            "thermostat": rise.entity_id if rise is not None else None,
            "temperature": rise.temperature if rise is not None else None,
            "delta": rise.delta if rise is not None else None,
        }


class DeviationsSensor(HeizplanEntity, SensorEntity):
    """Rooms whose thermostat differs from the decided target.

    A room counts once its target has applied for a few minutes (see
    ``DEVIATION_GRACE_SECONDS``).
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


class DoorOpenSensor(_RoomWatchSensor):
    """Rooms whose door is open (Better Thermostat ``door_open``)."""

    def _since(self) -> Mapping[str, datetime]:
        return self.coordinator.room_watch.doors


class OfflineSensor(_RoomWatchSensor):
    """Thermostats with a plan that are missing or unavailable."""

    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def _since(self) -> Mapping[str, datetime]:
        return self.coordinator.room_watch.offline


# ---------------------------------------------------------------------------
# heat demand (house-wide)
# ---------------------------------------------------------------------------


class HeatDemandSensor(HeizplanEntity, SensorEntity):
    """Largest heat demand of all rooms in K (target minus current temperature)."""

    _attr_device_class = SensorDeviceClass.TEMPERATURE_DELTA  # a difference, not a temperature
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = UnitOfTemperature.KELVIN
    _attr_suggested_display_precision = 1
    _unrecorded_attributes = frozenset({"rooms"})
    _change_kinds = ChangeKind.DECISIONS | ChangeKind.HEAT

    def _update_from_coordinator(self) -> None:
        demands = self.coordinator.heat_watch.demands()
        self._attr_native_value = max((d.kelvin for d in demands.values()), default=0.0)
        self._attr_extra_state_attributes = {
            "rooms": {e: d.kelvin for e, d in demands.items() if d.kelvin > 0}
        }


class RoomsHeatingSensor(HeizplanEntity, SensorEntity):
    """Number of rooms whose thermostat heats now (``hvac_action``)."""

    _attr_state_class = SensorStateClass.MEASUREMENT
    _unrecorded_attributes = frozenset({"rooms"})
    _change_kinds = ChangeKind.DECISIONS | ChangeKind.HEAT

    def _update_from_coordinator(self) -> None:
        demands = self.coordinator.heat_watch.demands()
        heating = [e for e, d in demands.items() if d.heating]
        self._attr_native_value = len(heating)
        self._attr_extra_state_attributes = {"rooms": heating}


# ---------------------------------------------------------------------------
# per room (on the device of the room's Better Thermostat)
# ---------------------------------------------------------------------------


class _RoomSensor(HeizplanRoomEntity, SensorEntity):
    _attr_entity_category = EntityCategory.DIAGNOSTIC  # keeps it off generated area dashboards
    _change_kinds = ChangeKind.DECISIONS | ChangeKind.HEAT  # decisions and heat demand


class TargetSensor(_RoomSensor):
    """Target temperature of the room now: planned, else what its thermostat is set to."""

    _attr_device_class = SensorDeviceClass.TEMPERATURE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = UnitOfTemperature.CELSIUS
    _attr_suggested_display_precision = 1

    def _update_from_coordinator(self) -> None:
        room = self.room
        target = room.decision.target if room.decision is not None else None
        # the planned target (a preset: its temperature, if known); without a planned target
        # (manual change, boost, paused) what the thermostat is set to
        self._attr_available = room.heat.online
        self._attr_native_value = room.heat.goal
        self._attr_extra_state_attributes = {"preset": target.preset if target else None}


class StatusSensor(_RoomSensor):
    """What the room is doing: plan, manual, boost, absent, offline, paused ..."""

    _attr_device_class = SensorDeviceClass.ENUM
    _change_kinds = ChangeKind.DECISIONS
    _unrecorded_attributes = frozenset({"until", "next_at", "next_target"})

    def __init__(self, entry: HeizplanConfigEntry, climate: er.RegistryEntry, key: str) -> None:
        super().__init__(entry, climate, key)
        self._attr_options = [str(status) for status in RoomStatus]

    def _update_from_coordinator(self) -> None:
        decision = self.room.decision
        self._attr_native_value = str(decision.status) if decision is not None else None
        self._attr_extra_state_attributes = {
            "until": decision.until.isoformat() if decision and decision.until else None,
            "next_at": decision.next_at.isoformat() if decision and decision.next_at else None,
            "next_target": target_value(decision.next_target) if decision else None,
        }


class RoomHeatDemandSensor(_RoomSensor):
    """Heat demand of the room in K: target minus current temperature."""

    _attr_device_class = SensorDeviceClass.TEMPERATURE_DELTA
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = UnitOfTemperature.KELVIN
    _attr_suggested_display_precision = 1

    def _update_from_coordinator(self) -> None:
        heat = self.room.heat
        self._attr_available = heat.online
        self._attr_native_value = heat.kelvin
        attributes: dict[str, bool | str] = {"heating": heat.heating}
        if heat.blocked_by is not None:
            attributes["blocked_by"] = heat.blocked_by
        self._attr_extra_state_attributes = attributes


class FlowProposalSensor(HeatSourceEntity, SensorEntity):
    """Flow temperature Heizplan proposes (unknown while heating should be blocked)."""

    _attr_device_class = SensorDeviceClass.TEMPERATURE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = UnitOfTemperature.CELSIUS
    _attr_suggested_display_precision = 1

    def _update_from_coordinator(self) -> None:
        proposal = self.control.proposal
        self._attr_native_value = proposal.flow if proposal else None


class ProposalReasonSensor(HeatSourceEntity, SensorEntity):
    """Why the proposal is what it is; unknown in mode off."""

    _attr_device_class = SensorDeviceClass.ENUM
    _unrecorded_attributes = frozenset({"rooms"})

    def __init__(self, entry: HeizplanConfigEntry, control: HeatSourceControl, key: str) -> None:
        super().__init__(entry, control, key)
        self._attr_options = [str(reason) for reason in Reason]

    def _update_from_coordinator(self) -> None:
        proposal = self.control.proposal
        self._attr_native_value = str(proposal.reason) if proposal else None
        self._attr_extra_state_attributes = {"rooms": list(proposal.rooms) if proposal else []}


class BurnerStartsSensor(HeatSourceEntity, SensorEntity):
    """Burner starts within the last 24 hours (of the time observed)."""

    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def _update_from_coordinator(self) -> None:
        self._attr_available = self.control.reader.connected()
        self._attr_native_value = self.control.reader.stats().starts


class BurnerRunTimeSensor(HeatSourceEntity, SensorEntity):
    """Mean burner run time within the last 24 hours."""

    _attr_device_class = SensorDeviceClass.DURATION
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = UnitOfTime.MINUTES
    _attr_suggested_display_precision = 1
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def _update_from_coordinator(self) -> None:
        self._attr_available = self.control.reader.connected()
        self._attr_native_value = self.control.reader.stats().average_minutes

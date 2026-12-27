"""Sensors of the Heizplan integration."""

from __future__ import annotations

from collections.abc import Callable, Mapping
from dataclasses import dataclass
from datetime import datetime
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.const import (
    PERCENTAGE,
    EntityCategory,
    UnitOfEnergy,
    UnitOfPower,
    UnitOfPressure,
    UnitOfTemperature,
    UnitOfTime,
    UnitOfVolume,
)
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
from .heat_source.command import Status
from .heat_source.control import HeatSourceControl
from .heat_source.gas_meter import GasMeter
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
        ProposalReasonSensor(entry, control, "proposal_reason"),
        ControlSensor(entry, control, "heat_source_control"),
        GasTotalSensor(entry, control, GasMeter.total, "gas_total"),
        GasEnergySensor(entry, control, GasMeter.total_kwh, "gas_energy"),
        GasSensor(entry, control, GasMeter.today, "gas_today"),
        GasSensor(entry, control, GasMeter.meter, "gas_meter"),
        *(BoilerSensor(entry, control, spec) for spec in BOILER_SENSORS),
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


class ControlSensor(HeatSourceEntity, SensorEntity):
    """What the control does now, in *observe* what it would do (``dry_run``)."""

    _attr_device_class = SensorDeviceClass.ENUM

    def __init__(self, entry: HeizplanConfigEntry, control: HeatSourceControl, key: str) -> None:
        super().__init__(entry, control, key)
        self._attr_options = [str(status) for status in Status]

    def _update_from_coordinator(self) -> None:
        cmd = self.control.writer.command
        self._attr_native_value = str(cmd.status) if cmd else None
        self._attr_extra_state_attributes = (
            {
                "why": str(cmd.why),
                "flow": cmd.flow,
                "dry_run": not self.control.writer.sending,
            }
            if cmd
            else {}
        )


class GasSensor(HeatSourceEntity, SensorEntity):
    """Estimated gas consumption; unknown until readings of the gas meter calibrate it,
    unavailable without the boiler's energy counters. No state class: a new reading changes
    the day after the fact and moves the meter, which must not count as consumption."""

    _attr_device_class = SensorDeviceClass.GAS
    _attr_native_unit_of_measurement: str | None = UnitOfVolume.CUBIC_METERS
    _attr_suggested_display_precision = 2

    def __init__(
        self,
        entry: HeizplanConfigEntry,
        control: HeatSourceControl,
        value: Callable[[GasMeter], float | None],
        key: str,
    ) -> None:
        super().__init__(entry, control, key)
        self._value = value

    def _update_from_coordinator(self) -> None:
        value = self._value(self.control.gas)
        self._attr_available = self.control.gas.available
        self._attr_native_value = None if value is None else round(value, 4)


class GasTotalSensor(GasSensor):
    """Never falls, for the energy dashboard."""

    _attr_state_class = SensorStateClass.TOTAL_INCREASING


class GasEnergySensor(GasTotalSensor):
    """The same in kWh as on the gas bill."""

    _attr_device_class = SensorDeviceClass.ENERGY
    _attr_native_unit_of_measurement = UnitOfEnergy.KILO_WATT_HOUR
    _attr_suggested_display_precision = 1


@dataclass(frozen=True, slots=True)
class BoilerSensorSpec:
    """A value of the boiler shown as its own sensor (on the device "Therme")."""

    key: str  # translation key
    value: Callable[[HeatSourceControl], Any]
    device_class: SensorDeviceClass | None = None
    unit: str | None = None
    state_class: SensorStateClass | None = SensorStateClass.MEASUREMENT
    precision: int | None = None
    diagnostic: bool = False
    read: bool = True  # from the boiler: unavailable without connection


def _spread(control: HeatSourceControl) -> float | None:
    values = control.reader.values()
    if values.flow is None or values.return_ is None:
        return None
    return round(values.flow - values.return_, 2)


def _foreign_flow(control: HeatSourceControl) -> float | None:
    seen = control.reader.foreign()
    return seen.flow if seen is not None else None


def _temperature(
    key: str,
    value: Callable[[HeatSourceControl], Any],
    *,
    diagnostic: bool = False,
    measured: bool = True,
    precision: int | None = 1,
    read: bool = True,
) -> BoilerSensorSpec:
    return BoilerSensorSpec(
        key,
        value,
        SensorDeviceClass.TEMPERATURE,
        UnitOfTemperature.CELSIUS,
        SensorStateClass.MEASUREMENT if measured else None,
        precision,
        diagnostic,
        read,
    )


BOILER_SENSORS: tuple[BoilerSensorSpec, ...] = (
    # what Heizplan proposes (unknown while heating should be blocked), sends (observe: would
    # send) and the outdoor temperature the heating curve uses
    _temperature("flow_proposal", lambda c: c.proposal and c.proposal.flow, read=False),
    _temperature(
        "control_flow",
        lambda c: c.writer.command and c.writer.command.flow,
        precision=None,
        read=False,
    ),
    _temperature("outdoor_temperature", lambda c: c.outdoor, read=False),
    # within the last 24 hours (of the time observed)
    BoilerSensorSpec("burner_starts", lambda c: c.reader.stats().starts, diagnostic=True),
    BoilerSensorSpec(
        "burner_run_time",
        lambda c: c.reader.stats().average_minutes,
        SensorDeviceClass.DURATION,
        UnitOfTime.MINUTES,
        precision=1,
        diagnostic=True,
    ),
    _temperature("boiler_flow", lambda c: c.reader.values().flow),
    _temperature("boiler_return", lambda c: c.reader.values().return_),
    BoilerSensorSpec(
        "boiler_spread",
        _spread,
        SensorDeviceClass.TEMPERATURE_DELTA,
        UnitOfTemperature.KELVIN,
        precision=1,
    ),
    BoilerSensorSpec(
        "boiler_modulation", lambda c: c.reader.values().modulation, None, PERCENTAGE, precision=0
    ),
    BoilerSensorSpec(
        "boiler_pressure",
        lambda c: c.reader.values().pressure,
        SensorDeviceClass.PRESSURE,
        UnitOfPressure.BAR,
        precision=2,
    ),
    _temperature("boiler_flow_desired", lambda c: c.reader.values().flow_desired, diagnostic=True),
    _temperature("controller_flow", _foreign_flow, diagnostic=True),
    BoilerSensorSpec(
        "boiler_state", lambda c: c.reader.values().state_number, state_class=None, diagnostic=True
    ),
    BoilerSensorSpec(
        "boiler_partload",
        lambda c: c.reader.device().get("partload_kw"),
        SensorDeviceClass.POWER,
        UnitOfPower.KILO_WATT,
        state_class=None,
        precision=1,
        diagnostic=True,
    ),
    BoilerSensorSpec(
        "boiler_block_time",
        lambda c: c.reader.device().get("block_time"),
        SensorDeviceClass.DURATION,
        UnitOfTime.MINUTES,
        state_class=None,
        diagnostic=True,
    ),
    _temperature(
        "boiler_flow_max",
        lambda c: c.reader.device().get("flowset_max"),
        diagnostic=True,
        measured=False,
        precision=0,
    ),
    BoilerSensorSpec(
        "boiler_burner_hours",
        lambda c: c.reader.device().get("burner_hours"),
        SensorDeviceClass.DURATION,
        UnitOfTime.HOURS,
        SensorStateClass.TOTAL_INCREASING,
        precision=0,
        diagnostic=True,
    ),
    BoilerSensorSpec(
        "boiler_starts_total",
        lambda c: c.reader.device().get("starts_total"),
        state_class=SensorStateClass.TOTAL_INCREASING,
        diagnostic=True,
    ),
)


class BoilerSensor(HeatSourceEntity, SensorEntity):
    """One value of the boiler or its control (see :data:`BOILER_SENSORS`)."""

    def __init__(
        self, entry: HeizplanConfigEntry, control: HeatSourceControl, spec: BoilerSensorSpec
    ) -> None:
        super().__init__(entry, control, spec.key)
        self._spec = spec
        self._attr_device_class = spec.device_class
        self._attr_native_unit_of_measurement = spec.unit
        self._attr_state_class = spec.state_class
        self._attr_suggested_display_precision = spec.precision
        if spec.diagnostic:
            self._attr_entity_category = EntityCategory.DIAGNOSTIC

    def _update_from_coordinator(self) -> None:
        # unavailable without connection (device values would otherwise stay forever);
        # unknown means "not read yet"
        self._attr_available = not self._spec.read or self.control.reader.connected()
        self._attr_native_value = self._spec.value(self.control)

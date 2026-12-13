"""Per-room entities (target, status, heat demand, plan switch) and the heat sensors."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.components.sensor import SensorDeviceClass, SensorStateClass
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import (
    ATTR_UNIT_OF_MEASUREMENT,
    SERVICE_TURN_OFF,
    SERVICE_TURN_ON,
    STATE_OFF,
    STATE_ON,
    STATE_UNAVAILABLE,
    STATE_UNKNOWN,
)
from homeassistant.core import HomeAssistant, State
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.heizplan.const import DOMAIN
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.engine import RoomStatus
from custom_components.heizplan.entity import entity_unique_id, room_of_unique_id
from custom_components.heizplan.runtime import ChangeKind

from .conftest import (
    BAD,
    DEFAULT_PLAN,
    WOHNZIMMER,
    ClimateCalls,
    SetupHeizplan,
    advance,
    set_climate,
)

PRESET_TEMPERATURES = {"sleep": 17.0, "eco": 18.0}


def register_thermostat(
    hass: HomeAssistant, config_entry: MockConfigEntry, object_id: str, name: str
) -> er.RegistryEntry:
    """A Better Thermostat climate entity on a device of its own."""
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=config_entry.entry_id,
        identifiers={("better_thermostat", object_id)},
        name=name,
    )
    return er.async_get(hass).async_get_or_create(
        "climate",
        "better_thermostat",
        f"uid_{object_id}",
        suggested_object_id=object_id,
        device_id=device.id,
        config_entry=config_entry,
    )


@dataclass
class Fixture:
    """Heizplan with thermostats for living room and bathroom; a plan for the living room."""

    hass: HomeAssistant
    entry: MockConfigEntry
    wohnzimmer: er.RegistryEntry
    bad: er.RegistryEntry

    @property
    def coordinator(self) -> HeizplanCoordinator:
        coordinator: HeizplanCoordinator = self.entry.runtime_data
        return coordinator

    def entity_id(self, platform: str, thermostat: er.RegistryEntry, key: str) -> str | None:
        unique_id = entity_unique_id(self.entry.entry_id, key, thermostat)
        return er.async_get(self.hass).async_get_entity_id(platform, DOMAIN, unique_id)

    def state(self, platform: str, key: str, thermostat: er.RegistryEntry | None = None) -> State:
        """State of a room entity (default: living room)."""
        entity_id = self.entity_id(platform, thermostat or self.wohnzimmer, key)
        assert entity_id is not None, key
        state = self.hass.states.get(entity_id)
        assert state is not None
        return state


async def fixture(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    rooms: dict[str, Any] | None = None,
    **living_room: Any,
) -> Fixture:
    bt = MockConfigEntry(domain="better_thermostat")
    bt.add_to_hass(hass)
    wohnzimmer = register_thermostat(hass, bt, "wohnzimmer", "Wohnzimmer BT")
    bad = register_thermostat(hass, bt, "bad", "Bad BT")
    attributes: dict[str, Any] = {
        "preset_mode": "sleep",
        "current_temperature": 19.0,
        "bt_preset_temperatures": PRESET_TEMPERATURES,
        **living_room,
    }
    set_climate(hass, WOHNZIMMER, **attributes)
    set_climate(hass, BAD, preset_mode="sleep", current_temperature=22.0)
    entry = await setup_heizplan(rooms)
    return Fixture(hass, entry, wohnzimmer, bad)


# ---------------------------------------------------------------------------
# entities follow the plans
# ---------------------------------------------------------------------------


async def test_entities_appear_and_disappear_with_plans(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    f = await fixture(hass, setup_heizplan)
    keys = {
        "sensor": ["target", "status", "room_heat_demand"],
        "switch": ["plan_enabled"],
    }
    for platform, platform_keys in keys.items():
        for key in platform_keys:
            assert f.entity_id(platform, f.wohnzimmer, key) is not None
            assert f.entity_id(platform, f.bad, key) is None  # no plan, no entity

    # they hang on the device of the thermostat
    registry = er.async_get(hass)
    entity = registry.async_get(f.entity_id("sensor", f.wohnzimmer, "target") or "")
    assert entity is not None
    assert entity.device_id == f.wohnzimmer.device_id
    assert entity.entity_id == "sensor.wohnzimmer_bt_heizplan_soll"

    await f.coordinator.async_set_plan(BAD, f.coordinator.data.rooms[WOHNZIMMER])
    await hass.async_block_till_done()
    assert f.state("sensor", "status", f.bad).state == str(RoomStatus.PLAN)
    assert f.state("switch", "plan_enabled", f.bad).state == STATE_ON

    removed = f.entity_id("sensor", f.bad, "status")
    await f.coordinator.async_delete_plan(BAD)
    await hass.async_block_till_done()
    assert f.entity_id("sensor", f.bad, "status") is None
    assert f.entity_id("switch", f.bad, "plan_enabled") is None
    assert removed is not None
    assert hass.states.get(removed) is None


async def test_renamed_thermostat_keeps_the_entities(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    f = await fixture(hass, setup_heizplan)
    entity_ids = {key: f.entity_id("sensor", f.wohnzimmer, key) for key in ("target", "status")}
    registry = er.async_get(hass)
    registry.async_update_entity(WOHNZIMMER, new_entity_id="climate.stube")
    hass.states.async_set("climate.stube", "heat", dict(hass.states.get(WOHNZIMMER).attributes))  # type: ignore[union-attr]
    await hass.async_block_till_done()
    assert {key: f.entity_id("sensor", f.wohnzimmer, key) for key in entity_ids} == entity_ids
    assert f.state("sensor", "status").state == str(RoomStatus.PLAN)
    assert f.state("sensor", "target").state == "17.0"


async def test_room_entity_writes_only_for_its_room(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    f = await fixture(hass, setup_heizplan)
    writes = f.state("sensor", "status").last_updated
    f.coordinator.notify(ChangeKind.DECISIONS, {BAD})
    await hass.async_block_till_done()
    assert f.state("sensor", "status").last_updated == writes


async def test_stale_room_entities_are_removed(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """A room that lost its plan while Heizplan was off loses its entities, but not on unload."""
    f = await fixture(hass, setup_heizplan)
    registry = er.async_get(hass)

    def stale() -> er.RegistryEntry:
        return registry.async_get_or_create(
            "sensor",
            DOMAIN,
            entity_unique_id(f.entry.entry_id, "status", f.bad),
            config_entry=f.entry,
            suggested_object_id="stale",
        )

    entity = stale()
    f.coordinator.notify(ChangeKind.ROOMS)
    await hass.async_block_till_done()
    assert registry.async_get(entity.entity_id) is None

    # a late notification while the entry unloads touches nothing
    entity = stale()
    f.entry.mock_state(hass, ConfigEntryState.UNLOAD_IN_PROGRESS)
    f.coordinator.notify(ChangeKind.ROOMS)
    await hass.async_block_till_done()
    assert registry.async_get(entity.entity_id) is not None
    f.entry.mock_state(hass, ConfigEntryState.LOADED)
    f.coordinator.notify(ChangeKind.ROOMS)
    await hass.async_block_till_done()
    assert registry.async_get(entity.entity_id) is None
    # house-wide entities are never taken for room entities
    assert registry.async_get_entity_id("switch", DOMAIN, f"{f.entry.entry_id}_active") is not None


def test_unique_ids_tell_house_and_room_entities_apart() -> None:
    registry_id = "0123456789abcdef0123456789abcdef"
    assert room_of_unique_id("entry", f"entry_{registry_id}_status") == registry_id
    assert room_of_unique_id("entry", "entry_thermostats_offline") is None
    assert room_of_unique_id("entry", "entry_active") is None
    assert room_of_unique_id("entry", f"entry_{registry_id}") is None


# ---------------------------------------------------------------------------
# target and status
# ---------------------------------------------------------------------------


async def test_target_follows_the_plan(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    f = await fixture(hass, setup_heizplan)
    # 05:00: the last slot of yesterday, a preset; the thermostat tells its temperature
    state = f.state("sensor", "target")
    assert state.state == "17.0"
    assert state.attributes["preset"] == "sleep"
    assert state.attributes["device_class"] == SensorDeviceClass.TEMPERATURE
    assert state.attributes["state_class"] == SensorStateClass.MEASUREMENT
    assert state.attributes[ATTR_UNIT_OF_MEASUREMENT] == "°C"

    # 06:00: a temperature
    await advance(hass, frozen, "2026-12-10T06:00:01+01:00")
    state = f.state("sensor", "target")
    assert state.state == "21.0"
    assert state.attributes["preset"] is None

    # a preset the thermostat does not tell: unknown, with the preset as attribute
    set_climate(hass, WOHNZIMMER, preset_mode="sleep", bt_preset_temperatures={"eco": 18.0})
    await advance(hass, frozen, "2026-12-10T22:00:01+01:00")
    state = f.state("sensor", "target")
    assert state.state == STATE_UNKNOWN
    assert state.attributes["preset"] == "sleep"


async def test_status_with_until_and_next(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    f = await fixture(hass, setup_heizplan)
    state = f.state("sensor", "status")
    assert state.state == "plan"
    assert state.attributes["device_class"] == SensorDeviceClass.ENUM
    assert state.attributes["options"] == [str(s) for s in RoomStatus]
    assert state.attributes["until"] is None
    assert state.attributes["next_at"] == "2026-12-10T06:00:00+01:00"
    assert state.attributes["next_target"] == 21.0

    # a boost: until, no next change
    await f.coordinator.async_boost(WOHNZIMMER, 30, 23.0)
    await hass.async_block_till_done()
    state = f.state("sensor", "status")
    assert state.state == "boost"
    assert state.attributes["until"] == "2026-12-10T04:30:00+00:00"
    assert state.attributes["next_at"] is None
    assert state.attributes["next_target"] is None

    # the boost ends: back to the plan
    await advance(hass, frozen, "2026-12-10T05:31:00+01:00")
    assert f.state("sensor", "status").state == "plan"


async def test_status_of_an_offline_room_and_a_bad_plan_room(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    f = await fixture(hass, setup_heizplan)
    hass.states.async_set(WOHNZIMMER, STATE_UNAVAILABLE)
    await hass.async_block_till_done()
    assert f.state("sensor", "status").state == "offline"
    # target and demand are not known while the thermostat is gone; status still tells
    assert f.state("sensor", "target").state == STATE_UNAVAILABLE
    assert f.state("sensor", "room_heat_demand").state == STATE_UNAVAILABLE
    set_climate(hass, WOHNZIMMER, preset_mode="sleep", current_temperature=19.0)
    await hass.async_block_till_done()
    assert f.state("sensor", "room_heat_demand").state != STATE_UNAVAILABLE


# ---------------------------------------------------------------------------
# plan switch
# ---------------------------------------------------------------------------


async def test_plan_switch_pauses_and_resumes_the_room(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    f = await fixture(hass, setup_heizplan)
    entity_id = f.entity_id("switch", f.wohnzimmer, "plan_enabled")
    assert entity_id == "switch.wohnzimmer_bt_heizplan_aktiv"
    assert f.state("switch", "plan_enabled").state == STATE_ON

    await hass.services.async_call(
        "switch", SERVICE_TURN_OFF, {"entity_id": entity_id}, blocking=True
    )
    await hass.async_block_till_done()
    assert not f.coordinator.data.rooms[WOHNZIMMER].enabled
    assert f.state("switch", "plan_enabled").state == STATE_OFF
    assert f.state("sensor", "status").state == "paused"

    await hass.services.async_call(
        "switch", SERVICE_TURN_ON, {"entity_id": entity_id}, blocking=True
    )
    await hass.async_block_till_done()
    assert f.coordinator.data.rooms[WOHNZIMMER].enabled
    assert f.state("switch", "plan_enabled").state == STATE_ON
    assert f.state("sensor", "status").state == "plan"


# ---------------------------------------------------------------------------
# heat demand
# ---------------------------------------------------------------------------


async def test_heat_demand_of_a_room(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    climate_calls.update_state = True  # the thermostat takes what Heizplan sets
    f = await fixture(hass, setup_heizplan)
    await advance(hass, frozen, "2026-12-10T06:00:01+01:00")  # target 21 °C
    state = f.state("sensor", "room_heat_demand")
    assert state.state == "2.0"
    assert state.attributes["heating"] is False  # the fake thermostat is idle
    assert "blocked_by" not in state.attributes
    assert state.attributes["state_class"] == SensorStateClass.MEASUREMENT
    assert state.attributes[ATTR_UNIT_OF_MEASUREMENT] == "K"
    assert state.attributes["device_class"] == SensorDeviceClass.TEMPERATURE_DELTA

    def update(**attributes: Any) -> None:
        set_climate(
            hass,
            WOHNZIMMER,
            preset_mode="none",
            temperature=21.0,
            bt_preset_temperatures=PRESET_TEMPERATURES,
            **{"current_temperature": 19.0, **attributes},
        )

    # the room warms up
    update(current_temperature=20.5)
    await hass.async_block_till_done()
    assert f.state("sensor", "room_heat_demand").state == "0.5"
    # warmer than planned: no negative demand
    update(current_temperature=22.0)
    await hass.async_block_till_done()
    assert f.state("sensor", "room_heat_demand").state == "0.0"
    # a window open, thermostat off: nothing to heat
    update(window_open=True)
    await hass.async_block_till_done()
    assert f.state("sensor", "room_heat_demand").state == "0.0"
    attributes = f.state("sensor", "room_heat_demand").attributes
    assert (attributes["heating"], attributes["blocked_by"]) == (False, "window")
    update()
    await hass.async_block_till_done()
    assert f.state("sensor", "room_heat_demand").state == "2.0"
    # heating now
    update(hvac_action="heating")
    await hass.async_block_till_done()
    assert f.state("sensor", "room_heat_demand").attributes["heating"] is True
    # any reason Better Thermostat reports blocks heating, e.g. an open door
    update(hvac_action="heating", heating_blocked_by="door")
    await hass.async_block_till_done()
    state = f.state("sensor", "room_heat_demand")
    assert state.state == "0.0"
    assert (state.attributes["heating"], state.attributes["blocked_by"]) == (False, "door")
    update()
    await hass.async_block_till_done()
    set_climate(hass, WOHNZIMMER, state="off", preset_mode="none", current_temperature=19.0)
    await hass.async_block_till_done()
    assert f.state("sensor", "room_heat_demand").state == "0.0"
    # offline
    update()
    hass.states.async_set(WOHNZIMMER, STATE_UNAVAILABLE)
    await hass.async_block_till_done()
    assert f.state("sensor", "room_heat_demand").state == STATE_UNAVAILABLE
    # the house-wide sensors count it as 0
    assert hass.states.get("sensor.heizplan_warmebedarf").state == "0.0"  # type: ignore[union-attr]


async def test_heat_demand_of_a_preset_without_temperature_uses_the_setpoint(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    f = await fixture(
        hass,
        setup_heizplan,
        bt_preset_temperatures=None,
        temperature=18.0,
        current_temperature=16.5,
    )
    assert f.state("sensor", "target").state == STATE_UNKNOWN
    assert f.state("sensor", "room_heat_demand").state == "1.5"


async def test_house_wide_heat_sensors(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    climate_calls.update_state = True
    f = await fixture(hass, setup_heizplan, {WOHNZIMMER: DEFAULT_PLAN, BAD: DEFAULT_PLAN})
    await advance(hass, frozen, "2026-12-10T06:00:01+01:00")

    def thermostat(entity_id: str, current: float, *, action: str, **attributes: Any) -> None:
        """The room at its target of 21 °C, with the given temperature and hvac action."""
        set_climate(
            hass,
            entity_id,
            preset_mode="none",
            temperature=21.0,
            current_temperature=current,
            hvac_action=action,
            **attributes,
        )

    thermostat(WOHNZIMMER, 19.0, action="idle")
    thermostat(BAD, 20.2, action="heating")
    await hass.async_block_till_done()

    demand = hass.states.get("sensor.heizplan_warmebedarf")
    assert demand is not None
    assert demand.state == "2.0"
    assert demand.attributes["rooms"] == {WOHNZIMMER: 2.0, BAD: 0.8}
    assert demand.attributes["state_class"] == SensorStateClass.MEASUREMENT
    assert demand.attributes[ATTR_UNIT_OF_MEASUREMENT] == "K"
    assert demand.attributes["device_class"] == SensorDeviceClass.TEMPERATURE_DELTA
    heating = hass.states.get("sensor.heizplan_raume_heizen")
    assert heating is not None
    assert heating.state == "1"
    assert heating.attributes["rooms"] == [BAD]
    assert heating.attributes["state_class"] == SensorStateClass.MEASUREMENT
    needed = hass.states.get("binary_sensor.heizplan_heizbedarf")
    assert needed is not None
    assert needed.state == STATE_ON
    assert needed.attributes["rooms"] == [BAD, WOHNZIMMER]  # in the order of the rooms (sorted)

    # warm everywhere: no demand, nobody heating
    for entity_id in (WOHNZIMMER, BAD):
        thermostat(entity_id, 21.0, action="idle")
    await hass.async_block_till_done()
    assert hass.states.get("sensor.heizplan_warmebedarf").state == "0.0"  # type: ignore[union-attr]
    assert hass.states.get("sensor.heizplan_raume_heizen").state == "0"  # type: ignore[union-attr]
    assert hass.states.get("binary_sensor.heizplan_heizbedarf").state == STATE_OFF  # type: ignore[union-attr]

    # a small difference alone is not a need (the thermostat's hysteresis decides) ...
    thermostat(BAD, 20.7, action="idle")
    await hass.async_block_till_done()
    assert hass.states.get("binary_sensor.heizplan_heizbedarf").state == STATE_OFF  # type: ignore[union-attr]
    # ... a heating thermostat is
    thermostat(BAD, 20.7, action="heating")
    await hass.async_block_till_done()
    assert hass.states.get("binary_sensor.heizplan_heizbedarf").state == STATE_ON  # type: ignore[union-attr]
    assert hass.states.get("sensor.heizplan_raume_heizen").state == "1"  # type: ignore[union-attr]
    assert f.state("sensor", "room_heat_demand", f.bad).attributes["heating"] is True


async def test_call_for_heat_alone_is_not_heating(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Beta test: BT reports call_for_heat (the outdoor temperature is below its cut-off)
    and hvac_action idle - the room has reached its target, it does not heat."""
    climate_calls.update_state = True
    # the living room has no plan but counts as well: keep it warm and idle
    f = await fixture(hass, setup_heizplan, {BAD: DEFAULT_PLAN}, current_temperature=23.0)
    await advance(hass, frozen, "2026-12-10T06:00:01+01:00")  # target 21 °C

    def thermostat(current: float, action: str) -> None:
        set_climate(
            hass,
            BAD,
            preset_mode="none",
            temperature=21.0,
            current_temperature=current,
            call_for_heat=True,
            hvac_action=action,
            heating_blocked_by=None,
        )

    def states() -> tuple[str, str]:
        rooms = hass.states.get("sensor.heizplan_raume_heizen")
        needed = hass.states.get("binary_sensor.heizplan_heizbedarf")
        assert rooms is not None
        assert needed is not None
        return rooms.state, needed.state

    thermostat(20.0, "heating")
    await hass.async_block_till_done()
    assert states() == ("1", STATE_ON)
    # target nearly reached, the thermostat stops: still needed within the hysteresis ...
    thermostat(20.7, "idle")
    await hass.async_block_till_done()
    assert states() == ("0", STATE_ON)
    # ... and off below it, although Better Thermostat still calls for heat
    thermostat(20.9, "idle")
    await hass.async_block_till_done()
    assert states() == ("0", STATE_OFF)
    room = f.state("sensor", "room_heat_demand", f.bad)
    assert room.attributes["heating"] is False
    assert "blocked_by" not in room.attributes


async def test_summer_mode_is_no_demand(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """call_for_heat false: Better Thermostat does not heat (outdoor temperature too high)."""
    climate_calls.update_state = True
    f = await fixture(hass, setup_heizplan, {BAD: DEFAULT_PLAN}, current_temperature=23.0)
    await advance(hass, frozen, "2026-12-10T06:00:01+01:00")  # target 21 °C
    set_climate(
        hass,
        BAD,
        preset_mode="none",
        temperature=21.0,
        current_temperature=18.0,
        call_for_heat=False,
        hvac_action="idle",
    )
    await hass.async_block_till_done()
    assert hass.states.get("sensor.heizplan_warmebedarf").state == "0.0"  # type: ignore[union-attr]
    assert hass.states.get("sensor.heizplan_raume_heizen").state == "0"  # type: ignore[union-attr]
    assert hass.states.get("binary_sensor.heizplan_heizbedarf").state == STATE_OFF  # type: ignore[union-attr]
    room = f.state("sensor", "room_heat_demand", f.bad)
    assert (room.state, room.attributes["heating"]) == ("0.0", False)
    assert room.attributes["blocked_by"] == "no_call_for_heat"


async def test_heat_needed_has_a_hysteresis(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    climate_calls.update_state = True
    await fixture(hass, setup_heizplan, {BAD: DEFAULT_PLAN}, current_temperature=23.0)
    await advance(hass, frozen, "2026-12-10T06:00:01+01:00")

    def thermostat(current: float) -> None:
        set_climate(
            hass,
            BAD,
            preset_mode="none",
            temperature=21.0,
            current_temperature=current,
            hvac_action="idle",
        )

    # hysteresis: on from 0.5 K, still on at 0.3 K, off below 0.2 K
    def needed() -> str:
        return hass.states.get("binary_sensor.heizplan_heizbedarf").state  # type: ignore[union-attr]

    thermostat(21.0)
    await hass.async_block_till_done()
    assert needed() == STATE_OFF
    thermostat(20.5)
    await hass.async_block_till_done()
    assert needed() == STATE_ON
    thermostat(20.7)
    await hass.async_block_till_done()
    assert needed() == STATE_ON
    thermostat(20.9)
    await hass.async_block_till_done()
    assert needed() == STATE_OFF
    thermostat(20.7)  # not on again at 0.3 K
    await hass.async_block_till_done()
    assert needed() == STATE_OFF


async def test_sensors_without_rooms(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    await setup_heizplan({})
    assert hass.states.get("sensor.heizplan_warmebedarf").state == "0.0"  # type: ignore[union-attr]
    assert hass.states.get("sensor.heizplan_raume_heizen").state == "0"  # type: ignore[union-attr]
    assert hass.states.get("binary_sensor.heizplan_heizbedarf").state == STATE_OFF  # type: ignore[union-attr]


async def test_target_without_a_planned_target_is_the_setpoint(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Manual change, boost and paused room: the Soll sensor shows what the thermostat is set to."""
    f = await fixture(hass, setup_heizplan, temperature=20.0)
    assert f.state("sensor", "target").state == "17.0"  # planned: preset sleep
    set_climate(
        hass,
        WOHNZIMMER,
        preset_mode="none",
        temperature=23.0,
        current_temperature=19.0,
        bt_preset_temperatures=PRESET_TEMPERATURES,
    )
    await hass.async_block_till_done()
    assert f.state("sensor", "status").state == "manual"
    assert f.state("sensor", "target").state == "23.0"
    assert f.state("sensor", "room_heat_demand").state == "4.0"

    await f.coordinator.async_set_room_enabled(WOHNZIMMER, False)
    await hass.async_block_till_done()
    assert f.state("sensor", "status").state == "paused"
    assert f.state("sensor", "target").state == "23.0"


async def test_preset_temperature_from_the_number_entities_of_the_device(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Without ``bt_preset_temperatures`` the presets' number entities tell; the attribute wins."""
    f = await fixture(hass, setup_heizplan, bt_preset_temperatures=None)
    assert f.state("sensor", "target").state == STATE_UNKNOWN
    registry = er.async_get(hass)

    def number(object_id: str, value: str, name: str | None = None) -> None:
        registry.async_get_or_create(
            "number",
            "better_thermostat",
            object_id,
            suggested_object_id=object_id,
            device_id=f.wohnzimmer.device_id,
        )
        hass.states.async_set(f"number.{object_id}", value, {"friendly_name": name or object_id})

    number("wohnzimmer_bt_eco_preset", "18.0")  # another preset
    number("something_else_schlaf", "12.0")  # not a preset
    number("wohnzimmer_bt_sleep_preset", "unavailable")  # not usable
    await hass.async_block_till_done()
    await f.coordinator.async_evaluate([WOHNZIMMER])  # the numbers are read per decision
    await hass.async_block_till_done()
    assert f.state("sensor", "target").state == STATE_UNKNOWN

    number("wohnzimmer_bt_schlaf_voreinstellung", "16.5", "Voreinstellung Schlafen")
    await f.coordinator.async_evaluate([WOHNZIMMER])  # the numbers are read per decision
    await hass.async_block_till_done()
    state = f.state("sensor", "target")
    assert state.state == "16.5"
    assert state.attributes["preset"] == "sleep"

    # the attribute of Better Thermostat wins
    set_climate(hass, WOHNZIMMER, preset_mode="sleep", bt_preset_temperatures={"Sleep": 17.0})
    await hass.async_block_till_done()
    assert f.state("sensor", "target").state == "17.0"


async def test_preset_number_change_updates_the_room(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """A preset number entity of the device is followed: no climate change needed."""
    f = await fixture(hass, setup_heizplan, bt_preset_temperatures=None)
    er.async_get(hass).async_get_or_create(
        "number",
        "better_thermostat",
        "wz_eco_preset",
        suggested_object_id="wz_eco_preset",
        device_id=f.wohnzimmer.device_id,
    )
    hass.states.async_set("number.wz_eco_preset", "18.0")
    await hass.async_block_till_done()

    def presets() -> object:
        return f.coordinator.snapshot().as_dict(detail=False)["heat"][WOHNZIMMER][
            "preset_temperatures"
        ]

    assert presets() == {"eco": 18.0}
    hass.states.async_set("number.wz_eco_preset", "16.5")
    await hass.async_block_till_done()
    assert presets() == {"eco": 16.5}

    # a number without a state yet counts for nothing
    er.async_get(hass).async_get_or_create(
        "number", "better_thermostat", "wz_boost_preset", device_id=f.wohnzimmer.device_id
    )
    await hass.async_block_till_done()
    assert presets() == {"eco": 16.5}

    # an offline thermostat keeps the temperatures its number entities tell
    hass.states.async_set(WOHNZIMMER, STATE_UNAVAILABLE)
    await hass.async_block_till_done()
    assert presets() == {"eco": 16.5}


async def test_better_thermostats_without_plan_count(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Beta test: a Better Thermostat without a plan heats - the house sensors count it
    with its own setpoint (Heizplan does not touch it, not even while away)."""
    f = await fixture(
        hass,
        setup_heizplan,
        {BAD: DEFAULT_PLAN},
        preset_mode="none",
        temperature=19.6,
        current_temperature=19.2,
        hvac_action="heating",
        heating_blocked_by=None,
    )
    set_climate(hass, BAD, preset_mode="sleep", current_temperature=22.0, hvac_action="idle")
    await hass.async_block_till_done()
    rooms = hass.states.get("sensor.heizplan_raume_heizen")
    demand = hass.states.get("sensor.heizplan_warmebedarf")
    needed = hass.states.get("binary_sensor.heizplan_heizbedarf")
    assert rooms is not None
    assert demand is not None
    assert needed is not None
    assert (rooms.state, rooms.attributes["rooms"]) == ("1", [WOHNZIMMER])
    assert demand.state == "0.4"
    assert demand.attributes["rooms"] == {WOHNZIMMER: 0.4}
    assert needed.state == STATE_ON
    # no per-room entities for a thermostat without a plan
    assert f.entity_id("sensor", f.wohnzimmer, "room_heat_demand") is None

    # away lowers only rooms with an active plan: the living room keeps its setpoint
    await f.coordinator.async_set_away(True)
    await hass.async_block_till_done()
    assert hass.states.get("sensor.heizplan_warmebedarf").state == "0.4"  # type: ignore[union-attr]
    assert all(call[0] != WOHNZIMMER for call in climate_calls.all())

    # it stops heating: nothing counts any more
    set_climate(
        hass,
        WOHNZIMMER,
        preset_mode="none",
        temperature=19.6,
        current_temperature=19.7,
        hvac_action="idle",
    )
    await hass.async_block_till_done()
    assert hass.states.get("sensor.heizplan_raume_heizen").state == "0"  # type: ignore[union-attr]
    assert hass.states.get("binary_sensor.heizplan_heizbedarf").state == STATE_OFF  # type: ignore[union-attr]


async def test_better_thermostat_added_later_counts(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """A Better Thermostat added after the start is followed without a reload."""
    f = await fixture(hass, setup_heizplan, {BAD: DEFAULT_PLAN}, current_temperature=23.0)
    bt = next(e for e in hass.config_entries.async_entries("better_thermostat"))
    register_thermostat(hass, bt, "kueche", "Küche BT")
    await hass.async_block_till_done()
    set_climate(
        hass,
        "climate.kueche",
        preset_mode="none",
        temperature=21.0,
        current_temperature=19.0,
        hvac_action="heating",
    )
    await hass.async_block_till_done()
    rooms = hass.states.get("sensor.heizplan_raume_heizen")
    assert rooms is not None
    assert "climate.kueche" in rooms.attributes["rooms"]
    assert "climate.kueche" in f.coordinator.heat_watch.demands()


async def test_disabled_better_thermostat_drops_out_at_once(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Disabling a Better Thermostat updates the house sensors right away."""
    f = await fixture(
        hass,
        setup_heizplan,
        {BAD: DEFAULT_PLAN},
        preset_mode="none",
        temperature=21.0,
        current_temperature=19.0,
        hvac_action="heating",
    )
    set_climate(hass, BAD, preset_mode="sleep", current_temperature=22.0, hvac_action="idle")
    await hass.async_block_till_done()
    assert hass.states.get("binary_sensor.heizplan_heizbedarf").state == STATE_ON  # type: ignore[union-attr]

    er.async_get(hass).async_update_entity(
        f.wohnzimmer.entity_id, disabled_by=er.RegistryEntryDisabler.USER
    )
    await hass.async_block_till_done()
    assert hass.states.get("sensor.heizplan_raume_heizen").state == "0"  # type: ignore[union-attr]
    assert hass.states.get("binary_sensor.heizplan_heizbedarf").state == STATE_OFF  # type: ignore[union-attr]
    assert WOHNZIMMER not in f.coordinator.heat_watch.demands()

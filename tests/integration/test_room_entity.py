"""``HeizplanRoomEntity`` and ``async_setup_room_entities`` with a minimal probe entity.

No concrete per-room entity exists yet (phase 3); the base is tested with a
sensor defined here, added to a real entity platform of the config entry.
"""

from __future__ import annotations

from collections.abc import Iterable
from typing import Any, cast

from homeassistant.components.sensor import SensorEntity
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from pytest_homeassistant_custom_component.common import MockConfigEntry, MockEntityPlatform

from custom_components.heizplan.const import DOMAIN
from custom_components.heizplan.coordinator import HeizplanConfigEntry
from custom_components.heizplan.engine import RoomStatus
from custom_components.heizplan.entity import (
    HeizplanRoomEntity,
    async_setup_room_entities,
    entity_unique_id,
    room_of_unique_id,
)
from custom_components.heizplan.runtime import ChangeKind

from .conftest import BAD, DEFAULT_PLAN, WOHNZIMMER, SetupHeizplan, set_climate


class StatusProbe(HeizplanRoomEntity, SensorEntity):
    """Shows the status of its room."""

    _attr_name = "Probe"

    def _update_from_coordinator(self) -> None:
        decision = self.room.decision
        self._attr_native_value = str(decision.status) if decision else None


def probes(entry: HeizplanConfigEntry, climate: er.RegistryEntry) -> list[StatusProbe]:
    return [StatusProbe(entry, climate, "probe")]


async def add_probes(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    """Set up the probe platform for ``entry`` like a platform's ``async_setup_entry`` does."""
    platform = MockEntityPlatform(hass, domain="sensor", platform_name=DOMAIN)
    platform.config_entry = entry

    def add(entities: Iterable[Entity], update_before_add: bool = False, **_: Any) -> None:
        hass.async_create_task(platform.async_add_entities(entities, update_before_add))

    async_setup_room_entities(entry, cast(AddConfigEntryEntitiesCallback, add), "sensor", probes)
    await hass.async_block_till_done()


def register_thermostat(
    hass: HomeAssistant, config_entry: MockConfigEntry, object_id: str, name: str
) -> er.RegistryEntry:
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


async def test_room_entity_follows_its_room(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
) -> None:
    bt_entry = MockConfigEntry(domain="better_thermostat")
    bt_entry.add_to_hass(hass)
    wohnzimmer = register_thermostat(hass, bt_entry, "wohnzimmer", "Wohnzimmer BT")
    bad = register_thermostat(hass, bt_entry, "bad", "Bad BT")
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    set_climate(hass, BAD, preset_mode="sleep")
    entry = await setup_heizplan({WOHNZIMMER: DEFAULT_PLAN})
    coordinator = entry.runtime_data
    await add_probes(hass, entry)

    registry = er.async_get(hass)
    unique_id = entity_unique_id(entry.entry_id, "probe", wohnzimmer)
    assert unique_id == f"{entry.entry_id}_{wohnzimmer.id}_probe"
    entity_id = registry.async_get_entity_id("sensor", DOMAIN, unique_id)
    assert entity_id is not None
    # attached to the device of the thermostat, not to a device of its own
    probe = registry.async_get(entity_id)
    assert probe is not None
    assert probe.device_id == wohnzimmer.device_id
    assert hass.states.get(entity_id).state == str(RoomStatus.PLAN)  # type: ignore[union-attr]
    # no plan, no entity
    assert (
        registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{bad.id}_probe") is None
    )

    # only changes of its own room write the entity
    writes = hass.states.get(entity_id).last_updated  # type: ignore[union-attr]
    coordinator.notify(ChangeKind.DECISIONS, {BAD})
    await hass.async_block_till_done()
    assert hass.states.get(entity_id).last_updated == writes  # type: ignore[union-attr]
    await coordinator.async_set_room_enabled(WOHNZIMMER, False)
    await hass.async_block_till_done()
    assert hass.states.get(entity_id).state == str(RoomStatus.PAUSED)  # type: ignore[union-attr]

    # a new plan adds the entity of that room, a deleted plan removes it
    await coordinator.async_set_plan(BAD, coordinator.data.rooms[WOHNZIMMER])
    await hass.async_block_till_done()
    bad_probe = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{bad.id}_probe")
    assert bad_probe is not None
    await coordinator.async_delete_plan(BAD)
    await hass.async_block_till_done()
    assert registry.async_get(bad_probe) is None
    assert hass.states.get(bad_probe) is None

    # the registry entry of a room that lost its plan while Heizplan was off is cleaned up
    stale = registry.async_get_or_create(
        "sensor",
        DOMAIN,
        f"{entry.entry_id}_{bad.id}_probe",
        config_entry=entry,
        suggested_object_id="stale",
    )
    coordinator.notify(ChangeKind.ROOMS)
    await hass.async_block_till_done()
    assert registry.async_get(stale.entity_id) is None
    # a late notification while the entry unloads touches nothing
    stale = registry.async_get_or_create(
        "sensor",
        DOMAIN,
        f"{entry.entry_id}_{bad.id}_probe",
        config_entry=entry,
        suggested_object_id="stale",
    )
    entry.mock_state(hass, ConfigEntryState.UNLOAD_IN_PROGRESS)
    coordinator.notify(ChangeKind.ROOMS)
    await hass.async_block_till_done()
    assert registry.async_get(stale.entity_id) is not None
    entry.mock_state(hass, ConfigEntryState.LOADED)
    coordinator.notify(ChangeKind.ROOMS)
    await hass.async_block_till_done()
    assert registry.async_get(stale.entity_id) is None
    # house-wide entities are never taken for room entities
    assert registry.async_get_entity_id("switch", DOMAIN, f"{entry.entry_id}_active") is not None


async def test_room_entity_follows_a_renamed_thermostat(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan
) -> None:
    bt_entry = MockConfigEntry(domain="better_thermostat")
    bt_entry.add_to_hass(hass)
    wohnzimmer = register_thermostat(hass, bt_entry, "wohnzimmer", "Wohnzimmer BT")
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan({WOHNZIMMER: DEFAULT_PLAN})
    await add_probes(hass, entry)
    registry = er.async_get(hass)
    unique_id = entity_unique_id(entry.entry_id, "probe", wohnzimmer)
    entity_id = registry.async_get_entity_id("sensor", DOMAIN, unique_id)
    assert entity_id is not None

    registry.async_update_entity(wohnzimmer.entity_id, new_entity_id="climate.stube")
    hass.states.async_set("climate.stube", "heat", dict(hass.states.get(WOHNZIMMER).attributes))  # type: ignore[union-attr]
    await hass.async_block_till_done()
    # same entity (the unique id holds the registry id), now reading the renamed room
    assert registry.async_get_entity_id("sensor", DOMAIN, unique_id) == entity_id
    assert hass.states.get(entity_id).state == str(RoomStatus.PLAN)  # type: ignore[union-attr]


def test_unique_ids_tell_house_and_room_entities_apart() -> None:
    registry_id = "0123456789abcdef0123456789abcdef"
    assert room_of_unique_id("entry", f"entry_{registry_id}_status") == registry_id
    assert room_of_unique_id("entry", "entry_thermostats_offline") is None
    assert room_of_unique_id("entry", "entry_active") is None
    assert room_of_unique_id("entry", f"entry_{registry_id}") is None

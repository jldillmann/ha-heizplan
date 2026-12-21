"""Base entities of the Heizplan integration.

* :class:`HeizplanEntity` - house-wide entities on the Heizplan service device.
* :class:`HeizplanRoomEntity` - per-room entities on the device of the room's
  Better Thermostat (the device page of the thermostat shows them).
* :class:`HeatSourceEntity` - entities of the heat source ("Therme") on its own
  device, attached to the config subentry; added by
  :func:`async_setup_heat_source_entities` only when a heat source is set up.
* :func:`async_setup_room_entities` - platform helper: adds the room entities
  of every room with a plan, follows plans coming and going (``ChangeKind.ROOMS``)
  and removes the registry entries of rooms without a plan.

All entities are told about changes by the coordinator (``ChangeKind``);
room entities only about their own room. Unique ids are built by
:func:`entity_unique_id`.
"""

from __future__ import annotations

from collections.abc import Callable, Sequence
import string

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device import async_entity_id_to_device
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import DOMAIN
from .coordinator import HeizplanConfigEntry, HeizplanCoordinator
from .heat_source.control import HeatSourceControl
from .runtime import ChangeKind, RoomSnapshot

_HEX = frozenset(string.hexdigits.lower())
REGISTRY_ID_LENGTH = 32  # entity registry ids are uuid4 hex strings


def entity_unique_id(entry_id: str, key: str, climate: er.RegistryEntry | None = None) -> str:
    """Unique id of an entity: ``<entry>_<key>``, per room ``<entry>_<climate id>_<key>``.

    A room entity uses the registry id of its thermostat, which stays the same
    when the thermostat is renamed.
    """
    if climate is None:
        return f"{entry_id}_{key}"
    return f"{entry_id}_{climate.id}_{key}"


def room_of_unique_id(entry_id: str, unique_id: str) -> str | None:
    """Registry id of the thermostat a room entity belongs to (None: house-wide entity)."""
    rest = unique_id.removeprefix(f"{entry_id}_")
    registry_id, _, key = rest.partition("_")
    if key and len(registry_id) == REGISTRY_ID_LENGTH and _HEX.issuperset(registry_id):
        return registry_id
    return None


class _CoordinatorEntity(Entity):
    """An entity written whenever the coordinator reports a change it depends on."""

    # what the state depends on (see ChangeKind)
    _change_kinds: ChangeKind = ChangeKind.ALL
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        self.coordinator = coordinator

    def _concerns(self, entity_ids: frozenset[str] | None) -> bool:
        """Whether a change of these rooms (None: any or all) may change this entity."""
        return True

    def _update_from_coordinator(self) -> None:
        """Read the state from the coordinator once (override in entities with ``_attr_*``)."""

    async def async_added_to_hass(self) -> None:
        """Read the current state; write it again whenever the coordinator changes."""
        self._update_from_coordinator()
        self.async_on_remove(
            self.coordinator.async_add_room_listener(self._async_on_change, self._change_kinds)
        )

    @callback
    def _async_on_change(self, _kind: ChangeKind, entity_ids: frozenset[str] | None) -> None:
        if not self._concerns(entity_ids):
            return
        self._update_from_coordinator()
        self.async_write_ha_state()


class HeizplanEntity(_CoordinatorEntity):
    """Entity of the Heizplan service device."""

    def __init__(self, entry: HeizplanConfigEntry, key: str) -> None:
        super().__init__(entry.runtime_data)
        self._attr_translation_key = key
        self._attr_unique_id = entity_unique_id(entry.entry_id, key)
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="Heizplan",
            entry_type=DeviceEntryType.SERVICE,
        )


class HeatSourceEntity(_CoordinatorEntity):
    """Entity of the heat source device ("Therme", on the config subentry)."""

    _change_kinds = ChangeKind.HEAT_SOURCE

    def __init__(self, entry: HeizplanConfigEntry, control: HeatSourceControl, key: str) -> None:
        super().__init__(entry.runtime_data)
        self.control = control
        self._attr_translation_key = key
        self._attr_unique_id = f"{entry.entry_id}_{control.subentry_id}_{key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, f"{entry.entry_id}_{control.subentry_id}")},
            translation_key="heat_source",
        )


@callback
def async_setup_heat_source_entities(
    entry: HeizplanConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
    factory: Callable[[HeizplanConfigEntry, HeatSourceControl], Sequence[HeatSourceEntity]],
) -> None:
    """Add the entities of the heat source, if one is set up."""
    control = entry.runtime_data.heat_source
    if control is not None:
        async_add_entities(factory(entry, control), config_subentry_id=control.subentry_id)


class HeizplanRoomEntity(_CoordinatorEntity):
    """Entity of one room, on the device of the room's Better Thermostat.

    The room is identified by the thermostat's registry id, so the entity
    follows a rename of the thermostat. Read the state with :attr:`room`.
    """

    def __init__(self, entry: HeizplanConfigEntry, climate: er.RegistryEntry, key: str) -> None:
        super().__init__(entry.runtime_data)
        self._climate_registry_id = climate.id
        self._attr_translation_key = key
        self._attr_unique_id = entity_unique_id(entry.entry_id, key, climate)
        # Attach to the thermostat's device (a device_info with its identifiers
        # is deprecated: it would add our config entry to that device).
        self.device_entry = async_entity_id_to_device(self.coordinator.hass, climate.entity_id)

    @property
    def climate_entity_id(self) -> str:
        """Entity id of the room's thermostat (it may have been renamed)."""
        entry = er.async_get(self.coordinator.hass).async_get(self._climate_registry_id)
        return entry.entity_id if entry is not None else ""

    @property
    def room(self) -> RoomSnapshot:
        """The room as the coordinator sees it."""
        return self.coordinator.room_snapshot(self.climate_entity_id)

    def _concerns(self, entity_ids: frozenset[str] | None) -> bool:
        return entity_ids is None or self.climate_entity_id in entity_ids


@callback
def async_setup_room_entities(
    entry: HeizplanConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
    domain: str,
    factory: Callable[[HeizplanConfigEntry, er.RegistryEntry], Sequence[HeizplanRoomEntity]],
) -> None:
    """Add the room entities of ``domain`` for every room with a plan, keep them in step.

    ``factory(entry, climate)`` builds the entities of one room. Rooms that
    get a plan later are added; the registry entries of rooms that lost their
    plan (or whose thermostat is gone) are removed. Call from ``async_setup_entry``
    of a platform.
    """
    coordinator = entry.runtime_data
    registry = er.async_get(coordinator.hass)
    added: set[str] = set()  # registry ids of the thermostats whose entities were added

    def wanted() -> dict[str, er.RegistryEntry]:
        rooms = set(coordinator.data.rooms)
        found: dict[str, er.RegistryEntry] = {}
        for entity_id in rooms - coordinator.registry.orphaned:
            climate = registry.async_get(entity_id)
            if climate is not None:
                found[climate.id] = climate
        return found

    @callback
    def sync(_kind: ChangeKind | None = None) -> None:
        if entry.state not in (ConfigEntryState.SETUP_IN_PROGRESS, ConfigEntryState.LOADED):
            return  # unloading: a late notification must not add or remove anything
        rooms = wanted()
        # stale entries first, so a room that comes back is added fresh
        for registry_entry in er.async_entries_for_config_entry(registry, entry.entry_id):
            room = room_of_unique_id(entry.entry_id, registry_entry.unique_id)
            if registry_entry.domain == domain and room is not None and room not in rooms:
                registry.async_remove(registry_entry.entity_id)
        entities = [
            entity
            for registry_id, climate in rooms.items()
            if registry_id not in added
            for entity in factory(entry, climate)
        ]
        added.intersection_update(rooms)
        added.update(rooms)
        if entities:
            async_add_entities(entities)

    sync()
    entry.async_on_unload(coordinator.async_add_listener(sync, ChangeKind.ROOMS))

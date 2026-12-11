"""Entity registry: renamed and removed thermostats.

* A renamed entity takes its plan, override, order entry, absence
  temperatures and settings along (``HeizplanCoordinator.rename_entity``).
* A removed thermostat keeps its plan but is marked *orphaned* and reported
  as a fixable repair issue (the fix deletes the plan). Adding it again
  clears the issue and evaluates the room.
* Once Home Assistant runs (and after an import) every plan is checked:
  a plan whose thermostat neither exists in the registry nor as a state is
  orphaned.
"""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING

from homeassistant.core import CALLBACK_TYPE, Event, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.start import async_at_started

from .const import DOMAIN, ISSUE_ORPHANED_ROOM
from .runtime import ChangeKind

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

_LOGGER = logging.getLogger(__name__)


def orphaned_issue_id(entity_id: str) -> str:
    """Issue id of the repair for a plan whose thermostat was removed."""
    return f"{ISSUE_ORPHANED_ROOM}_{entity_id}"


class RegistryWatch:
    """Follows the entity registry and owns the orphaned-room repairs."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        self.coordinator = coordinator
        self.hass: HomeAssistant = coordinator.hass
        self.orphaned: set[str] = set()
        self._unsubs: list[CALLBACK_TYPE] = []

    async def async_start(self) -> None:
        """Listen to the registry; check all plans once Home Assistant runs."""
        self._unsubs.append(
            self.hass.bus.async_listen(er.EVENT_ENTITY_REGISTRY_UPDATED, self._async_on_updated)
        )
        # a callback: runs before the coordinator's first evaluation
        self._unsubs.append(async_at_started(self.hass, self._async_on_started))

    @callback
    def async_stop(self) -> None:
        """Stop listening (the repair issues stay)."""
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()

    @callback
    def _async_on_started(self, _hass: HomeAssistant) -> None:
        self.check_orphans()

    @callback
    def _async_on_updated(self, event: Event[er.EventEntityRegistryUpdatedData]) -> None:
        data = event.data
        entity_id = data["entity_id"]
        if data["action"] == "update":
            old_entity_id = data.get("old_entity_id")
            if old_entity_id is not None and old_entity_id != entity_id:
                self._rename(old_entity_id, entity_id)
        elif data["action"] == "remove":
            if entity_id in self.coordinator.data.rooms:
                self._mark(entity_id)
        elif entity_id in self.orphaned:  # create: thermostat added again
            self.clear(entity_id)
            self.coordinator.async_request_evaluate([entity_id], "restored", ChangeKind.ROOMS)

    def _rename(self, old: str, new: str) -> None:
        """Follow a renamed entity: plan, override, order, absences and settings."""
        coordinator = self.coordinator
        data = coordinator.data
        if data.settings.rename_entity(old, new):
            coordinator.history.add(new, "renamed_in_settings", old_entity_id=old)
            _LOGGER.info("Heizplan: settings now use %s instead of %s", new, old)
            coordinator.save()
            # components watching entities of the settings follow the new id
            coordinator.notify(ChangeKind.SETTINGS)
        if new in data.rooms and data.references(old):
            _LOGGER.warning(
                "%s was renamed to %s, which already has a plan; the plan of %s is kept as is",
                old,
                new,
                old,
            )
        if not data.rename_room(old, new):
            return
        self.clear(old)
        coordinator.history.add(new, "renamed", old_entity_id=old)
        _LOGGER.info("Heizplan: moved the plan of %s to %s", old, new)
        coordinator.room_renamed(old, new)

    def check_orphans(self) -> None:
        """Mark plans whose thermostat neither exists in the registry nor as a state."""
        registry = er.async_get(self.hass)
        rooms = self.coordinator.data.rooms
        for entity_id in self.orphaned.difference(rooms):
            self.clear(entity_id)  # plan gone (import)
        for entity_id in list(rooms):
            missing = (
                registry.async_get(entity_id) is None and self.hass.states.get(entity_id) is None
            )
            if missing and entity_id not in self.orphaned:
                self._mark(entity_id)
            elif not missing:
                self.clear(entity_id)

    def _mark(self, entity_id: str) -> None:
        self.orphaned.add(entity_id)
        ir.async_create_issue(
            self.hass,
            DOMAIN,
            orphaned_issue_id(entity_id),
            is_fixable=True,
            severity=ir.IssueSeverity.WARNING,
            translation_key=ISSUE_ORPHANED_ROOM,
            translation_placeholders={"entity_id": entity_id},
            data={"entity_id": entity_id},
        )
        self.coordinator.history.add(entity_id, "orphaned")
        self.coordinator.room_orphaned(entity_id)

    def clear(self, entity_id: str) -> None:
        """The thermostat (or its plan) is back or gone: remove the repair issue."""
        self.orphaned.discard(entity_id)
        ir.async_delete_issue(self.hass, DOMAIN, orphaned_issue_id(entity_id))

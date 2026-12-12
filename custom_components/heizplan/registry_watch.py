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

from homeassistant.core import Event, callback
from homeassistant.helpers import entity_registry as er

from .const import ISSUE_ORPHANED_ROOM
from .issues import set_issue
from .runtime import ChangeKind, ComponentBase

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

_LOGGER = logging.getLogger(__name__)


def orphaned_issue_id(entity_id: str) -> str:
    """Issue id of the repair for a plan whose thermostat was removed."""
    return f"{ISSUE_ORPHANED_ROOM}_{entity_id}"


class RegistryWatch(ComponentBase):
    """Follows the entity registry and owns the orphaned-room repairs (they stay on stop)."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self.orphaned: set[str] = set()

    def on_start(self) -> None:
        """Listen to the registry."""
        self.track(
            self.hass.bus.async_listen(er.EVENT_ENTITY_REGISTRY_UPDATED, self._async_on_updated)
        )

    def on_started(self) -> None:
        """Check all plans (before the coordinator's first evaluation)."""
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
        set_issue(
            self.hass,
            orphaned_issue_id(entity_id),
            True,
            translation_key=ISSUE_ORPHANED_ROOM,
            placeholders={"entity_id": entity_id},
            fixable=True,
            data={"entity_id": entity_id},
        )
        self.coordinator.history.add(entity_id, "orphaned")
        self.coordinator.room_orphaned(entity_id)

    def clear(self, entity_id: str) -> None:
        """The thermostat (or its plan) is back or gone: remove the repair issue."""
        self.orphaned.discard(entity_id)
        set_issue(self.hass, orphaned_issue_id(entity_id), False)

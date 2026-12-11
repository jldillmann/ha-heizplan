"""Base entity of the Heizplan integration."""

from __future__ import annotations

from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity import Entity

from .const import DOMAIN
from .coordinator import HeizplanConfigEntry, HeizplanCoordinator
from .runtime import ChangeKind


class HeizplanEntity(Entity):
    """Entity of the Heizplan service device, updated by the coordinator."""

    # what the state depends on (see ChangeKind)
    _change_kinds: ChangeKind = ChangeKind.ALL
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, entry: HeizplanConfigEntry, key: str) -> None:
        self.coordinator: HeizplanCoordinator = entry.runtime_data
        self._attr_translation_key = key
        self._attr_unique_id = f"{entry.entry_id}_{key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="Heizplan",
            entry_type=DeviceEntryType.SERVICE,
        )

        self._update_from_coordinator()

    def _update_from_coordinator(self) -> None:
        """Read the state from the coordinator once (override in entities with ``_attr_*``)."""

    async def async_added_to_hass(self) -> None:
        """Read the current state; write it again whenever the coordinator changes."""
        self._update_from_coordinator()
        self.async_on_remove(
            self.coordinator.async_add_listener(self._async_on_change, self._change_kinds)
        )

    @callback
    def _async_on_change(self, _kind: ChangeKind) -> None:
        self._update_from_coordinator()
        self.async_write_ha_state()

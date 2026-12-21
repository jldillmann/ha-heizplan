"""Select entities of the Heizplan integration: mode of the heat source."""

from __future__ import annotations

from homeassistant.components.select import SelectEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import HeizplanConfigEntry
from .entity import HeatSourceEntity, async_setup_heat_source_entities
from .heat_source.control import HeatSourceControl
from .heat_source.logic import HeatSourceMode

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: HeizplanConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the select entities."""
    async_setup_heat_source_entities(
        entry,
        async_add_entities,
        lambda entry, control: [HeatSourceModeSelect(entry, control, "heat_source_mode")],
    )


class HeatSourceModeSelect(HeatSourceEntity, SelectEntity):
    """What Heizplan does with the boiler: off or observe."""

    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, entry: HeizplanConfigEntry, control: HeatSourceControl, key: str) -> None:
        super().__init__(entry, control, key)
        self._attr_options = [str(mode) for mode in HeatSourceMode]

    def _update_from_coordinator(self) -> None:
        self._attr_current_option = str(self.control.mode)

    async def async_select_option(self, option: str) -> None:
        await self.control.async_set_mode(HeatSourceMode(option))

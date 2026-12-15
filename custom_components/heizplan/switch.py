"""Switches of the Heizplan integration: master switch and away."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import HeizplanConfigEntry
from .entity import HeizplanEntity, HeizplanRoomEntity, async_setup_room_entities
from .runtime import ChangeKind

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: HeizplanConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the switches."""
    async_add_entities([ActiveSwitch(entry, "active"), AwaySwitch(entry, "away")])
    async_setup_room_entities(entry, async_add_entities, "switch", _room_switches)


def _room_switches(
    entry: HeizplanConfigEntry, climate: er.RegistryEntry
) -> list[HeizplanRoomEntity]:
    return [PlanSwitch(entry, climate, "plan_enabled")]


class ActiveSwitch(HeizplanEntity, SwitchEntity):
    """Master switch: off = Heizplan leaves all thermostats alone."""

    _change_kinds = ChangeKind.STATE

    @property
    def is_on(self) -> bool:
        return self.coordinator.data.active

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_active(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_active(False)


class AwaySwitch(HeizplanEntity, SwitchEntity):
    """Nobody at home: set manually, by presence detection or by preheating."""

    _change_kinds = ChangeKind.STATE
    _unrecorded_attributes = frozenset({"since"})

    @property
    def is_on(self) -> bool:
        return self.coordinator.data.away

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Who changed the switch last (manual, presence, preheat) and when."""
        data = self.coordinator.data
        return {
            "source": str(data.away_source) if data.away_source else None,
            "since": data.away_since.isoformat() if data.away_since else None,
        }

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_away(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_away(False)


class PlanSwitch(HeizplanRoomEntity, SwitchEntity):
    """Plan of one room: on = Heizplan sets the thermostat, off = it leaves it alone."""

    _attr_entity_category = EntityCategory.CONFIG  # keeps it off generated area dashboards
    _change_kinds = ChangeKind.DECISIONS

    @property
    def is_on(self) -> bool:
        return self.room.enabled

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_room_enabled(self.climate_entity_id, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_room_enabled(self.climate_entity_id, False)

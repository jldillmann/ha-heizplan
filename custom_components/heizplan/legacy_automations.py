"""The automations of the YAML package, found by their ids."""

from __future__ import annotations

from homeassistant.const import STATE_ON
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er

from .const import LEGACY_AUTOMATION_IDS


@callback
def active_legacy_automations(
    hass: HomeAssistant, ids: tuple[str, ...] = LEGACY_AUTOMATION_IDS
) -> list[str]:
    """Entity ids of the package's automations (``ids``) that are on.

    Entity ids derive from the alias and are not stable, so the automations
    are found through their ids (the unique id in the entity registry). The
    user's own automations are never listed.
    """
    registry = er.async_get(hass)
    found: list[str] = []
    for unique_id in ids:
        entity_id = registry.async_get_entity_id("automation", "automation", unique_id)
        state = hass.states.get(entity_id) if entity_id else None
        if entity_id and state is not None and state.state == STATE_ON:
            found.append(entity_id)
    return sorted(found)

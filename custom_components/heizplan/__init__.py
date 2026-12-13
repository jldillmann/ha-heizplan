"""Heizplan: weekly heating schedule for Better Thermostat."""

from __future__ import annotations

import logging

from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryError, UnsupportedStorageVersionError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.typing import ConfigType

from .const import DOMAIN, REMOVED_ISSUE_IMPORT_WARNINGS
from .coordinator import HeizplanConfigEntry, HeizplanCoordinator
from .entity import entity_unique_id
from .frontend import (
    STABLE_URL,
    async_register_resource,
    async_register_static_path,
    async_remove_resource,
)
from .issues import set_issue
from .services import async_setup_services
from .store import HeizplanStore
from .websocket import async_setup_websocket

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

PLATFORMS: list[Platform] = [Platform.BINARY_SENSOR, Platform.SENSOR, Platform.SWITCH]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register actions, websocket commands and the card (even while no entry is loaded)."""
    async_setup_services(hass)
    async_setup_websocket(hass)
    await async_register_static_path(hass)
    return True


async def async_remove_entry(hass: HomeAssistant, entry: HeizplanConfigEntry) -> None:
    """Delete our repair issues and the card's dashboard resource.

    The storage is left alone on purpose: ``.storage/heizplan`` survives
    removing the integration, so adding it again restores all plans,
    absences and settings.
    """
    for issue_id in [i for d, i in ir.async_get(hass).issues if d == DOMAIN]:
        set_issue(hass, issue_id, False)
    await async_remove_resource(hass)


async def async_migrate_entry(hass: HomeAssistant, entry: HeizplanConfigEntry) -> bool:
    """1.1 -> 1.2: drop the removed ``mode`` option.

    An entry that observed (the default) must not start controlling on update:
    it starts with the master switch off and says so in the log.
    """
    if entry.minor_version < 2:
        observing = entry.options.get("mode", "observe") == "observe"
        hass.config_entries.async_update_entry(entry, options={}, minor_version=2)
        if observing:
            await _async_switch_off(hass)
    return True


async def _async_switch_off(hass: HomeAssistant) -> None:
    """Store the master switch as off (the integration was only observing)."""
    store = HeizplanStore(hass)
    try:
        data = await store.async_load_data()
    except UnsupportedStorageVersionError, AttributeError, KeyError, TypeError, ValueError:
        return  # reported by the setup
    data.active = False
    await store.async_save(data.to_dict())
    _LOGGER.warning(
        "Heizplan no longer has an observe mode and always controls the thermostats. "
        "The master switch was set to off for this update; switch it on once the YAML "
        "package is removed (see the README)"
    )


def _remove_stale_entities(hass: HomeAssistant, entry: HeizplanConfigEntry) -> None:
    """Remove what earlier versions registered: the mode sensor, the import issue."""
    registry = er.async_get(hass)
    unique_id = entity_unique_id(entry.entry_id, "mode")
    if entity_id := registry.async_get_entity_id("sensor", DOMAIN, unique_id):
        registry.async_remove(entity_id)
    set_issue(hass, REMOVED_ISSUE_IMPORT_WARNINGS, False)


async def async_setup_entry(hass: HomeAssistant, entry: HeizplanConfigEntry) -> bool:
    """Set up Heizplan from a config entry."""
    _remove_stale_entities(hass, entry)
    store = HeizplanStore(hass)
    try:
        data = await store.async_load_data()
    except UnsupportedStorageVersionError as err:
        # Written by a newer Heizplan (newer major version): never downgrade,
        # leave the file untouched.
        raise ConfigEntryError(
            translation_domain=DOMAIN,
            translation_key="newer_storage",
        ) from err
    except (AttributeError, KeyError, TypeError, ValueError) as err:
        # Storage content does not match the schema (HeizplanData.from_dict).
        raise ConfigEntryError(
            translation_domain=DOMAIN,
            translation_key="invalid_storage",
            translation_placeholders={"error": str(err)},
        ) from err

    coordinator = HeizplanCoordinator(hass, entry, store, data)
    entry.runtime_data = coordinator
    _LOGGER.debug("Heizplan set up with %d room(s)", len(data.rooms))

    # Registered first: also stops what was started if the setup fails later.
    entry.async_on_unload(coordinator.async_stop)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await coordinator.async_start()
    try:
        await async_register_resource(hass)
    except Exception:
        _LOGGER.warning(
            "Heizplan: could not register the card as dashboard resource; "
            "add %s by hand if the card is missing",
            STABLE_URL,
            exc_info=True,
        )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: HeizplanConfigEntry) -> bool:
    """Unload a config entry and write pending data."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        # Stop before writing: no timer may act while the save awaits (the
        # on_unload callback then finds it stopped already).
        entry.runtime_data.async_stop()
        await entry.runtime_data.async_save()
    return unload_ok

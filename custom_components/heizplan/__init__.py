"""Heizplan: weekly heating schedule for Better Thermostat."""

from __future__ import annotations

import logging

from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryError, UnsupportedStorageVersionError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from .const import CONF_MODE, DEFAULT_MODE, DOMAIN, Mode
from .coordinator import HeizplanCoordinator
from .data import HeizplanConfigEntry, HeizplanRuntime
from .services import async_setup_services
from .store import HeizplanStore

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

# Platforms follow with the entities (sensor, switch).
PLATFORMS: list[Platform] = []


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the actions (they exist even while no entry is loaded)."""
    async_setup_services(hass)
    return True


# No async_remove_entry on purpose: ``.storage/heizplan`` survives removing the
# integration, so adding it again restores all plans, absences and settings.


async def async_setup_entry(hass: HomeAssistant, entry: HeizplanConfigEntry) -> bool:
    """Set up Heizplan from a config entry."""
    store = HeizplanStore(hass)
    try:
        data = await store.async_load_data()
    except (UnsupportedStorageVersionError, NotImplementedError) as err:
        # Written by a newer Heizplan: never downgrade, leave the file untouched.
        # HA's Store rejects a newer major version itself; the NotImplementedError
        # comes from HeizplanStore._async_migrate_func.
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

    coordinator = HeizplanCoordinator(
        hass, entry, store, data, Mode(entry.options.get(CONF_MODE, DEFAULT_MODE))
    )
    entry.runtime_data = HeizplanRuntime(coordinator=coordinator)
    _LOGGER.debug("Heizplan set up in mode %s with %d room(s)", coordinator.mode, len(data.rooms))

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(coordinator.async_stop)
    await coordinator.async_start()
    return True


async def async_unload_entry(hass: HomeAssistant, entry: HeizplanConfigEntry) -> bool:
    """Unload a config entry and write pending data."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        entry.runtime_data.coordinator.async_stop()
        await entry.runtime_data.store.async_flush()
    return unload_ok

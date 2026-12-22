"""Heizplan: weekly heating schedule for Better Thermostat."""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryError, UnsupportedStorageVersionError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.typing import ConfigType

from .const import (
    DOMAIN,
    ISSUE_HEAT_SOURCE_FOREIGN,
    ISSUE_HEAT_SOURCE_MQTT,
    ISSUE_HEAT_SOURCE_NO_ECHO,
)
from .coordinator import HeizplanConfigEntry, HeizplanCoordinator
from .frontend import (
    STABLE_URL,
    async_ensure_static_path,
    async_register_resource,
    async_remove_resource,
)
from .heat_source.control import SUBENTRY_TYPE, setup_key
from .heat_source.logic import PARAMS
from .issues import set_issue
from .services import async_setup_services
from .store import HeizplanStore
from .websocket import async_setup_websocket

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

PLATFORMS: list[Platform] = [
    Platform.BINARY_SENSOR,
    Platform.SELECT,
    Platform.SENSOR,
    Platform.SWITCH,
]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register actions, websocket commands and the card (even while no entry is loaded)."""
    async_setup_services(hass)
    async_setup_websocket(hass)
    await async_ensure_static_path(hass)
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


# Flow parameters whose defaults changed in 1.3.1 (both switched off): key -> old default.
_OLD_DEFAULTS = {"rise_lead": 30.0, "lower_below": 0.3, "curve_slope": 1.0}


async def async_migrate_entry(hass: HomeAssistant, entry: HeizplanConfigEntry) -> bool:
    """Minor 3: the heat source stores all flow parameters, so take over new defaults where
    the old ones were never changed."""
    if entry.version == 1 and entry.minor_version < 3:
        for subentry in list(entry.subentries.values()):
            if subentry.subentry_type != SUBENTRY_TYPE:
                continue
            data = dict(subentry.data)
            for key, old in _OLD_DEFAULTS.items():
                if data.get(key) == old:
                    data[key] = PARAMS[key].default
            hass.config_entries.async_update_subentry(entry, subentry, data=data)
        hass.config_entries.async_update_entry(entry, minor_version=3)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: HeizplanConfigEntry) -> bool:
    """Set up Heizplan from a config entry."""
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
    entry.async_on_unload(entry.add_update_listener(_async_entry_updated))
    if coordinator.heat_source is None:  # removed: its repair issues go too
        for issue in (ISSUE_HEAT_SOURCE_MQTT, ISSUE_HEAT_SOURCE_FOREIGN, ISSUE_HEAT_SOURCE_NO_ECHO):
            set_issue(hass, issue, False)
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


def _heat_source_setup(entry: HeizplanConfigEntry) -> list[tuple[str, dict[str, Any]]]:
    """How each heat source is reached (only that needs a reload; see ``setup_key``)."""
    return sorted(
        (subentry.subentry_id, setup_key(subentry.data))
        for subentry in entry.subentries.values()
        if subentry.subentry_type == SUBENTRY_TYPE
    )


async def _async_entry_updated(hass: HomeAssistant, entry: HeizplanConfigEntry) -> None:
    """Reload when a heat source was added, removed or set up differently."""
    coordinator = entry.runtime_data
    source = coordinator.heat_source
    loaded = [(source.subentry_id, setup_key(source.setup_data))] if source is not None else []
    if _heat_source_setup(entry) != loaded:
        hass.config_entries.async_schedule_reload(entry.entry_id)
    elif source is not None and (subentry := entry.subentries.get(source.subentry_id)):
        source.apply(subentry.data)


async def async_unload_entry(hass: HomeAssistant, entry: HeizplanConfigEntry) -> bool:
    """Unload a config entry and write pending data."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        # Stop before writing: no timer may act while the save awaits (the
        # on_unload callback then finds it stopped already).
        entry.runtime_data.async_stop()
        await entry.runtime_data.async_save()
    return unload_ok

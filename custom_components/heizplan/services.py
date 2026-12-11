"""Actions of the Heizplan integration (domain ``heizplan``).

Registered once in ``async_setup``; each call looks up the single loaded
config entry and fails with a translated error while there is none.

``import``, ``set_settings`` and ``delete_plan`` replace or delete data
that cannot be restored from the thermostats, so they need an administrator
(``async_register_admin_service``; responses work as with any action).
"""

from __future__ import annotations

from collections.abc import Mapping
from datetime import date
from typing import Any

from homeassistant.const import ATTR_ENTITY_ID
from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.service import async_register_admin_service
import probatio

from .const import CLIMATE_DOMAIN, DOMAIN, STORAGE_MINOR_VERSION, STORAGE_VERSION
from .coordinator import HeizplanCoordinator
from .legacy_backup import from_legacy_backup, parse_backup_log, to_legacy_backup
from .models import HeizplanData, RoomPlan, Slot
from .settings import MAX_TEMPERATURE, MIN_TEMPERATURE, SETTING_NAMES, InvalidSettingError, Settings
from .store import migrate

SERVICE_SET_PLAN = "set_plan"
SERVICE_DELETE_PLAN = "delete_plan"
SERVICE_SET_EXCEPTION = "set_exception"
SERVICE_SET_SETTINGS = "set_settings"
SERVICE_BOOST = "boost"
SERVICE_RESET_OVERRIDE = "reset_override"
SERVICE_EXPORT = "export"
SERVICE_IMPORT = "import"
SERVICE_SET_ORDER = "set_order"

ATTR_PLAN = "plan"
ATTR_DATE = "date"
ATTR_SLOTS = "slots"
ATTR_VALUES = "values"
ATTR_MINUTES = "minutes"
ATTR_TEMPERATURE = "temperature"
ATTR_DATA = "data"
ATTR_ALLOW_EMPTY = "allow_empty"
ATTR_TEXT = "text"
ATTR_FORMAT = "format"

FORMAT_NATIVE = "native"
FORMAT_LEGACY = "legacy"  # backup format of the YAML package
VERSION_KEY = "version"
MINOR_VERSION_KEY = "minor_version"

LEGACY_BACKUP_KEY = "heizplan_backup"
LEGACY_PLANS_KEY = "plans"
ROOMS_KEY = "rooms"

_CLIMATE = cv.entity_domain(CLIMATE_DOMAIN)

SET_PLAN_SCHEMA = probatio.Schema(
    {probatio.Required(ATTR_ENTITY_ID): _CLIMATE, probatio.Required(ATTR_PLAN): dict}
)
ENTITY_SCHEMA = probatio.Schema({probatio.Required(ATTR_ENTITY_ID): _CLIMATE})
SET_EXCEPTION_SCHEMA = probatio.Schema(
    {
        probatio.Required(ATTR_ENTITY_ID): _CLIMATE,
        probatio.Required(ATTR_DATE): cv.date,
        probatio.Optional(ATTR_SLOTS): probatio.Any(None, [dict]),
    }
)
SET_SETTINGS_SCHEMA = probatio.Schema({probatio.Required(ATTR_VALUES): dict})
BOOST_SCHEMA = probatio.Schema(
    {
        probatio.Required(ATTR_ENTITY_ID): _CLIMATE,
        probatio.Optional(ATTR_MINUTES): probatio.All(
            probatio.Coerce(int), probatio.Range(min=1, max=1440)
        ),
        probatio.Optional(ATTR_TEMPERATURE): probatio.All(
            probatio.Coerce(float), probatio.Range(min=MIN_TEMPERATURE, max=MAX_TEMPERATURE)
        ),
    }
)
RESET_SCHEMA = probatio.Schema({probatio.Optional(ATTR_ENTITY_ID): _CLIMATE})
EXPORT_SCHEMA = probatio.Schema(
    {
        probatio.Optional(ATTR_FORMAT, default=FORMAT_NATIVE): probatio.In(
            [FORMAT_NATIVE, FORMAT_LEGACY]
        )
    }
)
# empty list: alphabetical order
SET_ORDER_SCHEMA = probatio.Schema(
    {probatio.Required(ATTR_ENTITY_ID): probatio.All(cv.ensure_list, [_CLIMATE])}
)
IMPORT_SCHEMA = probatio.All(
    probatio.Schema(
        {
            probatio.Exclusive(ATTR_DATA, "source"): dict,
            probatio.Exclusive(ATTR_TEXT, "source"): cv.string,
            probatio.Optional(ATTR_ALLOW_EMPTY, default=False): cv.boolean,
        }
    ),
    cv.has_at_least_one_key(ATTR_DATA, ATTR_TEXT),
)


def _error(key: str, **placeholders: str) -> ServiceValidationError:
    return ServiceValidationError(
        translation_domain=DOMAIN,
        translation_key=key,
        translation_placeholders=placeholders or None,
    )


def _coordinator(hass: HomeAssistant) -> HeizplanCoordinator:
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        raise _error("not_loaded")
    coordinator: HeizplanCoordinator = entries[0].runtime_data
    return coordinator


def _require_plan(coordinator: HeizplanCoordinator, entity_id: str) -> None:
    if entity_id not in coordinator.data.rooms:
        raise _error("no_plan", entity_id=entity_id)


def parse_plan(raw: Mapping[str, Any]) -> RoomPlan:
    """Validate a plan object; raise ServiceValidationError when invalid."""
    try:
        return RoomPlan.from_dict(dict(raw))
    except (AttributeError, KeyError, TypeError, ValueError) as err:
        raise _error("invalid_plan", error=str(err)) from err


def parse_slots(raw: list[dict[str, Any]]) -> tuple[Slot, ...]:
    """Validate a list of slots; raise ServiceValidationError when invalid."""
    try:
        return tuple(Slot.from_dict(s) for s in raw)
    except (AttributeError, KeyError, TypeError, ValueError) as err:
        raise _error("invalid_slots", error=str(err)) from err


def merge_settings(current: Settings, values: Mapping[str, Any]) -> Settings:
    """Merge a partial settings dict into ``current``; raise when invalid."""
    converted: dict[str, Any] = {}
    for name, value in values.items():
        if name not in SETTING_NAMES:
            raise _error("unknown_setting", setting=str(name))
        try:
            converted[name] = Settings.coerce(name, value)
        except InvalidSettingError as err:
            raise _error("invalid_setting", setting=err.setting, error=err.message) from err
    return Settings.from_dict({**current.to_dict(), **converted})


async def _set_plan(call: ServiceCall) -> None:
    coordinator = _coordinator(call.hass)
    plan = parse_plan(call.data[ATTR_PLAN])
    await coordinator.async_set_plan(call.data[ATTR_ENTITY_ID], plan)


async def _delete_plan(call: ServiceCall) -> None:
    coordinator = _coordinator(call.hass)
    entity_id = call.data[ATTR_ENTITY_ID]
    _require_plan(coordinator, entity_id)
    await coordinator.async_delete_plan(entity_id)


async def _set_exception(call: ServiceCall) -> None:
    coordinator = _coordinator(call.hass)
    entity_id = call.data[ATTR_ENTITY_ID]
    _require_plan(coordinator, entity_id)
    raw = call.data.get(ATTR_SLOTS)
    slots = None if raw is None else parse_slots(raw)
    day: date = call.data[ATTR_DATE]
    await coordinator.async_set_exception(entity_id, day, slots)


async def _set_settings(call: ServiceCall) -> None:
    coordinator = _coordinator(call.hass)
    settings = merge_settings(coordinator.data.settings, call.data[ATTR_VALUES])
    await coordinator.async_set_settings(settings)


async def _boost(call: ServiceCall) -> ServiceResponse:
    coordinator = _coordinator(call.hass)
    entity_id = call.data[ATTR_ENTITY_ID]
    _require_plan(coordinator, entity_id)
    if not coordinator.writer.controls:
        # The package controls the thermostats; a stored boost would be left
        # behind as an override when switching to control mode.
        raise _error("boost_observe_mode")
    until = await coordinator.async_boost(
        entity_id, call.data.get(ATTR_MINUTES), call.data.get(ATTR_TEMPERATURE)
    )
    return {"until": until.isoformat()}


async def _reset_override(call: ServiceCall) -> ServiceResponse:
    coordinator = _coordinator(call.hass)
    entity_id = call.data.get(ATTR_ENTITY_ID)
    if entity_id is not None:
        _require_plan(coordinator, entity_id)
    rooms = await coordinator.async_reset_override(entity_id)
    entity_ids: list[Any] = list(rooms)
    return {"entity_ids": entity_ids}


def export_payload(data: HeizplanData) -> dict[str, Any]:
    """Export with its schema version; ``import`` migrates older versions."""
    return {
        "version": STORAGE_VERSION,
        "minor_version": STORAGE_MINOR_VERSION,
        "data": data.to_dict(),
    }


async def _export(call: ServiceCall) -> ServiceResponse:
    data = _coordinator(call.hass).data
    if call.data[ATTR_FORMAT] == FORMAT_LEGACY:
        return to_legacy_backup(data)
    return export_payload(data)


def _from_export(raw: Mapping[str, Any]) -> HeizplanData:
    """An export of this integration; without version it is treated as 1.1."""
    major, minor, content = 1, 1, raw
    if VERSION_KEY in raw:
        major, minor = int(raw[VERSION_KEY]), int(raw.get(MINOR_VERSION_KEY, 1))
        if major > STORAGE_VERSION:
            raise _error("import_newer_version", version=f"{major}.{minor}")
        inner = raw.get(ATTR_DATA)
        if not isinstance(inner, Mapping):
            raise _error("import_no_rooms")
        content = inner
    # A typo or an empty object must never wipe all plans.
    if ROOMS_KEY not in content:
        raise _error("import_no_rooms")
    return HeizplanData.from_dict(migrate(major, minor, dict(content)))


def _from_backup(raw: Mapping[str, Any], current: HeizplanData) -> tuple[HeizplanData, list[str]]:
    """A backup of the YAML package; it has neither switches nor overrides: keep ours."""
    if LEGACY_PLANS_KEY not in raw:
        raise _error("import_no_rooms")
    data, warnings = from_legacy_backup(raw)
    data.active, data.away = current.active, current.away
    data.overrides = {e: o for e, o in current.overrides.items() if e in data.rooms}
    return data, warnings


def _parse_import(call: ServiceCall, current: HeizplanData) -> tuple[HeizplanData, list[str]]:
    try:
        raw: Mapping[str, Any] = (
            call.data[ATTR_DATA]
            if ATTR_DATA in call.data
            else parse_backup_log(call.data[ATTR_TEXT])
        )
        if LEGACY_BACKUP_KEY in raw:
            return _from_backup(raw, current)
        return _from_export(raw), []
    except ServiceValidationError:
        raise
    except (AttributeError, KeyError, TypeError, ValueError) as err:
        raise _error("invalid_import", error=str(err)) from err


async def _import_data(call: ServiceCall) -> ServiceResponse:
    coordinator = _coordinator(call.hass)
    data, warnings = _parse_import(call, coordinator.data)
    if not data.rooms and not call.data[ATTR_ALLOW_EMPTY]:
        raise _error("import_empty")
    previous = export_payload(coordinator.data)
    await coordinator.async_import(data)
    reported: list[Any] = list(warnings)
    return {"rooms": len(data.rooms), "warnings": reported, "previous": previous}


async def _set_order(call: ServiceCall) -> None:
    _coordinator(call.hass).set_order(call.data[ATTR_ENTITY_ID])


@callback
def async_setup_services(hass: HomeAssistant) -> None:
    """Register the actions of the integration."""
    register = hass.services.async_register
    register(DOMAIN, SERVICE_SET_PLAN, _set_plan, schema=SET_PLAN_SCHEMA)
    async_register_admin_service(
        hass, DOMAIN, SERVICE_DELETE_PLAN, _delete_plan, schema=ENTITY_SCHEMA
    )
    register(DOMAIN, SERVICE_SET_EXCEPTION, _set_exception, schema=SET_EXCEPTION_SCHEMA)
    async_register_admin_service(
        hass, DOMAIN, SERVICE_SET_SETTINGS, _set_settings, schema=SET_SETTINGS_SCHEMA
    )
    register(
        DOMAIN,
        SERVICE_BOOST,
        _boost,
        schema=BOOST_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    register(
        DOMAIN,
        SERVICE_RESET_OVERRIDE,
        _reset_override,
        schema=RESET_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    register(
        DOMAIN,
        SERVICE_EXPORT,
        _export,
        schema=EXPORT_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    register(DOMAIN, SERVICE_SET_ORDER, _set_order, schema=SET_ORDER_SCHEMA)
    async_register_admin_service(
        hass,
        DOMAIN,
        SERVICE_IMPORT,
        _import_data,
        schema=IMPORT_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )

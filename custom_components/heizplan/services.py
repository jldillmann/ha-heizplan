"""Actions of the Heizplan integration (domain ``heizplan``).

Registered once in ``async_setup``; each call looks up the single loaded
config entry and fails with a translated error while there is none.

``import``, ``backup``, ``set_settings`` and ``delete_plan`` replace or delete data
that cannot be restored from the thermostats, so they need an administrator
(``async_register_admin_service``; responses work as with any action).
"""

from __future__ import annotations

from collections.abc import Mapping
from datetime import date, datetime
from typing import Any

from homeassistant.const import ATTR_ENTITY_ID
from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.service import async_register_admin_service
from homeassistant.util import dt as dt_util
from homeassistant.util.ulid import ulid_now
import probatio

from .const import CLIMATE_DOMAIN, DOMAIN
from .coordinator import HeizplanCoordinator, loaded_coordinator
from .engine import Target
from .heat_source.gas import ENERGY_MAX, ENERGY_MIN
from .heat_source.gas_meter import GasMeter
from .heat_source.logic import PARAMS, REFERENCE_KEY, RETIRED_PARAMS, Reference, params_error
from .models import DEFAULT_ABSENCE_TEMPERATURE, Absence, RoomPlan, Slot
from .preheat import check_preheat_settings
from .runtime import ClimateState, service_error
from .settings import MAX_TEMPERATURE, MIN_TEMPERATURE, SETTING_NAMES, InvalidSettingError, Settings
from .transfer import export_payload, parse_import

SERVICE_SET_PLAN = "set_plan"
SERVICE_DELETE_PLAN = "delete_plan"
SERVICE_SET_EXCEPTION = "set_exception"
SERVICE_SET_TODAY = "set_today"
SERVICE_SET_TOMORROW = "set_tomorrow"
SERVICE_SET_SETTINGS = "set_settings"
SERVICE_BOOST = "boost"
SERVICE_RESET_OVERRIDE = "reset_override"
SERVICE_EXPORT = "export"
SERVICE_IMPORT = "import"
SERVICE_BACKUP = "backup"
SERVICE_SET_ABSENCE = "set_absence"
SERVICE_END_ABSENCE = "end_absence"
SERVICE_SET_ORDER = "set_order"
SERVICE_SET_HEAT_SOURCE_PARAMS = "set_heat_source_params"
SERVICE_ADD_GAS_READING = "add_gas_reading"
SERVICE_REMOVE_GAS_READING = "remove_gas_reading"
SERVICE_SET_GAS_ENERGY = "set_gas_energy"

ATTR_PLAN = "plan"
ATTR_DATE = "date"
ATTR_SLOTS = "slots"
ATTR_VALUES = "values"
ATTR_MINUTES = "minutes"
ATTR_UNTIL_NEXT_CHANGE = "until_next_change"
ATTR_PRESET = "preset"
ATTR_TEMPERATURE = "temperature"
ATTR_DATA = "data"
ATTR_ALLOW_EMPTY = "allow_empty"
ATTR_INCLUDE_SETTINGS = "include_settings"
ATTR_ID = "id"
ATTR_NAME = "name"
ATTR_START = "start"
ATTR_END = "end"
ATTR_TEMPERATURES = "temperatures"
ATTR_VALUE = "value"
ATTR_AT = "at"
ATTR_COUNTER = "counter"
ATTR_ENERGY = "energy"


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
_TEMPERATURE = probatio.All(
    probatio.Coerce(float), probatio.Range(min=MIN_TEMPERATURE, max=MAX_TEMPERATURE)
)
SET_SETTINGS_SCHEMA = probatio.Schema({probatio.Required(ATTR_VALUES): dict})
# Wider than the settings boost_minutes/boost_temperature (SETTING_BOUNDS) on purpose: an
# automation may boost for one call outside what the card offers as default (1.x action
# contract, documented in the field descriptions).
BOOST_SCHEMA = probatio.Schema(
    {
        probatio.Required(ATTR_ENTITY_ID): _CLIMATE,
        probatio.Optional(ATTR_MINUTES): probatio.All(
            probatio.Coerce(int), probatio.Range(min=1, max=1440)
        ),
        probatio.Optional(ATTR_TEMPERATURE): _TEMPERATURE,
        probatio.Optional(ATTR_UNTIL_NEXT_CHANGE, default=False): cv.boolean,
    }
)
QUICK_SCHEMA = probatio.Schema(
    {
        probatio.Required(ATTR_ENTITY_ID): _CLIMATE,
        probatio.Optional(ATTR_TEMPERATURE): _TEMPERATURE,
        probatio.Optional(ATTR_PRESET): cv.string,
    }
)
SET_ABSENCE_SCHEMA = probatio.Schema(
    {
        probatio.Optional(ATTR_ID): cv.string,
        probatio.Optional(ATTR_NAME): cv.string,
        probatio.Required(ATTR_START): cv.datetime,
        probatio.Required(ATTR_END): cv.datetime,
        probatio.Optional(ATTR_TEMPERATURE): _TEMPERATURE,
        probatio.Optional(ATTR_TEMPERATURES): {_CLIMATE: _TEMPERATURE},
    }
)
END_ABSENCE_SCHEMA = probatio.Schema({probatio.Optional(ATTR_ID): cv.string})
RESET_SCHEMA = probatio.Schema({probatio.Optional(ATTR_ENTITY_ID): _CLIMATE})
# empty list: alphabetical order
SET_ORDER_SCHEMA = probatio.Schema(
    {probatio.Required(ATTR_ENTITY_ID): probatio.All(cv.ensure_list, [_CLIMATE])}
)
HEAT_SOURCE_PARAMS_SCHEMA = probatio.Schema(
    {
        probatio.Optional(key): probatio.All(
            probatio.Coerce(float), probatio.Range(min=low, max=high)
        )
        for key, (_default, low, high, _step, _unit) in PARAMS.items()
    }
).extend(
    {
        probatio.Optional(REFERENCE_KEY): probatio.In([str(r) for r in Reference]),
        # automations written for 1.3 go on working
        **{probatio.Optional(key): probatio.Coerce(float) for key in RETIRED_PARAMS},
    }
)
ADD_GAS_READING_SCHEMA = probatio.Schema(
    {
        probatio.Required(ATTR_VALUE): probatio.All(
            probatio.Coerce(float), probatio.Range(min=0, max=9_999_999)
        ),
        probatio.Optional(ATTR_AT): cv.datetime,
        probatio.Optional(ATTR_COUNTER): probatio.All(
            probatio.Coerce(float), probatio.Range(min=0)
        ),
    }
)
REMOVE_GAS_READING_SCHEMA = probatio.Schema({probatio.Required(ATTR_AT): cv.datetime})
SET_GAS_ENERGY_SCHEMA = probatio.Schema(
    {
        probatio.Required(ATTR_ENERGY): probatio.All(
            probatio.Coerce(float), probatio.Range(min=ENERGY_MIN, max=ENERGY_MAX)
        )
    }
)
IMPORT_SCHEMA = probatio.Schema(
    {
        probatio.Required(ATTR_DATA): dict,
        probatio.Optional(ATTR_ALLOW_EMPTY, default=False): cv.boolean,
        probatio.Optional(ATTR_INCLUDE_SETTINGS, default=True): cv.boolean,
    }
)


def _require_plan(coordinator: HeizplanCoordinator, entity_id: str) -> None:
    if entity_id not in coordinator.data.rooms:
        raise service_error("no_plan", entity_id=entity_id)


def parse_plan(raw: Mapping[str, Any]) -> RoomPlan:
    """Validate a plan object; raise ServiceValidationError when invalid."""
    try:
        return RoomPlan.from_dict(dict(raw))
    except (AttributeError, KeyError, TypeError, ValueError) as err:
        raise service_error("invalid_plan", error=str(err)) from err


def parse_slots(raw: list[dict[str, Any]]) -> tuple[Slot, ...]:
    """Validate a list of slots; raise ServiceValidationError when invalid."""
    try:
        return tuple(Slot.from_dict(s) for s in raw)
    except (AttributeError, KeyError, TypeError, ValueError) as err:
        raise service_error("invalid_slots", error=str(err)) from err


def merge_settings(current: Settings, values: Mapping[str, Any]) -> Settings:
    """Merge a partial settings dict into ``current``; raise when invalid."""
    converted: dict[str, Any] = {}
    for name, value in values.items():
        if name not in SETTING_NAMES:
            raise service_error("unknown_setting", setting=str(name))
        try:
            converted[name] = Settings.coerce(name, value)
        except InvalidSettingError as err:
            raise service_error("invalid_setting", setting=err.setting, error=err.message) from err
    return Settings.from_dict({**current.to_dict(), **converted})


async def _set_plan(call: ServiceCall) -> None:
    coordinator = loaded_coordinator(call.hass)
    plan = parse_plan(call.data[ATTR_PLAN])
    await coordinator.async_set_plan(call.data[ATTR_ENTITY_ID], plan)


async def _delete_plan(call: ServiceCall) -> None:
    coordinator = loaded_coordinator(call.hass)
    entity_id = call.data[ATTR_ENTITY_ID]
    _require_plan(coordinator, entity_id)
    await coordinator.async_delete_plan(entity_id)


async def _set_exception(call: ServiceCall) -> None:
    coordinator = loaded_coordinator(call.hass)
    entity_id = call.data[ATTR_ENTITY_ID]
    _require_plan(coordinator, entity_id)
    raw = call.data.get(ATTR_SLOTS)
    slots = None if raw is None else parse_slots(raw)
    day: date = call.data[ATTR_DATE]
    await coordinator.async_set_exception(entity_id, day, slots)


def _quick_target(call: ServiceCall, entity_id: str) -> Target:
    """Target of ``set_today``/``set_tomorrow``: a temperature or a preset of the thermostat."""
    temperature = call.data.get(ATTR_TEMPERATURE)
    preset: str | None = call.data.get(ATTR_PRESET)
    if (temperature is None) == (preset is None):
        raise service_error("temperature_or_preset")
    if temperature is not None:
        return Target(temperature=temperature)
    climate = ClimateState.from_state(call.hass.states.get(entity_id))
    assert preset is not None  # noqa: S101 - type narrowing, checked above
    if climate is not None and preset not in climate.preset_modes:
        raise service_error("unknown_preset", entity_id=entity_id, preset=preset)
    return Target(preset=preset)


async def _set_day(call: ServiceCall, *, tomorrow: bool) -> ServiceResponse:
    coordinator = loaded_coordinator(call.hass)
    entity_id = call.data[ATTR_ENTITY_ID]
    _require_plan(coordinator, entity_id)
    target = _quick_target(call, entity_id)
    day, effective = await coordinator.async_set_today(entity_id, target, tomorrow=tomorrow)
    return {"date": day.isoformat(), "effective": effective}


async def _set_today(call: ServiceCall) -> ServiceResponse:
    return await _set_day(call, tomorrow=False)


async def _set_tomorrow(call: ServiceCall) -> ServiceResponse:
    return await _set_day(call, tomorrow=True)


async def _set_settings(call: ServiceCall) -> None:
    coordinator = loaded_coordinator(call.hass)
    values = call.data[ATTR_VALUES]
    settings = merge_settings(coordinator.data.settings, values)
    check_preheat_settings(call.hass, values, settings)
    await coordinator.async_set_settings(settings)


def _local(value: datetime) -> datetime:
    """Absences use naive local times (minute precision)."""
    if value.tzinfo is not None:
        value = dt_util.as_local(value).replace(tzinfo=None)
    return value.replace(second=0, microsecond=0)


async def _set_absence(call: ServiceCall) -> ServiceResponse:
    coordinator = loaded_coordinator(call.hass)
    data = call.data
    absence_id = data.get(ATTR_ID) or ulid_now()
    current = next((a for a in coordinator.data.absences if a.id == absence_id), None)
    if ATTR_ID in data and current is None:
        raise service_error("absence_not_found", id=absence_id)
    start, end = _local(data[ATTR_START]), _local(data[ATTR_END])
    if end <= start:
        raise service_error("invalid_absence_period")
    if end <= _local(dt_util.now()):
        raise service_error("absence_in_past")
    absence = Absence(
        id=absence_id,
        name=data.get(ATTR_NAME, current.name if current else ""),
        start=start,
        end=end,
        temperature=data.get(
            ATTR_TEMPERATURE, current.temperature if current else DEFAULT_ABSENCE_TEMPERATURE
        ),
        temperatures=dict(data.get(ATTR_TEMPERATURES, current.temperatures if current else {})),
    )
    await coordinator.absences.async_set(absence)
    return {"id": absence_id}


async def _end_absence(call: ServiceCall) -> ServiceResponse:
    coordinator = loaded_coordinator(call.hass)
    absence_id = call.data.get(ATTR_ID)
    if absence_id is not None and all(a.id != absence_id for a in coordinator.data.absences):
        raise service_error("absence_not_found", id=absence_id)
    result = await coordinator.absences.async_end(absence_id)
    ended: list[Any] = list(result.ended)
    deleted: list[Any] = list(result.deleted)
    return {"ended": ended, "deleted": deleted}


async def _boost(call: ServiceCall) -> ServiceResponse:
    coordinator = loaded_coordinator(call.hass)
    entity_id = call.data[ATTR_ENTITY_ID]
    _require_plan(coordinator, entity_id)
    if call.data[ATTR_UNTIL_NEXT_CHANGE] and ATTR_MINUTES in call.data:
        raise service_error("boost_duration_conflict")
    until = await coordinator.async_boost(
        entity_id,
        call.data.get(ATTR_MINUTES),
        call.data.get(ATTR_TEMPERATURE),
        until_next_change=call.data[ATTR_UNTIL_NEXT_CHANGE],
    )
    return {"until": until.isoformat()}


def _gas_meter(call: ServiceCall) -> GasMeter:
    source = loaded_coordinator(call.hass).heat_source
    if source is None:
        raise service_error("no_heat_source")
    return source.gas


async def _add_gas_reading(call: ServiceCall) -> None:
    data = call.data
    await _gas_meter(call).async_add_reading(
        data[ATTR_VALUE], data.get(ATTR_AT), data.get(ATTR_COUNTER)
    )


async def _remove_gas_reading(call: ServiceCall) -> None:
    await _gas_meter(call).async_remove_reading(call.data[ATTR_AT])


async def _set_gas_energy(call: ServiceCall) -> None:
    await _gas_meter(call).async_set_energy(call.data[ATTR_ENERGY])


async def _reset_override(call: ServiceCall) -> ServiceResponse:
    coordinator = loaded_coordinator(call.hass)
    entity_id = call.data.get(ATTR_ENTITY_ID)
    if entity_id is not None:
        _require_plan(coordinator, entity_id)
    rooms = await coordinator.async_reset_override(entity_id)
    entity_ids: list[Any] = list(rooms)
    return {"entity_ids": entity_ids}


async def _export(call: ServiceCall) -> ServiceResponse:
    return export_payload(loaded_coordinator(call.hass).data)


async def _import_data(call: ServiceCall) -> ServiceResponse:
    coordinator = loaded_coordinator(call.hass)
    data, has_state = parse_import(call.data[ATTR_DATA])
    if not has_state:  # a backup line: the live state stays
        data.keep_state_of(coordinator.data)
    if not data.rooms and not call.data[ATTR_ALLOW_EMPTY]:
        raise service_error("import_empty")
    previous = export_payload(coordinator.data)
    if not call.data[ATTR_INCLUDE_SETTINGS]:
        # restore plans etc. but keep the current settings
        data.settings = coordinator.data.settings
    await coordinator.async_import(data)
    return {"rooms": len(data.rooms), "previous": previous}


async def _backup(call: ServiceCall) -> ServiceResponse:
    """Append a backup line to the configured backup file (File notify entity)."""
    rooms = await loaded_coordinator(call.hass).backup.async_backup()
    return {"rooms": rooms}


async def _set_order(call: ServiceCall) -> None:
    """Store the room order; unknown thermostats (no plan, no state) are dropped."""
    coordinator = loaded_coordinator(call.hass)
    known = [
        e
        for e in call.data[ATTR_ENTITY_ID]
        if e in coordinator.data.rooms or call.hass.states.get(e) is not None
    ]
    coordinator.set_order(known)


async def _set_heat_source_params(call: ServiceCall) -> None:
    source = loaded_coordinator(call.hass).heat_source
    if source is None:
        raise service_error("no_heat_source")
    values = {k: v for k, v in call.data.items() if k not in RETIRED_PARAMS}
    merged = {**source.params.as_dict(), **values}
    if params_error(merged):
        raise service_error("heat_source_flow_range")
    source.set_params(values)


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
        hass,
        DOMAIN,
        SERVICE_SET_HEAT_SOURCE_PARAMS,
        _set_heat_source_params,
        schema=HEAT_SOURCE_PARAMS_SCHEMA,
    )
    for name, handler in ((SERVICE_SET_TODAY, _set_today), (SERVICE_SET_TOMORROW, _set_tomorrow)):
        register(
            DOMAIN,
            name,
            handler,
            schema=QUICK_SCHEMA,
            supports_response=SupportsResponse.OPTIONAL,
        )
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
        schema=probatio.Schema({}),
        supports_response=SupportsResponse.ONLY,
    )
    for name, handler, schema in (
        (SERVICE_ADD_GAS_READING, _add_gas_reading, ADD_GAS_READING_SCHEMA),
        (SERVICE_REMOVE_GAS_READING, _remove_gas_reading, REMOVE_GAS_READING_SCHEMA),
        (SERVICE_SET_GAS_ENERGY, _set_gas_energy, SET_GAS_ENERGY_SCHEMA),
    ):
        async_register_admin_service(hass, DOMAIN, name, handler, schema=schema)
    register(DOMAIN, SERVICE_SET_ORDER, _set_order, schema=SET_ORDER_SCHEMA)
    async_register_admin_service(
        hass,
        DOMAIN,
        SERVICE_IMPORT,
        _import_data,
        schema=IMPORT_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    async_register_admin_service(
        hass,
        DOMAIN,
        SERVICE_BACKUP,
        _backup,
        schema=probatio.Schema({}),
        supports_response=SupportsResponse.OPTIONAL,
    )
    register(
        DOMAIN,
        SERVICE_SET_ABSENCE,
        _set_absence,
        schema=SET_ABSENCE_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    register(
        DOMAIN,
        SERVICE_END_ABSENCE,
        _end_absence,
        schema=END_ABSENCE_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )

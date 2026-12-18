"""Options flow: edit every setting under *Konfigurieren*.

An alternative to the settings dialog of the card. Nothing is copied into
``entry.options`` (they stay ``{}``): the form reads and writes
``HeizplanData.settings`` in the store, through the same path as the
``set_settings`` action (``merge_settings`` → ``check_preheat_settings`` →
``coordinator.async_set_settings``).
"""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any, Final, cast

from homeassistant.config_entries import ConfigEntryState, ConfigFlowResult, OptionsFlow
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import section
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.selector import (
    BooleanSelector,
    EntitySelector,
    EntitySelectorConfig,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
)
import probatio

from .coordinator import HeizplanConfigEntry
from .preheat import check_preheat_settings
from .services import merge_settings
from .settings import (
    NOTIFY_ACTION_PREFIX,
    SETTING_BOUNDS,
    WEEKDAYS,
    AwayMode,
    InvalidSettingError,
    OverrideMode,
    Settings,
)

STEP_INIT: Final = "init"

# Sections of the form, in the order and grouping of ``settings.Settings``; the first one is
# open, the others collapsed. Every setting is in exactly one section (checked by a test).
SECTIONS: Final[dict[str, tuple[str, ...]]] = {
    "presence": (
        "presence_auto",
        "persons",
        "away_delay_minutes",
        "away_mode",
        "away_temperature",
        "absence_ends_on_return",
    ),
    "manual": ("override_mode", "override_hours"),
    "preheat": ("preheat", "preheat_sensor", "preheat_direction_sensor", "preheat_km"),
    "notifications": ("notify_action", "notify_entities", "outage_notice", "outage_minutes"),
    "windows": (
        "window_notice",
        "window_minutes",
        "window_snooze_minutes",
        "outdoor_sensor",
        "window_outdoor_max",
    ),
    "holidays": ("holidays", "holiday_calendar", "holiday_weekday"),
    "boost": ("boost_minutes", "boost_temperature"),
    "backup": ("backup", "backup_target"),
}

# Keys of ``options.error`` in strings.json; anything else falls back to ``invalid_setting``.
ERROR_KEYS: Final = frozenset(
    {"invalid_setting", "invalid_preheat_sensor", "invalid_preheat_direction_sensor"}
)

_DEFAULTS: Final = Settings()
_WEEKDAY_KEY: Final = "weekday"  # translation key of the weekday selector

# Entity settings: empty is stored as "" (a list as []); the form suggests the current value
# so that a cleared field comes back empty instead of falling back to a default.
_STRING_ENTITIES: Final = (
    "preheat_sensor",
    "preheat_direction_sensor",
    "outdoor_sensor",
    "holiday_calendar",
    "backup_target",
    "notify_action",
)
_LIST_ENTITIES: Final = ("persons", "notify_entities")


def _entity(**kwargs: Any) -> EntitySelector:
    return EntitySelector(cast(EntitySelectorConfig, kwargs))


def _enum_select(key: str, enum: type[AwayMode] | type[OverrideMode]) -> SelectSelector:
    return SelectSelector(
        SelectSelectorConfig(
            options=[str(member) for member in enum],
            mode=SelectSelectorMode.DROPDOWN,
            translation_key=key,
        )
    )


def _number(name: str) -> NumberSelector:
    bounds = SETTING_BOUNDS[name]
    if bounds.unit:
        return NumberSelector(
            NumberSelectorConfig(
                min=bounds.min,
                max=bounds.max,
                step=bounds.step,
                mode=NumberSelectorMode.BOX,
                unit_of_measurement=bounds.unit,
            )
        )
    return NumberSelector(
        NumberSelectorConfig(
            min=bounds.min, max=bounds.max, step=bounds.step, mode=NumberSelectorMode.BOX
        )
    )


def notify_action_options(hass: HomeAssistant, current: str) -> list[SelectOptionDict]:
    """The registered ``notify.mobile_app_*`` actions plus the current value."""
    names = {
        f"notify.{name}"
        for name in hass.services.async_services_for_domain("notify")
        if f"notify.{name}".startswith(NOTIFY_ACTION_PREFIX)
    }
    if current:
        names.add(current)
    return [
        SelectOptionDict(value=name, label=name.removeprefix(NOTIFY_ACTION_PREFIX))
        for name in sorted(names)
    ]


_STATIC: Final[dict[str, Any]] = {
    "persons": _entity(domain="person", multiple=True),
    "notify_entities": _entity(domain="notify", multiple=True),
    # like the card: Proximity sensors first, other sensors that report a distance
    "preheat_sensor": _entity(
        filter=[
            {"domain": "sensor", "integration": "proximity"},
            {"domain": "sensor", "device_class": "distance"},
        ]
    ),
    "preheat_direction_sensor": _entity(domain="sensor"),
    # like the card: weather entities and temperature sensors
    "outdoor_sensor": _entity(
        filter=[{"domain": "weather"}, {"domain": "sensor", "device_class": "temperature"}]
    ),
    "holiday_calendar": _entity(domain="calendar"),
    "backup_target": _entity(domain="notify", integration="file"),
    "away_mode": _enum_select("away_mode", AwayMode),
    "override_mode": _enum_select("override_mode", OverrideMode),
    "holiday_weekday": SelectSelector(
        SelectSelectorConfig(
            options=[str(day) for day in range(WEEKDAYS)],
            mode=SelectSelectorMode.DROPDOWN,
            translation_key=_WEEKDAY_KEY,
        )
    ),
}


def _selector(hass: HomeAssistant, name: str, current: Any) -> Any:
    """The selector of one setting."""
    if name == "notify_action":
        return SelectSelector(
            SelectSelectorConfig(
                options=notify_action_options(hass, current),
                custom_value=True,
                mode=SelectSelectorMode.DROPDOWN,
            )
        )
    if name in _STATIC:
        return _STATIC[name]
    if isinstance(getattr(_DEFAULTS, name), bool):
        return BooleanSelector()
    return _number(name)


def _key(name: str, current: Any) -> Any:
    """Schema key: a default for values that always exist, a suggestion for empty-able ones."""
    if name in _STRING_ENTITIES or name in _LIST_ENTITIES:
        if current:
            return probatio.Optional(name, description={"suggested_value": current})
        return probatio.Optional(name)
    return probatio.Optional(name, default=current)


def build_schema(hass: HomeAssistant, values: Mapping[str, Any]) -> probatio.Schema:
    """The form for the flat ``values`` (the current settings, or what was just entered)."""
    schema: dict[Any, Any] = {}
    for index, (key, names) in enumerate(SECTIONS.items()):
        inner: dict[Any, Any] = {}
        for name in names:
            current = values[name]
            if name == "holiday_weekday":
                current = str(current)
            inner[_key(name, current)] = _selector(hass, name, current)
        schema[probatio.Required(key)] = section(probatio.Schema(inner), {"collapsed": index > 0})
    return probatio.Schema(schema)


def flatten(user_input: Mapping[str, Any]) -> dict[str, Any]:
    """Settings from the submitted sections; empty entity fields become ``""`` / ``[]``."""
    flat: dict[str, Any] = {}
    for key, names in SECTIONS.items():
        entered = user_input.get(key) or {}
        for name in names:
            value = entered.get(name)
            if name in _LIST_ENTITIES:
                flat[name] = list(value or [])
            elif name in _STRING_ENTITIES:
                flat[name] = value or ""
            elif value is not None:
                flat[name] = int(value) if name == "holiday_weekday" else value
    return flat


def _form_error(
    err: ServiceValidationError | InvalidSettingError,
) -> tuple[str, dict[str, str]]:
    """(error key, placeholders) of a rejected value."""
    if isinstance(err, InvalidSettingError):
        return "invalid_setting", {"setting": err.setting, "error": err.message}
    key = err.translation_key or ""
    if key not in ERROR_KEYS:
        return "invalid_value", {"error": str(err)}
    return key, {k: str(v) for k, v in (err.translation_placeholders or {}).items()}


class HeizplanOptionsFlow(OptionsFlow):
    """Edit the settings in the store (the single source of truth)."""

    def __init__(self) -> None:
        """Start without a shown form."""
        # Settings as the form first showed them: a submit only applies what the user
        # changed against these, so a newer change from the card is never overwritten
        # with the stale value the form still shows.
        self._base: dict[str, Any] | None = None

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Show the settings; apply them like ``heizplan.set_settings``."""
        entry: HeizplanConfigEntry = self.config_entry
        if entry.state is not ConfigEntryState.LOADED:
            return self.async_abort(reason="not_loaded")
        coordinator = entry.runtime_data
        current = coordinator.data.settings
        current_dict = current.to_dict()
        errors: dict[str, str] = {}
        placeholders: dict[str, str] = {"setting": "", "error": "", "entity_id": ""}
        shown = current_dict
        if self._base is None:
            self._base = current_dict

        if user_input is not None:
            entered = flatten(user_input)
            shown = {**current_dict, **entered}
            # only what the user changed in the form, like the card: an unchanged distance
            # sensor must not trigger the sensor check, a changed one detects its direction
            # sensor; values changed elsewhere meanwhile stay as they are now
            base = self._base
            values = {name: value for name, value in entered.items() if value != base[name]}
            try:
                if values:
                    settings = merge_settings(current, values)
                    check_preheat_settings(self.hass, values, settings)
                    await coordinator.async_set_settings(settings)
            except (ServiceValidationError, InvalidSettingError) as err:
                # On "base": a field error inside a collapsed section may not be visible;
                # the placeholders name the setting.
                key, extra = _form_error(err)
                errors["base"] = key
                placeholders.update(extra)
            else:
                return self.async_create_entry(data={})

        return self.async_show_form(
            step_id=STEP_INIT,
            data_schema=build_schema(self.hass, shown),
            errors=errors,
            description_placeholders=placeholders,
        )


__all__ = ["SECTIONS", "HeizplanOptionsFlow", "build_schema", "flatten"]

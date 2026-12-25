"""Config flow of the Heizplan integration."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    ConfigSubentryFlow,
    OptionsFlow,
    SubentryFlowResult,
)
from homeassistant.core import callback
from homeassistant.helpers import selector
import probatio

from .const import DOMAIN
from .heat_source.adapter import ADAPTERS
from .heat_source.control import ORIGINALS_KEY, SUBENTRY_TYPE, setup_key
from .heat_source.logic import (
    PARAMS,
    REFERENCE_KEY,
    FlowParams,
    HeatSourceMode,
    ParamSpec,
    Reference,
    params_error,
)


class HeizplanConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up the single Heizplan instance."""

    VERSION = 1
    MINOR_VERSION = 3  # options stay {}: the options flow edits the settings in the store

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """The options flow edits the settings (not ``entry.options``)."""
        from .options_flow import HeizplanOptionsFlow  # noqa: PLC0415 - keeps the config flow light

        return HeizplanOptionsFlow()

    @classmethod
    @callback
    def async_get_supported_subentry_types(
        cls, config_entry: ConfigEntry
    ) -> dict[str, type[ConfigSubentryFlow]]:
        """The heat source ("Therme") is a subentry."""
        return {SUBENTRY_TYPE: HeatSourceSubentryFlow}

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Confirm the setup (the form only carries a hint)."""
        # A second instance is rejected by ``single_config_entry`` in manifest.json.
        if user_input is not None:
            return self.async_create_entry(title="Heizplan", data={})
        return self.async_show_form(step_id="user")


def _param_selector(spec: ParamSpec) -> selector.NumberSelector:
    config = selector.NumberSelectorConfig(
        min=spec.minimum,
        max=spec.maximum,
        step=spec.step,
        mode=selector.NumberSelectorMode.BOX,
    )
    if spec.unit:
        config["unit_of_measurement"] = spec.unit
    return selector.NumberSelector(config)


def _heat_source_schema(data: Mapping[str, Any]) -> probatio.Schema:
    fields: dict[Any, Any] = {
        probatio.Required("adapter", default=data.get("adapter", "ebusd")): selector.SelectSelector(
            selector.SelectSelectorConfig(options=list(ADAPTERS), translation_key="adapter")
        ),
        probatio.Required("mqtt_prefix", default=data.get("mqtt_prefix", "ebusd")): str,
        probatio.Required("circuit", default=data.get("circuit", "bai")): str,
    }
    reference = data.get(REFERENCE_KEY, str(FlowParams().curve_reference))
    for key, spec in PARAMS.items():
        if key == "curve_room":  # the choice stands before its number
            fields[probatio.Required(REFERENCE_KEY, default=reference)] = selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=[str(r) for r in Reference], translation_key=REFERENCE_KEY
                )
            )
        fields[probatio.Required(key, default=data.get(key, spec.default))] = _param_selector(spec)
    return probatio.Schema(fields)


def _clean(user_input: Mapping[str, Any]) -> dict[str, Any]:
    """The input as stored: topic parts without surrounding slashes and spaces."""
    cleaned = dict(user_input)
    for key in ("mqtt_prefix", "circuit"):
        cleaned[key] = str(cleaned[key]).strip("/ ")
    return cleaned


def _validate(hass_components: set[str], user_input: Mapping[str, Any]) -> dict[str, str]:
    """Errors of cleaned input (:func:`_clean`)."""
    if "mqtt" not in hass_components:
        return {"base": "mqtt_missing"}
    topic = (str(user_input[k]) for k in ("mqtt_prefix", "circuit"))
    if any(not part or any(c in part for c in "+# ") for part in topic):
        return {"base": "invalid_topic"}
    error = params_error(user_input)
    return {"base": error} if error else {}


class HeatSourceSubentryFlow(ConfigSubentryFlow):
    """Set up the heat source ("Therme") or change its setup."""

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> SubentryFlowResult:
        """Set up the heat source (at most one); it starts in mode *observe*."""
        entry = self._get_entry()
        if any(s.subentry_type == SUBENTRY_TYPE for s in entry.subentries.values()):
            return self.async_abort(reason="already_configured")
        errors: dict[str, str] = {}
        if user_input is not None:
            user_input = _clean(user_input)
            errors = _validate(self.hass.config.components, user_input)
            if not errors:
                return self.async_create_entry(
                    title="Therme",
                    data={**user_input, "mode": str(HeatSourceMode.OBSERVE)},
                )
        return self.async_show_form(
            step_id="user", data_schema=_heat_source_schema(user_input or {}), errors=errors
        )

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Change the setup (reloads Heizplan); the mode stays."""
        subentry = self._get_reconfigure_subentry()
        errors: dict[str, str] = {}
        if user_input is not None:
            user_input = _clean(user_input)
            errors = _validate(self.hass.config.components, user_input)
            if not errors:
                data = {**subentry.data, **user_input}
                if setup_key(data) != setup_key(subentry.data):
                    data.pop(ORIGINALS_KEY, None)  # another boiler
                return self.async_update_and_abort(self._get_entry(), subentry, data=data)
        return self.async_show_form(
            step_id="reconfigure",
            data_schema=_heat_source_schema(user_input or subentry.data),
            errors=errors,
        )

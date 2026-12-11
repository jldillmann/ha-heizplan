"""Config flow of the Heizplan integration."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlowWithReload,
)
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
)
import probatio

from .const import (
    CONF_MODE,
    DEFAULT_MODE,
    DOMAIN,
    LEGACY_CONTROL_AUTOMATION,
    LEGACY_STORAGE_ENTITY,
    Mode,
)


def _mode_schema(default: str) -> probatio.Schema:
    return probatio.Schema(
        {
            probatio.Required(CONF_MODE, default=default): SelectSelector(
                SelectSelectorConfig(
                    options=[mode.value for mode in Mode],
                    translation_key=CONF_MODE,
                    mode=SelectSelectorMode.LIST,
                )
            )
        }
    )


class HeizplanConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up the single Heizplan instance."""

    VERSION = 1
    MINOR_VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Choose the operating mode."""
        # A second instance is rejected by ``single_config_entry`` in manifest.json.
        if user_input is not None:
            return self._create_entry(user_input)
        if self.hass.states.get(LEGACY_STORAGE_ENTITY) is not None:
            return await self.async_step_legacy()
        return self.async_show_form(step_id="user", data_schema=_mode_schema(DEFAULT_MODE))

    async def async_step_legacy(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Choose the operating mode while the YAML package is still installed.

        Same form as the user step; only the description differs (it explains
        that the YAML package was found and stays active for now).
        """
        if user_input is not None:
            return self._create_entry(user_input)
        return self.async_show_form(
            step_id="legacy",
            data_schema=_mode_schema(DEFAULT_MODE),
            description_placeholders={
                "entity_id": LEGACY_STORAGE_ENTITY,
                "automation": LEGACY_CONTROL_AUTOMATION,
            },
        )

    def _create_entry(self, user_input: dict[str, Any]) -> ConfigFlowResult:
        return self.async_create_entry(
            title="Heizplan",
            data={},
            options={CONF_MODE: user_input[CONF_MODE]},
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> HeizplanOptionsFlow:
        """Return the options flow."""
        return HeizplanOptionsFlow()


class HeizplanOptionsFlow(OptionsFlowWithReload):
    """Change the operating mode; the entry reloads when options change."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Manage the options."""
        if user_input is not None:
            return self.async_create_entry(data={**self.config_entry.options, **user_input})

        current = self.config_entry.options.get(CONF_MODE, DEFAULT_MODE)
        return self.async_show_form(
            step_id="init",
            data_schema=_mode_schema(current),
            description_placeholders={"automation": LEGACY_CONTROL_AUTOMATION},
        )

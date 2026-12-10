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

from .const import CONF_MODE, DEFAULT_MODE, DOMAIN, LEGACY_STORAGE_ENTITY, Mode

# German-only UI (see CLAUDE.md); shown in the user step when the YAML package is found.
LEGACY_HINT = (
    "\n\nDas YAML-Paket (`sensor.heizplan_speicher`) wurde gefunden. "
    "Die Übernahme von Plänen, Ausnahmen, Urlauben und Einstellungen wird in einer "
    "späteren Version angeboten. Bis dahin bleibt das Paket unverändert aktiv."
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
            return self.async_create_entry(
                title="Heizplan",
                data={},
                options={CONF_MODE: user_input[CONF_MODE]},
            )

        legacy_detected = self.hass.states.get(LEGACY_STORAGE_ENTITY) is not None
        return self.async_show_form(
            step_id="user",
            data_schema=_mode_schema(DEFAULT_MODE),
            description_placeholders={
                "legacy_detected": str(legacy_detected).lower(),
                "legacy_hint": LEGACY_HINT if legacy_detected else "",
            },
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
        return self.async_show_form(step_id="init", data_schema=_mode_schema(current))

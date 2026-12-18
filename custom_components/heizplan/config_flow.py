"""Config flow of the Heizplan integration."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback

from .const import DOMAIN


class HeizplanConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up the single Heizplan instance."""

    VERSION = 1
    MINOR_VERSION = 2  # options stay {}: the options flow edits the settings in the store

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """The options flow edits the settings (not ``entry.options``)."""
        from .options_flow import HeizplanOptionsFlow  # noqa: PLC0415 - keeps the config flow light

        return HeizplanOptionsFlow()

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Confirm the setup (the form only carries a hint)."""
        # A second instance is rejected by ``single_config_entry`` in manifest.json.
        if user_input is not None:
            return self.async_create_entry(title="Heizplan", data={})
        return self.async_show_form(step_id="user")

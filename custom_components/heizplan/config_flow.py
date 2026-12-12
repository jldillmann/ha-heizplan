"""Config flow of the Heizplan integration."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult

from .const import DOMAIN


class HeizplanConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up the single Heizplan instance."""

    VERSION = 1
    MINOR_VERSION = 2  # 2: no options (the mode option was removed)

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Confirm the setup (the form only carries a hint)."""
        # A second instance is rejected by ``single_config_entry`` in manifest.json.
        if user_input is not None:
            return self.async_create_entry(title="Heizplan", data={})
        return self.async_show_form(step_id="user")

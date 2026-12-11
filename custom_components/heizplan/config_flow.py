"""Config flow of the Heizplan integration."""

from __future__ import annotations

from collections.abc import Mapping
import logging
from typing import Any

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlowWithReload,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.selector import (
    BooleanSelector,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
)
import probatio

from .const import (
    CONF_IMPORT_LEGACY,
    CONF_MODE,
    DEFAULT_MODE,
    DOMAIN,
    ISSUE_LEGACY_IMPORT_WARNINGS,
    LEGACY_CONTROL_AUTOMATION,
    LEGACY_STORAGE_ENTITY,
    Mode,
)
from .legacy import from_legacy
from .store import HeizplanStore

_LOGGER = logging.getLogger(__name__)


def _mode_schema(default: str, *, with_import: bool = False) -> probatio.Schema:
    schema: dict[Any, Any] = {
        probatio.Required(CONF_MODE, default=default): SelectSelector(
            SelectSelectorConfig(
                options=[mode.value for mode in Mode],
                translation_key=CONF_MODE,
                mode=SelectSelectorMode.LIST,
            )
        )
    }
    if with_import:
        schema[probatio.Required(CONF_IMPORT_LEGACY, default=True)] = BooleanSelector()
    return probatio.Schema(schema)


async def _async_import_legacy(hass: HomeAssistant) -> None:
    """Store the package's plans, exceptions, absences and settings as initial data.

    Read from the attributes of ``sensor.heizplan_speicher`` and written
    through the integration's own :class:`HeizplanStore` (never by hand).
    Entries that could not be converted are reported once as a repair issue
    (and logged); there is nothing to do when the package holds no data.
    """
    state = hass.states.get(LEGACY_STORAGE_ENTITY)
    if state is None:
        return
    plans = state.attributes.get("plans")
    settings = state.attributes.get("einstellungen")
    if not isinstance(plans, Mapping):
        plans = {}
    if not isinstance(settings, Mapping):
        settings = {}
    if not plans and not settings:
        return
    data, warnings = from_legacy(plans, settings, {})
    await HeizplanStore(hass).async_save(data.to_dict())
    _LOGGER.info("Heizplan: imported %d plan(s) from %s", len(data.rooms), LEGACY_STORAGE_ENTITY)
    if warnings:
        _LOGGER.warning("Heizplan: import from the YAML package skipped entries: %s", warnings)
        ir.async_create_issue(
            hass,
            DOMAIN,
            ISSUE_LEGACY_IMPORT_WARNINGS,
            is_fixable=False,
            is_persistent=True,
            severity=ir.IssueSeverity.WARNING,
            translation_key=ISSUE_LEGACY_IMPORT_WARNINGS,
            translation_placeholders={
                "count": str(len(warnings)),
                "warnings": "\n".join(f"- {w}" for w in warnings),
            },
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
            if user_input.get(CONF_IMPORT_LEGACY):
                await _async_import_legacy(self.hass)
            return self._create_entry(user_input)
        return self.async_show_form(
            step_id="legacy",
            data_schema=_mode_schema(DEFAULT_MODE, with_import=True),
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

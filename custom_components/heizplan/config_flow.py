"""Config flow of the Heizplan integration."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigEntryState,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlowWithReload,
)
from homeassistant.const import STATE_ON
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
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
    LEGACY_AUTOMATION_IDS,
    LEGACY_CONTROL_AUTOMATION,
    LEGACY_STORAGE_ENTITY,
    Mode,
)
from .legacy_import import async_replace_loaded, async_store_initial, read_legacy
from .store import HeizplanStore


def _mode_schema(
    default: str, *, with_import: bool = False, import_default: bool = True
) -> probatio.Schema:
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
        schema[probatio.Required(CONF_IMPORT_LEGACY, default=import_default)] = BooleanSelector()
    return probatio.Schema(schema)


CONF_TURN_OFF = "turn_off"  # options flow only, not stored
CONF_REIMPORT = "reimport"  # options flow only, not stored


@callback
def active_legacy_automations(hass: HomeAssistant) -> list[str]:
    """Entity ids of the package's automations that are on (the user's own are never listed)."""
    registry = er.async_get(hass)
    found: list[str] = []
    for unique_id in LEGACY_AUTOMATION_IDS:
        entity_id = registry.async_get_entity_id("automation", "automation", unique_id)
        state = hass.states.get(entity_id) if entity_id else None
        if entity_id and state is not None and state.state == STATE_ON:
            found.append(entity_id)
    return sorted(found)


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

        Same form as the user step plus the offer to take over the package's
        data. That is preselected unless Heizplan already has stored data
        (adding the integration again): importing would replace it.
        """
        errors: dict[str, str] = {}
        if user_input is not None:
            imported = read_legacy(self.hass) if user_input.get(CONF_IMPORT_LEGACY) else None
            if user_input.get(CONF_IMPORT_LEGACY) and imported is None:
                errors["base"] = "legacy_no_data"
            else:
                if imported is not None:
                    await async_store_initial(self.hass, *imported)
                return self._create_entry(user_input)
        has_data = await HeizplanStore(self.hass).async_load() is not None
        return self.async_show_form(
            step_id="legacy",
            data_schema=_mode_schema(DEFAULT_MODE, with_import=True, import_default=not has_data),
            description_placeholders={
                "entity_id": LEGACY_STORAGE_ENTITY,
                "automation": LEGACY_CONTROL_AUTOMATION,
            },
            errors=errors,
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

    def __init__(self) -> None:
        self._options: dict[str, Any] = {}
        self._automations: list[str] = []
        self._offer_import = False

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Manage the options."""
        if user_input is not None:
            self._options = {**self.config_entry.options, **user_input}
            if self._options[CONF_MODE] == Mode.CONTROL:
                switching = self.config_entry.options.get(CONF_MODE) != Mode.CONTROL
                self._offer_import = switching and self._can_reimport()
                self._automations = active_legacy_automations(self.hass)
                if self._offer_import or self._automations:
                    return await self.async_step_control()
            return self.async_create_entry(data=self._options)

        current = self.config_entry.options.get(CONF_MODE, DEFAULT_MODE)
        return self.async_show_form(
            step_id="init",
            data_schema=_mode_schema(current),
            description_placeholders={"automation": LEGACY_CONTROL_AUTOMATION},
        )

    def _can_reimport(self) -> bool:
        """The package's sensor exists and the entry is loaded (the coordinator owns the data)."""
        return (
            self.config_entry.state is ConfigEntryState.LOADED
            and self.hass.states.get(LEGACY_STORAGE_ENTITY) is not None
        )

    async def async_step_control(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Before Heizplan takes over: refresh its data from the package, turn the package off.

        * While observing, plans were still edited in the package; the offer
          to take them over again is made when switching from observe to
          control. It replaces the data through the loaded coordinator (like
          ``heizplan.import``), never by writing the storage behind its back.
        * Only the package's own automations that are still on are listed
          (found by their ids); the user's own are never touched. Declining
          keeps them on; the repair "YAML-Paket noch aktiv" stays the safety
          net, as Heizplan sets no thermostat while the control automation runs.
        """
        errors: dict[str, str] = {}
        if user_input is not None:
            imported = read_legacy(self.hass) if user_input.get(CONF_REIMPORT) else None
            if user_input.get(CONF_REIMPORT) and imported is None:
                errors["base"] = "legacy_no_data"
            else:
                if imported is not None:
                    await async_replace_loaded(self.config_entry.runtime_data, *imported)
                if user_input.get(CONF_TURN_OFF):
                    await self.hass.services.async_call(
                        "automation", "turn_off", {"entity_id": self._automations}, blocking=True
                    )
                return self.async_create_entry(data=self._options)
        schema: dict[Any, Any] = {}
        if self._offer_import:
            schema[probatio.Required(CONF_REIMPORT, default=True)] = BooleanSelector()
        if self._automations:
            schema[probatio.Required(CONF_TURN_OFF, default=True)] = BooleanSelector()
        return self.async_show_form(
            step_id="control",
            data_schema=probatio.Schema(schema),
            description_placeholders={
                "automations": "\n".join(f"- `{e}`" for e in self._automations) or "keine"
            },
            errors=errors,
        )

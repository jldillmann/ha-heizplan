"""Tests for the Heizplan config and options flow."""

from __future__ import annotations

from typing import Any

from homeassistant import config_entries
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import issue_registry as ir
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.heizplan.const import (
    CONF_IMPORT_LEGACY,
    CONF_MODE,
    DOMAIN,
    ISSUE_LEGACY_IMPORT_WARNINGS,
    LEGACY_STORAGE_ENTITY,
    STORAGE_KEY,
    Mode,
)


@pytest.mark.usefixtures("mock_setup_entry")
async def test_user_flow_creates_entry(hass: HomeAssistant) -> None:
    """The user step creates an entry with the chosen mode as option."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"
    assert result["errors"] is None

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MODE: Mode.CONTROL.value}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Heizplan"
    assert result["data"] == {}
    assert result["options"] == {CONF_MODE: Mode.CONTROL.value}


async def test_user_flow_defaults_to_observe(hass: HomeAssistant) -> None:
    """Observe is the preselected mode."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    schema = result["data_schema"]
    assert schema is not None
    assert schema({}) == {CONF_MODE: Mode.OBSERVE.value}


async def test_legacy_package_not_detected(hass: HomeAssistant) -> None:
    """Without the YAML package the plain user step is shown."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"
    assert not result["description_placeholders"]


@pytest.mark.usefixtures("mock_setup_entry")
async def test_legacy_package_detected(hass: HomeAssistant) -> None:
    """An existing YAML package routes to the legacy step with its own description."""
    hass.states.async_set(LEGACY_STORAGE_ENTITY, "5.5", {"plans": {}, "einstellungen": {}})
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "legacy"
    assert result["description_placeholders"] == {
        "entity_id": LEGACY_STORAGE_ENTITY,
        "automation": "automation.heizplan_steuerung",
    }
    schema = result["data_schema"]
    assert schema is not None
    # importing is preselected
    assert schema({}) == {CONF_MODE: Mode.OBSERVE.value, CONF_IMPORT_LEGACY: True}

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MODE: Mode.OBSERVE.value, CONF_IMPORT_LEGACY: False}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"] == {}
    assert result["options"] == {CONF_MODE: Mode.OBSERVE.value}


async def test_options_flow_changes_mode(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """The options flow switches the mode and reloads the entry."""
    mock_config_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(mock_config_entry.entry_id)
    await hass.async_block_till_done()
    assert mock_config_entry.runtime_data.mode is Mode.OBSERVE

    result = await hass.config_entries.options.async_init(mock_config_entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "init"
    assert result["description_placeholders"] == {"automation": "automation.heizplan_steuerung"}
    schema = result["data_schema"]
    assert schema is not None
    assert schema({}) == {CONF_MODE: Mode.OBSERVE.value}

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_MODE: Mode.CONTROL.value}
    )
    await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert mock_config_entry.options == {CONF_MODE: Mode.CONTROL.value}
    # reloaded with the new mode
    assert mock_config_entry.state is ConfigEntryState.LOADED
    assert mock_config_entry.runtime_data.mode is Mode.CONTROL


LEGACY_PLANS = {
    "climate.wohnzimmer": {
        "enabled": True,
        "days": [[{"t": "06:00", "temp": 21.0}] for _ in range(7)],
        "ausnahmen": {},
    },
    "light.kein_thermostat": {"enabled": True, "days": [[]] * 7, "ausnahmen": {}},
}


async def _legacy_flow(hass: HomeAssistant, *, import_legacy: bool) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MODE: Mode.OBSERVE.value, CONF_IMPORT_LEGACY: import_legacy}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["options"] == {CONF_MODE: Mode.OBSERVE.value}  # the checkbox is not stored


@pytest.mark.usefixtures("mock_setup_entry")
async def test_legacy_import_stores_initial_data(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """The checkbox stores the package data as initial data; skipped entries are reported."""
    hass.states.async_set(
        LEGACY_STORAGE_ENTITY,
        "5.5",
        {
            "plans": LEGACY_PLANS,
            "einstellungen": {"away_delay_unknown": 1, "abwesend_verzoegerung": 7},
        },
    )
    await _legacy_flow(hass, import_legacy=True)

    content = hass_storage[STORAGE_KEY]["data"]
    assert list(content["rooms"]) == ["climate.wohnzimmer"]
    assert content["settings"]["away_delay_minutes"] == 7
    issue = ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_LEGACY_IMPORT_WARNINGS)
    assert issue is not None
    assert "light.kein_thermostat" in issue.translation_placeholders["warnings"]


@pytest.mark.usefixtures("mock_setup_entry")
async def test_legacy_import_without_warnings_creates_no_issue(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """A clean import leaves no repair issue behind."""
    hass.states.async_set(
        LEGACY_STORAGE_ENTITY,
        "5.5",
        {"plans": {"climate.wohnzimmer": LEGACY_PLANS["climate.wohnzimmer"]}, "einstellungen": {}},
    )
    await _legacy_flow(hass, import_legacy=True)
    assert list(hass_storage[STORAGE_KEY]["data"]["rooms"]) == ["climate.wohnzimmer"]
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_LEGACY_IMPORT_WARNINGS) is None


@pytest.mark.usefixtures("mock_setup_entry")
async def test_legacy_import_unchecked_or_empty_stores_nothing(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """Without the checkbox, or with an empty package, the storage is not written."""
    hass.states.async_set(LEGACY_STORAGE_ENTITY, "5.5", {"plans": LEGACY_PLANS})
    await _legacy_flow(hass, import_legacy=False)
    assert STORAGE_KEY not in hass_storage

    hass.states.async_set(LEGACY_STORAGE_ENTITY, "5.5", {"plans": {}, "einstellungen": {}})
    await hass.config_entries.async_remove(hass.config_entries.async_entries(DOMAIN)[0].entry_id)
    await _legacy_flow(hass, import_legacy=True)
    assert STORAGE_KEY not in hass_storage

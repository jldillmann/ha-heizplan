"""Tests for the Heizplan config and options flow."""

from __future__ import annotations

from homeassistant import config_entries
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.heizplan.const import CONF_MODE, DOMAIN, LEGACY_STORAGE_ENTITY, Mode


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


async def test_single_instance(hass: HomeAssistant, mock_config_entry: MockConfigEntry) -> None:
    """A second instance is rejected."""
    mock_config_entry.add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "single_instance_allowed"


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
    assert schema({}) == {CONF_MODE: Mode.OBSERVE.value}

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MODE: Mode.OBSERVE.value}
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

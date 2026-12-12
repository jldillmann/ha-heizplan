"""Tests for the Heizplan config flow."""

from __future__ import annotations

from homeassistant import config_entries
from homeassistant.components.repairs import ConfirmRepairFlow
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.heizplan.const import DOMAIN
from custom_components.heizplan.repairs import OrphanedRoomRepairFlow, async_create_fix_flow


async def test_user_flow_shows_a_confirmation(hass: HomeAssistant) -> None:
    """The first step is a form without fields (it carries the hint about the YAML package)."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"
    assert result["errors"] is None
    assert not result["data_schema"]


@pytest.mark.usefixtures("mock_setup_entry")
async def test_user_flow_creates_entry(hass: HomeAssistant) -> None:
    """Confirming creates the entry without data and options."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Heizplan"
    assert result["data"] == {}
    assert result["options"] == {}


async def test_only_one_instance(hass: HomeAssistant, mock_config_entry: MockConfigEntry) -> None:
    """A second instance is aborted."""
    mock_config_entry.add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "single_instance_allowed"


async def test_has_no_options_flow(hass: HomeAssistant, mock_config_entry: MockConfigEntry) -> None:
    """There is nothing to configure in the options: everything is in the card and the actions."""
    mock_config_entry.add_to_hass(hass)
    assert not mock_config_entry.supports_options


async def test_fix_flows(hass: HomeAssistant) -> None:
    """The orphaned room repair has its own flow; any other issue a plain confirmation."""
    flow = await async_create_fix_flow(
        hass, "orphaned_room_climate.bad", {"entity_id": "climate.bad"}
    )
    assert isinstance(flow, OrphanedRoomRepairFlow)
    other = await async_create_fix_flow(hass, "card_resource", None)
    assert type(other) is ConfirmRepairFlow

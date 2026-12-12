"""Repair flows of the Heizplan integration."""

from __future__ import annotations

from homeassistant.components.repairs import ConfirmRepairFlow, RepairsFlow
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResult

from .const import ISSUE_ORPHANED_ROOM
from .coordinator import loaded_coordinator


class OrphanedRoomRepairFlow(ConfirmRepairFlow):
    """Delete the plan of a thermostat that no longer exists."""

    def __init__(self, entity_id: str) -> None:
        super().__init__()
        self._entity_id = entity_id

    async def async_step_confirm(self, user_input: dict[str, str] | None = None) -> FlowResult:  # type: ignore[override]
        """Ask for confirmation, then delete the plan."""
        if user_input is not None:
            coordinator = loaded_coordinator(self.hass, required=False)
            if coordinator is not None:
                await coordinator.async_delete_plan(self._entity_id)
        return await super().async_step_confirm(user_input)  # type: ignore[return-value]


async def async_create_fix_flow(
    hass: HomeAssistant,
    issue_id: str,
    data: dict[str, str | int | float | None] | None,
) -> RepairsFlow:
    """Create the fix flow of an issue.

    Besides the orphaned room, ``legacy_import_warnings`` is fixable: the plain
    confirmation ("Gelesen") removes it.
    """
    entity_id = str((data or {}).get("entity_id", ""))
    if issue_id.startswith(ISSUE_ORPHANED_ROOM) and entity_id:
        return OrphanedRoomRepairFlow(entity_id)
    return ConfirmRepairFlow()

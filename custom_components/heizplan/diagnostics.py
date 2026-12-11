"""Diagnostics of the Heizplan integration."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.core import HomeAssistant

from .coordinator import HeizplanConfigEntry

# Settings that identify people, their devices or their whereabouts.
TO_REDACT_SETTINGS = {
    "notify_action",
    "notify_entities",
    "persons",
    "backup_target",
    "preheat_sensor",
    "preheat_direction_sensor",
}
# Absence names are free text ("Skiurlaub bei Oma").
TO_REDACT_ABSENCE = {"name"}


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: HeizplanConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for a config entry."""
    coordinator = entry.runtime_data
    data = coordinator.data.to_dict()
    data["settings"] = async_redact_data(data["settings"], TO_REDACT_SETTINGS)
    data["absences"] = [async_redact_data(a, TO_REDACT_ABSENCE) for a in data["absences"]]
    return {
        "entry": {
            "version": entry.version,
            "minor_version": entry.minor_version,
            "options": dict(entry.options),
        },
        "mode": str(coordinator.mode),
        "storage": {
            "version": coordinator.store.version,
            "minor_version": coordinator.store.minor_version,
        },
        "data": data,
        # decisions, deviations and the event log hold entity ids, targets
        # and timestamps only; nothing personal to redact
        "runtime": coordinator.snapshot().as_dict(),
    }

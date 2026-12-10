"""Diagnostics of the Heizplan integration."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.core import HomeAssistant

from . import HeizplanConfigEntry

# Settings that identify people or their devices.
TO_REDACT = {"notify_target", "persons", "backup_target"}


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: HeizplanConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for a config entry."""
    runtime = entry.runtime_data
    return {
        "entry": {
            "version": entry.version,
            "minor_version": entry.minor_version,
            "options": dict(entry.options),
        },
        "mode": str(runtime.mode),
        "storage": {
            "version": runtime.store.version,
            "minor_version": runtime.store.minor_version,
            "save_pending": runtime.store.save_pending,
        },
        "data": async_redact_data(runtime.data.to_dict(), TO_REDACT),
    }

"""Diagnostics of the Heizplan integration."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import REDACTED, async_redact_data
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
# Absence names are free text ("Skiurlaub bei Oma"); start and end tell when
# nobody is at home.
TO_REDACT_ABSENCE = {"name", "start", "end"}
# When the home was empty or someone came home.
TO_REDACT_PRESENCE = {"away_since", "away_due", "changed_at"}
# History entries of presence detection and preheating (and changes they
# caused) keep only their event type: times and details tell when nobody is home.
PRESENCE_EVENT_PREFIXES = ("presence_", "preheat_")
PRESENCE_SOURCES = {"presence", "preheat"}


def _redact_history(entry: dict[str, Any]) -> dict[str, Any]:
    event = str(entry.get("event", ""))
    if event.startswith(PRESENCE_EVENT_PREFIXES) or entry.get("source") in PRESENCE_SOURCES:
        return {"event": event, "time": REDACTED}
    return entry


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: HeizplanConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for a config entry."""
    coordinator = entry.runtime_data
    data = coordinator.data.to_dict()
    data["settings"] = async_redact_data(data["settings"], TO_REDACT_SETTINGS)
    data["absences"] = [async_redact_data(a, TO_REDACT_ABSENCE) for a in data["absences"]]
    data = async_redact_data(data, TO_REDACT_PRESENCE)
    runtime = async_redact_data(coordinator.snapshot().as_dict(), TO_REDACT_PRESENCE)
    runtime["history"] = [_redact_history(h) for h in runtime["history"]]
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
        "presence": async_redact_data(coordinator.presence.state.to_dict(), TO_REDACT_PRESENCE),
        # decisions, deviations and the event log hold entity ids, targets
        # and timestamps; only presence times are personal
        "runtime": runtime,
    }

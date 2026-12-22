"""Diagnostics of the Heizplan integration."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import REDACTED, async_redact_data
from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir
from homeassistant.loader import async_get_integration

from .const import DOMAIN
from .coordinator import HeizplanConfigEntry, HeizplanCoordinator
from .engine import Reason
from .frontend import async_card_version
from .settings import REDACTED_SETTINGS

# Settings that identify people, their devices or their whereabouts (marked ``redact`` in
# the metadata of ``settings.Settings``).
TO_REDACT_SETTINGS = set(REDACTED_SETTINGS)
# Absence names are free text ("Skiurlaub bei Oma"); start and end tell when
# nobody is at home.
TO_REDACT_ABSENCE = {"name", "start", "end"}
# When the home was empty or someone came home.
TO_REDACT_PRESENCE = {"away_since", "away_due", "changed_at"}
# History entries of presence detection, preheating and planned absences (and
# changes they caused) keep only their event type (and the absence id): times
# and details tell when nobody is at home.
PRESENCE_EVENT_PREFIXES = ("presence_", "preheat_", "absence_")
PRESENCE_SOURCES = {"presence", "preheat"}
# Times in any other history entry that tell when nobody is at home (when away is due).
TO_REDACT_HISTORY = {"start", "end", "due"}
# Decisions (and history entries) for these reasons tell when nobody is at home.
AWAY_REASONS = {str(Reason.ABSENCE), str(Reason.AWAY)}
TO_REDACT_DECISION = {"since", "until"}


def _redact_history(entry: dict[str, Any]) -> dict[str, Any]:
    event = str(entry.get("event", ""))
    if event.startswith(PRESENCE_EVENT_PREFIXES) or entry.get("source") in PRESENCE_SOURCES:
        kept = {"id": entry["id"]} if "id" in entry else {}
        return {"event": event, **kept, "time": REDACTED}
    redacted = {k: REDACTED if k in TO_REDACT_HISTORY else v for k, v in entry.items()}
    if event == "away" or entry.get("reason") in AWAY_REASONS:
        redacted["time"] = REDACTED
    return redacted


def _redact_decision(decision: dict[str, Any]) -> dict[str, Any]:
    if decision.get("reason") not in AWAY_REASONS:
        return decision
    return async_redact_data(decision, TO_REDACT_DECISION)


def _issues(hass: HomeAssistant) -> list[dict[str, Any]]:
    """Active repair issues of Heizplan (ids carry entity ids, never personal data)."""
    return [
        {"issue_id": issue.issue_id, "translation_key": issue.translation_key}
        for (domain, _), issue in sorted(ir.async_get(hass).issues.items())
        if domain == DOMAIN and issue.active
    ]


def _holidays(hass: HomeAssistant, coordinator: HeizplanCoordinator) -> dict[str, Any]:
    """Loaded holidays with their names and the state of the calendar."""
    calendar = coordinator.holiday_calendar
    state = hass.states.get(calendar.calendar) if calendar.calendar else None
    return {
        "calendar": calendar.calendar or None,
        "calendar_state": state.state if state is not None else None,
        "names": {d.isoformat(): name for d, name in sorted(calendar.holidays.items())},
    }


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
    runtime["decisions"] = {e: _redact_decision(d) for e, d in runtime["decisions"].items()}
    runtime["climate_failing"] = coordinator.writer.failing
    runtime["issues"] = _issues(hass)
    runtime["holiday_calendar"] = _holidays(hass, coordinator)
    if (source := coordinator.heat_source) is not None:
        runtime["heat_source_control"] = source.writer.diagnostics()
        runtime["heat_source_runs"] = [
            {"start": r.start.isoformat(), "end": r.end.isoformat() if r.end else None}
            for r in source.reader.runs()[-100:]
        ]
    integration = await async_get_integration(hass, DOMAIN)
    runtime["versions"] = {
        "integration": str(integration.version or ""),
        "card": await async_card_version(hass),
    }
    return {
        "entry": {
            "version": entry.version,
            "minor_version": entry.minor_version,
        },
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

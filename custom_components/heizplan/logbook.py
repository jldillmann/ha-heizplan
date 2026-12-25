"""Logbook entries for the ``heizplan_event`` events (German messages).

:class:`.runtime.EventLog` fires the events of ``LOGBOOK_EVENTS``: a target set
at a room, manual changes, boosts, away, absences and backups. Every message
starts with the room (area of the thermostat, else its name) or says what it is
about, e.g. "Wohnzimmer → 21,0 °C nach Plan" or "Bad manuell bis 08:30".
"""

from __future__ import annotations

from collections.abc import Callable, Mapping
from datetime import datetime
from typing import Any

from homeassistant.components.logbook.const import (
    LOGBOOK_ENTRY_ENTITY_ID,
    LOGBOOK_ENTRY_MESSAGE,
    LOGBOOK_ENTRY_NAME,
)
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.util import dt as dt_util

from .const import DOMAIN, EVENT_HEIZPLAN
from .runtime import room_name

NAME = "Heizplan"

# a scheduled target comes from the plan, from an exception or from a quick action
SOURCES_OF_TARGET = {
    "plan": "nach Plan",
    "exception": "nach Ausnahme",
    "quick": "heute geändert",
}
REASONS = {
    "absence": "wegen geplanter Abwesenheit",
    "away": "weil niemand zu Hause ist",
}
# what applies once an override is over
FOLLOWING = {
    "plan": "Plan gilt wieder",
    "away": "Abwesend gilt",
    "absence": "Geplante Abwesenheit gilt",
}
PRESETS = {
    "comfort": "Komfort",
    "eco": "Eco",
    "sleep": "Schlafen",
    "away": "Abwesend",
    "boost": "Boost",
    "home": "Zuhause",
    "activity": "Aktivität",
    "baby": "Baby",
    "none": "Kein Preset",
}
SOURCES = {
    "manual": "von Hand",
    "presence": "Anwesenheitserkennung",
    "preheat": "Vorheizen",
}
# reason of ``overrides_cleared`` -> source of the automatic away state
CLEARED_BY = {"presence_away": "presence", "preheat_away": "preheat"}

type Describer = Callable[[HomeAssistant, str, Mapping[str, Any]], str]


def _temperature(value: float) -> str:
    return f"{value:.1f}".replace(".", ",") + " °C"


def _target(value: Any) -> str:
    """A temperature (number) or a preset (text)."""
    if isinstance(value, int | float):
        return _temperature(float(value))
    return PRESETS.get(str(value).lower(), str(value))


def _local(value: Any) -> datetime | None:
    parsed = dt_util.parse_datetime(str(value)) if value else None
    if parsed is None:
        return None
    return dt_util.as_local(parsed) if parsed.tzinfo is not None else parsed


def _until(data: Mapping[str, Any]) -> str | None:
    """``08:30``, or with the date (``11.12. 08:30``) if it is not the day of the event."""
    until = _local(data.get("until"))
    if until is None:
        return None
    fired = _local(data.get("time"))
    if fired is not None and fired.date() != until.date():
        return until.strftime("%d.%m. %H:%M")
    return until.strftime("%H:%M")


def _period(data: Mapping[str, Any]) -> str:
    start, end = _local(data.get("start")), _local(data.get("end"))
    if start is None or end is None:
        return ""
    return f": {start:%d.%m. %H:%M} bis {end:%d.%m. %H:%M}"


def _kind_text(data: Mapping[str, Any], manual: str, boost: str) -> str:
    return boost if data.get("kind") == "boost" else manual


def _set(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    reason = str(data.get("reason"))
    if reason in ("schedule", "no_slot"):
        why = SOURCES_OF_TARGET.get(str(data.get("source")), SOURCES_OF_TARGET["plan"])
    else:
        why = REASONS.get(reason, "")
    return f"{room} → {_target(data.get('target'))} {why}".rstrip()


def _manual_change(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    until = _until(data)
    return f"{room} manuell bis {until}" if until else f"{room} manuell geändert (bis Zurücksetzen)"


def _boost(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    until = _until(data)
    return f"{room} Boost bis {until}" if until else f"{room} Boost"


def _expired(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    text = _kind_text(data, "manuelle Änderung beendet", "Boost beendet")
    following = FOLLOWING.get(str(data.get("following")), FOLLOWING["plan"])
    return f"{room}: {text}, {following}"


def _reset(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    text = _kind_text(data, "manuelle Änderung zurückgesetzt", "Boost vorzeitig beendet")
    return f"{room}: {text}"


def _away(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    state = "an" if data.get("away") else "aus"
    source = SOURCES.get(str(data.get("source")))
    return f"Abwesend {state}" + (f" ({source})" if source else "")


def _cleared(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    source = SOURCES.get(CLEARED_BY.get(str(data.get("reason")), ""), "automatisch")
    count = len(data.get("rooms") or [])
    rooms = "1 Raum" if count == 1 else f"{count} Räume"
    return f"Manuelle Änderungen und Boosts beendet ({rooms}): Abwesend durch {source}"


def _paused(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    return f"{room}: Plan pausiert"


def _resumed(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    return f"{room}: Plan fortgesetzt"


def _day(data: Mapping[str, Any]) -> str:
    day = _local(data.get("day"))
    return f"{day:%d.%m.}" if day is not None else ""


def _exception(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    via, day = data.get("via"), _day(data)
    if via == "today":
        return f"{room}: heute geändert auf {_target(data.get('target'))}"
    if via == "tomorrow":
        return f"{room}: morgen ({day}) auf {_target(data.get('target'))}"
    return f"{room}: Ausnahme für {day} {'entfernt' if data.get('removed') else 'gesetzt'}"


def _absence_started(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    return f"Geplante Abwesenheit beginnt{_period(data)}"


def _absence_set(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    return f"Geplante Abwesenheit angelegt{_period(data)}"


def _absence_ended(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    if not data.get("ended"):
        return "Geplante Abwesenheit gelöscht"
    source = SOURCES.get(str(data.get("source")))  # none: it ran out by itself
    return "Geplante Abwesenheit beendet" + (f" ({source})" if source else "")


def _backup(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    count = int(data.get("rooms") or 0)
    return f"Sicherung geschrieben ({'1 Raum' if count == 1 else f'{count} Räume'})"


MODES = {"off": "aus", "observe": "beobachten"}


BOILER_PARAMS = {
    "postrun": ("Pumpennachlauf (d.01)", " min"),
    "block_time": ("Sperrzeit (d.02)", " min"),
    "partload_kw": ("Heizleistung (d.00)", " kW"),
    "pump_mode": ("Pumpenart (d.18)", ""),
}
PUMP_MODES = {"post_run": "Nachlauf", "permanent": "Dauerlauf", "winter": "Winter"}


def _boiler_param(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    key = str(data.get("parameter"))
    name, unit = BOILER_PARAMS.get(key, (key, ""))

    def text(value: Any) -> str:
        return f"{value:g}" if isinstance(value, float) else PUMP_MODES.get(str(value), str(value))

    if data.get("value") is None:
        return f"Therme: {name} geändert, nicht bestätigt (vorher {text(data.get('before'))}{unit})"
    return f"Therme: {name} von {text(data.get('before'))} auf {text(data.get('value'))}{unit}"


def _heat_source_mode(hass: HomeAssistant, room: str, data: Mapping[str, Any]) -> str:
    mode = str(data.get("mode"))
    return f"Thermensteuerung: {MODES.get(mode, mode)}"


DESCRIBERS: dict[str, Describer] = {
    "set": _set,
    "manual_change": _manual_change,
    "boost": _boost,
    "override_expired": _expired,
    "override_reset": _reset,
    "away": _away,
    "overrides_cleared": _cleared,
    "absence_set": _absence_set,
    "absence_started": _absence_started,
    "room_paused": _paused,
    "room_resumed": _resumed,
    "exception_set": _exception,
    "absence_ended": _absence_ended,
    "backup": _backup,
    "heat_source_mode": _heat_source_mode,
    "boiler_param": _boiler_param,
}


def describe(hass: HomeAssistant, data: Mapping[str, Any]) -> dict[str, Any]:
    """Logbook entry of the data of one ``heizplan_event``."""
    entity_id: str | None = data.get("entity_id")
    room = room_name(hass, entity_id) if entity_id else ""
    event = str(data.get("event"))
    describer = DESCRIBERS.get(event)
    entry: dict[str, Any] = {
        LOGBOOK_ENTRY_NAME: NAME,
        LOGBOOK_ENTRY_MESSAGE: describer(hass, room, data) if describer else event,
    }
    if entity_id:
        entry[LOGBOOK_ENTRY_ENTITY_ID] = entity_id
    return entry


@callback
def async_describe_events(
    hass: HomeAssistant,
    async_describe_event: Callable[[str, str, Callable[[Event], dict[str, Any]]], None],
) -> None:
    """Describe the ``heizplan_event`` events in the logbook."""

    @callback
    def describe_event(event: Event) -> dict[str, Any]:
        return describe(hass, event.data)

    async_describe_event(DOMAIN, EVENT_HEIZPLAN, describe_event)

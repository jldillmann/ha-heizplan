"""Conversion between the YAML package (5.x) and the integration's data model.

Pure Python, no Home Assistant imports.

* :func:`from_legacy` reads the attributes ``plans``, ``einstellungen`` and
  ``overrides`` of ``sensor.heizplan_speicher`` (or the same keys of a backup
  file) and returns a :class:`HeizplanData` plus a list of warnings for
  entries that were skipped or reset to their default.
* :func:`parse_backup_log` finds the newest backup in the package's backup
  file, :func:`from_legacy_backup` converts it.
* :func:`to_legacy_backup` writes the package's backup JSON format
  (``{"heizplan_backup": 5, "zeit", "plans", "einstellungen"}``), so an export
  of the integration can be imported by the card of the package again.
"""

from __future__ import annotations

from collections.abc import Callable, Mapping
from dataclasses import fields
from datetime import UTC, date, datetime, time
import json
import math
import re
from typing import Any

from .models import (
    NOTIFY_ACTION_PREFIX,
    WEEKDAYS,
    Absence,
    AwayMode,
    HeizplanData,
    Override,
    OverrideKind,
    OverrideMode,
    RoomPlan,
    Settings,
    Slot,
    validate_setting,
)

BACKUP_VERSION = 5
_HHMM = re.compile(r"^\d\d:\d\d$")

_AWAY_MODES: dict[str, AwayMode] = {
    "away": AwayMode.AWAY,
    "eco": AwayMode.ECO,
    "temp": AwayMode.TEMPERATURE,
    "temperatur": AwayMode.TEMPERATURE,
}
_AWAY_MODES_OUT: dict[AwayMode, str] = {
    AwayMode.AWAY: "away",
    AwayMode.ECO: "eco",
    AwayMode.TEMPERATURE: "temp",
}
_OVERRIDE_MODES: dict[str, OverrideMode] = {
    "naechstes": OverrideMode.NEXT_SLOT,
    "dauer": OverrideMode.DURATION,
    "unbegrenzt": OverrideMode.UNLIMITED,
}
_OVERRIDE_MODES_OUT = {v: k for k, v in _OVERRIDE_MODES.items()}
_OVERRIDE_KINDS: dict[str, OverrideKind] = {
    "manuell": OverrideKind.MANUAL,
    "boost": OverrideKind.BOOST,
}
_OVERRIDE_KINDS_OUT = {v: k for k, v in _OVERRIDE_KINDS.items()}


# ---------------------------------------------------------------------------
# value converters (raise ValueError/TypeError on invalid input)
# ---------------------------------------------------------------------------


def _to_bool(value: Any) -> bool:
    if isinstance(value, bool):
        return value
    if isinstance(value, int) and value in (0, 1):
        return bool(value)
    if isinstance(value, str) and value.strip().lower() in ("true", "on", "1", "false", "off", "0"):
        return value.strip().lower() in ("true", "on", "1")
    raise ValueError(f"not a boolean: {value!r}")


def _to_float(value: Any) -> float:
    if isinstance(value, bool):
        raise TypeError(f"not a number: {value!r}")
    result = float(value)
    if not math.isfinite(result):
        raise ValueError(f"not a finite number: {value!r}")
    return result


def _to_int(value: Any) -> int:
    number = _to_float(value)
    if not number.is_integer():
        raise ValueError(f"not an integer: {value!r}")
    return int(number)


def _to_str(value: Any) -> str:
    if value is None:
        return ""
    if not isinstance(value, str):
        raise TypeError(f"not a string: {value!r}")
    return value


def _to_persons(value: Any) -> list[str]:
    if not isinstance(value, list):
        raise TypeError(f"not a list: {value!r}")
    # the package ignores everything that is not a person entity
    return [p for p in value if isinstance(p, str) and p.startswith("person.")]


def _to_weekday(value: Any) -> int:
    day = _to_int(value)
    if not 0 <= day < WEEKDAYS:
        raise ValueError(f"not a weekday: {value!r}")
    return day


def _to_away_mode(value: Any) -> AwayMode:
    return _AWAY_MODES[str(value)]


def _to_override_mode(value: Any) -> OverrideMode:
    return _OVERRIDE_MODES[str(value)]


# legacy key -> (Settings field, converter)
_SETTINGS: dict[str, tuple[str, Callable[[Any], Any]]] = {
    "anwesenheit_auto": ("presence_auto", _to_bool),
    "personen": ("persons", _to_persons),
    "abwesend_verzoegerung": ("away_delay_minutes", _to_int),
    "abwesend_modus": ("away_mode", _to_away_mode),
    "abwesend_temperatur": ("away_temperature", _to_float),
    "urlaub_ende_bei_heimkehr": ("absence_ends_on_return", _to_bool),
    "override_modus": ("override_mode", _to_override_mode),
    "override_stunden": ("override_hours", _to_float),
    "vorheizen": ("preheat", _to_bool),
    "vorheizen_sensor": ("preheat_sensor", _to_str),
    "vorheizen_richtung": ("preheat_direction_sensor", _to_str),
    "vorheizen_km": ("preheat_km", _to_float),
    "fenster_hinweis": ("window_notice", _to_bool),
    "fenster_minuten": ("window_minutes", _to_int),
    "fenster_erinnern": ("window_snooze_minutes", _to_int),
    "aussen_entity": ("outdoor_sensor", _to_str),
    "fenster_aussen_max": ("window_outdoor_max", _to_float),
    "stoerung_hinweis": ("outage_notice", _to_bool),
    "stoerung_minuten": ("outage_minutes", _to_int),
    "feiertage": ("holidays", _to_bool),
    "feiertage_kalender": ("holiday_calendar", _to_str),
    "feiertage_wie": ("holiday_weekday", _to_weekday),
    "boost_minuten": ("boost_minutes", _to_int),
    "boost_temperatur": ("boost_temperature", _to_float),
    "sicherung": ("backup", _to_bool),
    "sicherung_ziel": ("backup_target", _to_str),
    "sicherung_letzte": ("backup_last", _to_str),
}
_SETTINGS_OUT = {name: key for key, (name, _conv) in _SETTINGS.items()}
# One notification target in the package; Mobile App actions and notify
# entities are separate settings here (see Settings).
_NOTIFY_KEY = "benachrichtigung"


# ---------------------------------------------------------------------------
# import
# ---------------------------------------------------------------------------


def _parse_slot(raw: Any) -> Slot:
    if not isinstance(raw, Mapping):
        raise TypeError(f"not an object: {raw!r}")
    start = str(raw.get("t", ""))[:5]
    if not _HHMM.match(start):
        raise ValueError(f"invalid time: {raw.get('t')!r}")
    preset = raw.get("preset")
    if preset:
        return Slot(start=time.fromisoformat(start), preset=str(preset))
    return Slot(start=time.fromisoformat(start), temperature=_to_float(raw.get("temp")))


def _parse_slots(raw: Any, where: str, warnings: list[str]) -> tuple[Slot, ...]:
    if not isinstance(raw, list):
        warnings.append(f"{where}: not a list of slots, ignored")
        return ()
    slots: list[Slot] = []
    for index, item in enumerate(raw):
        try:
            slots.append(_parse_slot(item))
        except (TypeError, ValueError) as err:
            warnings.append(f"{where}[{index}]: slot skipped ({err})")
    return tuple(sorted(slots, key=lambda s: s.start))


def _parse_plan(entity_id: str, raw: Any, warnings: list[str]) -> RoomPlan | None:
    if not isinstance(raw, Mapping):
        warnings.append(f"{entity_id}: plan is not an object, skipped")
        return None
    days = raw.get("days")
    if not isinstance(days, list) or len(days) != WEEKDAYS:
        warnings.append(f"{entity_id}: plan needs 7 days, skipped")
        return None
    exceptions: dict[date, tuple[Slot, ...]] = {}
    raw_exceptions = raw.get("ausnahmen") or {}
    if not isinstance(raw_exceptions, Mapping):
        warnings.append(f"{entity_id}: exceptions are not an object, ignored")
        raw_exceptions = {}
    for key, value in raw_exceptions.items():
        try:
            day = date.fromisoformat(str(key))
        except ValueError:
            warnings.append(f"{entity_id}: exception with invalid date {key!r} skipped")
            continue
        exceptions[day] = _parse_slots(value, f"{entity_id} {day}", warnings)
    return RoomPlan(
        enabled=raw.get("enabled") is not False,
        days=tuple(_parse_slots(d, f"{entity_id} day {i}", warnings) for i, d in enumerate(days)),
        exceptions=exceptions,
    )


def _parse_aware(value: Any) -> datetime:
    result = datetime.fromisoformat(str(value))
    if result.tzinfo is None:
        raise ValueError(f"timestamp without time zone: {value!r}")
    return result


def _parse_override(raw: Any) -> Override:
    if not isinstance(raw, Mapping):
        raise TypeError("not an object")
    until = raw.get("bis")
    kind = _OVERRIDE_KINDS.get(str(raw.get("art") or "manuell"))
    if kind is None:
        raise ValueError(f"unknown kind {raw.get('art')!r}")
    return Override(
        since=_parse_aware(raw.get("seit")),
        until=_parse_aware(until) if until else None,
        kind=kind,
    )


def _parse_absence(index: int, raw: Any, warnings: list[str]) -> Absence:
    if not isinstance(raw, Mapping):
        raise TypeError("not an object")
    start = datetime.fromisoformat(str(raw.get("von")))
    end = datetime.fromisoformat(str(raw.get("bis")))
    if start.tzinfo is not None or end.tzinfo is not None:
        raise ValueError("start and end must be local times without time zone")
    if end <= start:
        raise ValueError("end is not after start")
    absence_id = str(raw.get("id") or "")
    if not absence_id:
        absence_id = f"legacy-{index}"
        warnings.append(f"absence {index}: missing id, using {absence_id!r}")
    temperatures: dict[str, float] = {}
    raw_temps = raw.get("temps") or {}
    if isinstance(raw_temps, Mapping):
        for entity_id, value in raw_temps.items():
            try:
                temperatures[str(entity_id)] = _to_float(value)
            except TypeError, ValueError:
                warnings.append(f"absence {absence_id}: temperature for {entity_id} skipped")
    else:
        warnings.append(f"absence {absence_id}: room temperatures ignored")
    raw_temp = raw.get("temp")
    return Absence(
        id=absence_id,
        name=str(raw.get("name") or ""),
        start=start,
        end=end,
        temperature=16.0 if raw_temp is None else _to_float(raw_temp),
        temperatures=temperatures,
    )


def _parse_order(raw: Any, warnings: list[str]) -> list[str]:
    """Room order: ``climate.*`` entities only, first occurrence wins."""
    if not isinstance(raw, list):
        warnings.append("reihenfolge: not a list, ignored")
        return []
    order: list[str] = []
    for entry in raw:
        if not isinstance(entry, str) or not entry.startswith("climate."):
            warnings.append(f"reihenfolge: {entry!r} is not a climate entity, dropped")
        elif entry not in order:
            order.append(entry)
    return order


def _parse_notify(value: Any) -> dict[str, Any]:
    target = _to_str(value)
    if not target:
        return {}
    converted: str | list[str]
    if target.startswith(NOTIFY_ACTION_PREFIX):
        name, converted = "notify_action", target
    else:
        name, converted = "notify_entities", [target]
    validate_setting(name, converted)
    return {name: converted}


def _parse_settings(raw: Mapping[str, Any], warnings: list[str]) -> Settings:
    values: dict[str, Any] = {}
    if _NOTIFY_KEY in raw:
        try:
            values.update(_parse_notify(raw[_NOTIFY_KEY]))
        except TypeError, ValueError:
            warnings.append(f"setting {_NOTIFY_KEY}={raw[_NOTIFY_KEY]!r} invalid, default used")
    for key, value in raw.items():
        if key not in _SETTINGS:
            continue  # urlaube, reihenfolge, init and unknown keys
        name, convert = _SETTINGS[key]
        try:
            converted = convert(value)
            validate_setting(name, converted)
            values[name] = converted
        except KeyError, TypeError, ValueError:
            warnings.append(f"setting {key}={value!r} invalid, default used")
    return Settings(**values)


def from_legacy(
    plans: Mapping[str, Any],
    einstellungen: Mapping[str, Any],
    overrides: Mapping[str, Any],
) -> tuple[HeizplanData, list[str]]:
    """Convert the YAML package's storage into :class:`HeizplanData`.

    Unknown keys are ignored. Invalid entries are skipped (or, for settings,
    reset to their default) and reported in the returned list of warnings.

    A plan is enabled unless ``enabled`` is exactly ``false``; a missing or
    ``null`` value imports as enabled, like ``normPlan`` of the card.
    ``reihenfolge`` keeps only ``climate.*`` entries (others are reported)
    and drops duplicates.
    """
    warnings: list[str] = []

    rooms: dict[str, RoomPlan] = {}
    for entity_id, raw in (plans or {}).items():
        if not str(entity_id).startswith("climate."):
            warnings.append(f"{entity_id}: not a climate entity, skipped")
            continue
        plan = _parse_plan(entity_id, raw, warnings)
        if plan is not None:
            rooms[entity_id] = plan

    einstellungen = einstellungen or {}
    settings = _parse_settings(einstellungen, warnings)

    absences: list[Absence] = []
    raw_absences = einstellungen.get("urlaube") or []
    if not isinstance(raw_absences, list):
        warnings.append("urlaube: not a list, ignored")
        raw_absences = []
    for index, raw in enumerate(raw_absences):
        try:
            absences.append(_parse_absence(index, raw, warnings))
        except (TypeError, ValueError) as err:
            warnings.append(f"absence {index}: skipped ({err})")

    order = _parse_order(einstellungen.get("reihenfolge") or [], warnings)

    parsed_overrides: dict[str, Override] = {}
    for entity_id, raw in (overrides or {}).items():
        try:
            parsed_overrides[entity_id] = _parse_override(raw)
        except (TypeError, ValueError) as err:
            warnings.append(f"override {entity_id}: skipped ({err})")

    data = HeizplanData(
        rooms=rooms,
        overrides=parsed_overrides,
        absences=absences,
        settings=settings,
        order=order,
    )
    return data, warnings


def _backup_object(text: str) -> dict[str, Any] | None:
    try:
        obj = json.loads(text)
    except ValueError:
        return None
    if isinstance(obj, dict) and isinstance(obj.get("plans"), dict):
        return obj
    return None


def parse_backup_log(text: str) -> dict[str, Any]:
    """Newest backup in the package's backup file (or a single export JSON).

    The package's script ``heizplan_sichern`` sends one JSON line per backup
    through a file notify entity, which appends it to the file (newest
    last). The file integration writes a header when the file is created
    (``Home Assistant notifications (Log started: <iso>)`` and a line of
    dashes) and, if enabled, prefixes each line with an ISO timestamp and a
    space. Like ``parseBackup`` of the card, the whole text is tried as one
    JSON object first; otherwise each line is read from its first ``{`` on,
    newest first. A backup is valid if it is an object with a ``plans``
    object.

    Raises ValueError if the text holds no valid backup.
    """
    whole = _backup_object(text.strip())
    if whole is not None:
        return whole
    for line in reversed(text.splitlines()):
        start = line.find("{")
        if start < 0:
            continue
        backup = _backup_object(line[start:])
        if backup is not None:
            return backup
    raise ValueError("no valid Heizplan backup found")


def from_legacy_backup(backup: Mapping[str, Any]) -> tuple[HeizplanData, list[str]]:
    """Convert a backup of the package (see :func:`parse_backup_log`).

    Backups contain plans and settings but no overrides. ``sicherung_letzte``
    is not taken over, like the card's import. Raises ValueError if
    ``plans`` is not an object.
    """
    plans = backup.get("plans")
    if not isinstance(plans, Mapping):
        raise ValueError("backup without plans")  # noqa: TRY004 - same error as parse_backup_log
    warnings: list[str] = []
    raw_settings = backup.get("einstellungen")
    einstellungen: dict[str, Any] = {}
    if isinstance(raw_settings, Mapping):
        einstellungen = {k: v for k, v in raw_settings.items() if k != "sicherung_letzte"}
    elif raw_settings is not None:
        warnings.append("einstellungen: not an object, ignored")
    data, more = from_legacy(plans, einstellungen, {})
    return data, warnings + more


# ---------------------------------------------------------------------------
# export
# ---------------------------------------------------------------------------


def _plan_to_legacy(plan: RoomPlan) -> dict[str, Any]:
    return {
        "enabled": plan.enabled,
        "days": [[s.to_dict() for s in day] for day in plan.days],
        "ausnahmen": {
            k.isoformat(): [s.to_dict() for s in v] for k, v in sorted(plan.exceptions.items())
        },
    }


def _settings_to_legacy(data: HeizplanData) -> dict[str, Any]:
    settings = data.settings
    out: dict[str, Any] = {}
    for f in fields(settings):
        key = _SETTINGS_OUT.get(f.name)
        if key is None:  # setting without counterpart in the package
            continue
        value = getattr(settings, f.name)
        out[key] = list(value) if isinstance(value, list) else value
    out[_NOTIFY_KEY] = settings.notify_action or next(iter(settings.notify_entities), "")
    out["abwesend_modus"] = _AWAY_MODES_OUT[settings.away_mode]
    out["override_modus"] = _OVERRIDE_MODES_OUT[settings.override_mode]
    out["sicherung_letzte"] = ""  # like the package's backup script
    out["urlaube"] = [
        {
            "id": a.id,
            "name": a.name,
            "von": a.start.strftime("%Y-%m-%dT%H:%M"),
            "bis": a.end.strftime("%Y-%m-%dT%H:%M"),
            "temp": a.temperature,
            "temps": dict(a.temperatures),
        }
        for a in data.absences
    ]
    out["reihenfolge"] = list(data.order)
    out["init"] = BACKUP_VERSION
    return out


def to_legacy_backup(data: HeizplanData, now: datetime | None = None) -> dict[str, Any]:
    """Backup JSON in the format of the package (``heizplan_backup: 5``).

    ``now`` is the timestamp written to ``zeit`` (default: current UTC time).
    Overrides are not part of the package's backup format.
    """
    stamp = now if now is not None else datetime.now(UTC)
    return {
        "heizplan_backup": BACKUP_VERSION,
        "zeit": stamp.isoformat(),
        "plans": {eid: _plan_to_legacy(plan) for eid, plan in data.rooms.items()},
        "einstellungen": _settings_to_legacy(data),
    }


def overrides_to_legacy(data: HeizplanData) -> dict[str, dict[str, str]]:
    """Overrides in the package's attribute format (``bis`` "" = unlimited)."""
    return {
        eid: {
            "seit": o.since.isoformat(),
            "bis": o.until.isoformat() if o.until else "",
            "art": _OVERRIDE_KINDS_OUT[o.kind],
        }
        for eid, o in data.overrides.items()
    }


__all__ = [
    "BACKUP_VERSION",
    "from_legacy",
    "from_legacy_backup",
    "overrides_to_legacy",
    "parse_backup_log",
    "to_legacy_backup",
]

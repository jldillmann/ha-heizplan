"""Conversion between the YAML package (5.x) and the integration's data model.

Pure Python, no Home Assistant imports.

* :func:`from_legacy` reads the attributes ``plans``, ``einstellungen`` and
  ``overrides`` of ``sensor.heizplan_speicher`` (or the same keys of a backup
  file) and returns a :class:`HeizplanData` plus a list of warnings for
  entries that were skipped or reset to their default.
* Backup files of the package (import and export) are in :mod:`.legacy_backup`.
"""

from __future__ import annotations

from collections.abc import Callable, Mapping
from datetime import date, datetime, time
import re
from typing import Any

from .models import Absence, HeizplanData, Override, OverrideKind, RoomPlan, Slot
from .settings import NOTIFY_ACTION_PREFIX, WEEKDAYS, AwayMode, OverrideMode, Settings, to_float

_HHMM = re.compile(r"^\d\d:\d\d$")

_AWAY_MODES: dict[str, AwayMode] = {
    "away": AwayMode.AWAY,
    "eco": AwayMode.ECO,
    "temp": AwayMode.TEMPERATURE,
    "temperatur": AwayMode.TEMPERATURE,
}
AWAY_MODE_NAMES: dict[AwayMode, str] = {  # integration -> package
    AwayMode.AWAY: "away",
    AwayMode.ECO: "eco",
    AwayMode.TEMPERATURE: "temp",
}
_OVERRIDE_MODES: dict[str, OverrideMode] = {
    "naechstes": OverrideMode.NEXT_SLOT,
    "dauer": OverrideMode.DURATION,
    "unbegrenzt": OverrideMode.UNLIMITED,
}
OVERRIDE_MODE_NAMES = {v: k for k, v in _OVERRIDE_MODES.items()}  # integration -> package
_OVERRIDE_KINDS: dict[str, OverrideKind] = {
    "manuell": OverrideKind.MANUAL,
    "boost": OverrideKind.BOOST,
}


def _persons(value: Any) -> Any:
    # the package ignores everything that is not a person entity
    if not isinstance(value, list):
        return value  # rejected by Settings.coerce
    return [p for p in value if isinstance(p, str) and p.startswith("person.")]


# Values of the package that differ from the integration's (before Settings.coerce).
_VALUE_MAPS: dict[str, Callable[[Any], Any]] = {
    "persons": _persons,
    "away_mode": lambda v: _AWAY_MODES[str(v)],
    "override_mode": lambda v: _OVERRIDE_MODES[str(v)],
}

# legacy key -> Settings field
_SETTINGS: dict[str, str] = {
    "anwesenheit_auto": "presence_auto",
    "personen": "persons",
    "abwesend_verzoegerung": "away_delay_minutes",
    "abwesend_modus": "away_mode",
    "abwesend_temperatur": "away_temperature",
    "urlaub_ende_bei_heimkehr": "absence_ends_on_return",
    "override_modus": "override_mode",
    "override_stunden": "override_hours",
    "vorheizen": "preheat",
    "vorheizen_sensor": "preheat_sensor",
    "vorheizen_richtung": "preheat_direction_sensor",
    "vorheizen_km": "preheat_km",
    "fenster_hinweis": "window_notice",
    "fenster_minuten": "window_minutes",
    "fenster_erinnern": "window_snooze_minutes",
    "aussen_entity": "outdoor_sensor",
    "fenster_aussen_max": "window_outdoor_max",
    "stoerung_hinweis": "outage_notice",
    "stoerung_minuten": "outage_minutes",
    "feiertage": "holidays",
    "feiertage_kalender": "holiday_calendar",
    "feiertage_wie": "holiday_weekday",
    "boost_minuten": "boost_minutes",
    "boost_temperatur": "boost_temperature",
    "sicherung": "backup",
    "sicherung_ziel": "backup_target",
}
SETTING_KEYS = {name: key for key, name in _SETTINGS.items()}  # Settings field -> package key
# One notification target in the package; Mobile App actions and notify
# entities are separate settings here (see Settings).
NOTIFY_KEY = "benachrichtigung"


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
    return Slot(start=time.fromisoformat(start), temperature=to_float(raw.get("temp")))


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
    return tuple(slots)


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
                temperatures[str(entity_id)] = to_float(value)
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
        temperature=16.0 if raw_temp is None else to_float(raw_temp),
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
    if value is None or value == "":
        return {}
    if not isinstance(value, str):
        raise TypeError(f"not a string: {value!r}")
    if value.startswith(NOTIFY_ACTION_PREFIX):
        return {"notify_action": Settings.coerce("notify_action", value, lenient=True)}
    return {"notify_entities": Settings.coerce("notify_entities", [value], lenient=True)}


def _parse_settings(raw: Mapping[str, Any], warnings: list[str]) -> Settings:
    values: dict[str, Any] = {}
    if NOTIFY_KEY in raw:
        try:
            values.update(_parse_notify(raw[NOTIFY_KEY]))
        except TypeError, ValueError:
            warnings.append(f"setting {NOTIFY_KEY}={raw[NOTIFY_KEY]!r} invalid, default used")
    for key, value in raw.items():
        if key not in _SETTINGS:
            continue  # urlaube, reihenfolge, init and unknown keys
        name = _SETTINGS[key]
        try:
            mapped = _VALUE_MAPS[name](value) if name in _VALUE_MAPS else value
            values[name] = Settings.coerce(name, mapped, lenient=True)
        except KeyError, ValueError:  # InvalidSettingError is a ValueError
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


__all__ = ["NOTIFY_KEY", "from_legacy"]

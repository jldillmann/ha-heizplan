"""Backup files of the YAML package (5.x): read and write.

Pure Python, no Home Assistant imports.

* :func:`parse_backup_log` finds the newest backup in the package's backup
  file, :func:`from_legacy_backup` converts it (via ``legacy.from_legacy``).
* :func:`to_legacy_backup` writes the package's backup JSON format
  (``{"heizplan_backup": 5, "zeit", "plans", "einstellungen"}``), so an export
  of the integration can be imported by the card of the package again.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import fields
from datetime import UTC, datetime
import json
from typing import Any

from .legacy import AWAY_MODE_NAMES, NOTIFY_KEY, OVERRIDE_MODE_NAMES, SETTING_KEYS, from_legacy
from .models import HeizplanData, RoomPlan

BACKUP_VERSION = 5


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

    Backups contain plans and settings but no overrides. Raises ValueError
    if ``plans`` is not an object.
    """
    plans = backup.get("plans")
    if not isinstance(plans, Mapping):
        raise ValueError("backup without plans")  # noqa: TRY004 - same error as parse_backup_log
    warnings: list[str] = []
    raw_settings = backup.get("einstellungen")
    einstellungen: dict[str, Any] = {}
    if isinstance(raw_settings, Mapping):
        einstellungen = dict(raw_settings)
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
        key = SETTING_KEYS.get(f.name)
        if key is None:  # setting without counterpart in the package
            continue
        value = getattr(settings, f.name)
        out[key] = list(value) if isinstance(value, list) else value
    out[NOTIFY_KEY] = settings.notify_action or next(iter(settings.notify_entities), "")
    out["abwesend_modus"] = AWAY_MODE_NAMES[settings.away_mode]
    out["override_modus"] = OVERRIDE_MODE_NAMES[settings.override_mode]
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


__all__ = ["BACKUP_VERSION", "from_legacy_backup", "parse_backup_log", "to_legacy_backup"]

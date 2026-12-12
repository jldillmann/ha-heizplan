"""Export and import formats (the ``export`` and ``import`` actions).

* **Native export** (:func:`export_payload`): the storage content with its
  schema version; :func:`from_export` migrates older versions
  (:func:`.store.migrate`) and refuses newer major versions.
* **Package format** (``heizplan_backup``): the YAML package's backup, from
  its log lines or its object (:mod:`.legacy_backup`). It has neither
  switches nor overrides, so those of the running installation are kept.

:func:`parse_import` accepts either and never returns half-read data: a typo
or an empty object must never wipe all plans.
"""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from homeassistant.exceptions import ServiceValidationError

from .const import STORAGE_MINOR_VERSION, STORAGE_VERSION
from .legacy_backup import from_legacy_backup, parse_backup_log
from .models import HeizplanData
from .runtime import service_error
from .store import migrate

FORMAT_NATIVE = "native"
FORMAT_LEGACY = "legacy"  # backup format of the YAML package
VERSION_KEY = "version"
MINOR_VERSION_KEY = "minor_version"
DATA_KEY = "data"

LEGACY_BACKUP_KEY = "heizplan_backup"
LEGACY_PLANS_KEY = "plans"
ROOMS_KEY = "rooms"

# Runtime state of presence detection: only valid for this installation's
# persons right now, so neither exported nor imported.
PRESENCE_STATE_KEYS = ("presence_home", "presence_changed_at")


def export_payload(data: HeizplanData) -> dict[str, Any]:
    """Export with its schema version; ``import`` migrates older versions."""
    content = {k: v for k, v in data.to_dict().items() if k not in PRESENCE_STATE_KEYS}
    return {
        "version": STORAGE_VERSION,
        "minor_version": STORAGE_MINOR_VERSION,
        "data": content,
    }


def from_export(raw: Mapping[str, Any]) -> HeizplanData:
    """An export of this integration; without version it is treated as 1.1."""
    major, minor, content = 1, 1, raw
    if VERSION_KEY in raw:
        major, minor = int(raw[VERSION_KEY]), int(raw.get(MINOR_VERSION_KEY, 1))
        if major > STORAGE_VERSION:
            raise service_error("import_newer_version", version=f"{major}.{minor}")
        inner = raw.get(DATA_KEY)
        if not isinstance(inner, Mapping):
            raise service_error("import_no_rooms")
        content = inner
    # A typo or an empty object must never wipe all plans.
    if ROOMS_KEY not in content:
        raise service_error("import_no_rooms")
    return HeizplanData.from_dict(migrate(major, minor, dict(content)))


def from_backup(raw: Mapping[str, Any], current: HeizplanData) -> tuple[HeizplanData, list[str]]:
    """A backup of the YAML package; it has neither switches nor overrides: keep ours."""
    if LEGACY_PLANS_KEY not in raw:
        raise service_error("import_no_rooms")
    data, warnings = from_legacy_backup(raw)
    data.carry_over_state(current)
    return data, warnings


def parse_import(
    data: Mapping[str, Any] | None, text: str | None, current: HeizplanData
) -> tuple[HeizplanData, list[str]]:
    """Data to import from an object or from the text of a backup log.

    Returns the data and the warnings about skipped entries; raises a
    translated validation error when it cannot be read.
    """
    try:
        raw: Mapping[str, Any] = data if data is not None else parse_backup_log(text or "")
        if LEGACY_BACKUP_KEY in raw:
            return from_backup(raw, current)
        return from_export(raw), []
    except ServiceValidationError:
        raise
    except (AttributeError, KeyError, TypeError, ValueError) as err:
        raise service_error("invalid_import", error=str(err)) from err

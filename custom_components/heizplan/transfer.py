"""Export and import format (the ``export``, ``import`` and ``backup`` actions).

The export is the storage content with its schema version
(:func:`export_payload`); :func:`parse_import` migrates older versions
(:func:`.store.migrate`) and refuses newer major versions. It never returns
half-read data: a typo or an empty object must never wipe all plans.
"""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from homeassistant.exceptions import ServiceValidationError

from .const import CLIMATE_DOMAIN, STORAGE_MINOR_VERSION, STORAGE_VERSION
from .models import HeizplanData
from .runtime import service_error
from .store import migrate

VERSION_KEY = "version"
MINOR_VERSION_KEY = "minor_version"
DATA_KEY = "data"
ROOMS_KEY = "rooms"
# Runtime state: not part of a backup (see :func:`export_payload`).
STATE_KEYS = ("overrides", "active", "away", "away_source", "away_since")


def export_payload(data: HeizplanData, *, state: bool = True) -> dict[str, Any]:
    """Export with its schema version; ``import`` migrates older versions.

    ``state=False`` leaves out the switches, away state and overrides (backups).
    """
    content = data.to_dict()
    if not state:
        for key in STATE_KEYS:
            del content[key]
    return {
        VERSION_KEY: STORAGE_VERSION,
        MINOR_VERSION_KEY: STORAGE_MINOR_VERSION,
        DATA_KEY: content,
    }


def parse_import(raw: Mapping[str, Any]) -> tuple[HeizplanData, bool]:
    """Data to import from an export and whether it carries the runtime state.

    Without state (a backup line) the caller keeps the live switches, away
    state and overrides (:meth:`.models.HeizplanData.keep_state_of`). Raises a
    translated validation error; an object without ``version`` is rejected.
    """
    try:
        if VERSION_KEY not in raw:
            raise service_error("import_no_version")
        major, minor = int(raw[VERSION_KEY]), int(raw.get(MINOR_VERSION_KEY, 1))
        if major > STORAGE_VERSION:
            raise service_error("import_newer_version", version=f"{major}.{minor}")
        content = raw.get(DATA_KEY)
        if not isinstance(content, Mapping):
            raise service_error("import_no_rooms")
        # A typo or an empty object must never wipe all plans.
        if ROOMS_KEY not in content:
            raise service_error("import_no_rooms")
        rooms = content[ROOMS_KEY]
        if not isinstance(rooms, Mapping) or any(
            not str(room).startswith(f"{CLIMATE_DOMAIN}.") for room in rooms
        ):
            raise service_error("invalid_import", error="Räume müssen Thermostate (climate.*) sein")
        has_state = any(key in content for key in STATE_KEYS)
        return HeizplanData.from_dict(migrate(major, minor, dict(content))), has_state
    except ServiceValidationError:
        raise
    except (AttributeError, KeyError, TypeError, ValueError) as err:
        raise service_error("invalid_import", error=str(err)) from err

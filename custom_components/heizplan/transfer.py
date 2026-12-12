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

from .const import STORAGE_MINOR_VERSION, STORAGE_VERSION
from .models import HeizplanData
from .runtime import service_error
from .store import migrate

VERSION_KEY = "version"
MINOR_VERSION_KEY = "minor_version"
DATA_KEY = "data"
ROOMS_KEY = "rooms"


def export_payload(data: HeizplanData) -> dict[str, Any]:
    """Export with its schema version; ``import`` migrates older versions."""
    return {
        "version": STORAGE_VERSION,
        "minor_version": STORAGE_MINOR_VERSION,
        "data": data.to_dict(),
    }


def parse_import(raw: Mapping[str, Any]) -> HeizplanData:
    """Data to import from an export; raises a translated validation error.

    An object without ``version`` is treated as the storage content of 1.1.
    """
    try:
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
    except ServiceValidationError:
        raise
    except (AttributeError, KeyError, TypeError, ValueError) as err:
        raise service_error("invalid_import", error=str(err)) from err

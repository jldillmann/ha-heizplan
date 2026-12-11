"""Persistence of the Heizplan data in ``.storage/heizplan``."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import STORAGE_KEY, STORAGE_MINOR_VERSION, STORAGE_VERSION
from .models import HeizplanData


def migrate(major: int, minor: int, old_data: dict[str, Any]) -> dict[str, Any]:
    """Bring data of schema ``major.minor`` to the current schema.

    Used for the storage file and for imported exports. Minor versions are
    backwards compatible (new keys get their defaults in
    ``HeizplanData.from_dict``). Add a branch here for every schema change.
    A newer major version never gets here (Store and the import reject it).
    """
    data = dict(old_data)
    if major == 1 and minor < 2:
        # 1.2: master switch and away state moved from the package's
        # input_booleans into the storage file.
        data.setdefault("active", True)
        data.setdefault("away", False)
    settings = data.get("settings")
    if major == 1 and minor < 3 and isinstance(settings, dict):
        # 1.3: the time of the last backup is runtime state, not a setting.
        data["settings"] = {k: v for k, v in settings.items() if k != "backup_last"}
    overrides = data.get("overrides")
    if major == 1 and minor < 4 and isinstance(overrides, dict):
        # 1.4: a boost keeps the temperature asked for (applied after a restart
        # or once the YAML package no longer blocks control).
        data["overrides"] = {
            e: {"temperature": None, **o} if isinstance(o, dict) else o
            for e, o in overrides.items()
        }
    if major == 1 and minor < 5:
        # 1.5: who set the away state last and when, and whether anyone is at
        # home since when (presence detection). Before, only the switch
        # (or an import) could set it: manual, time unknown.
        data.setdefault("away_source", "manual" if data.get("away") else None)
        data.setdefault("away_since", None)
        data.setdefault("presence_home", None)  # anyone at home ...
        data.setdefault("presence_changed_at", None)  # ... since
    return data


class HeizplanStore(Store[dict[str, Any]]):
    """Versioned store holding :class:`HeizplanData`.

    Writing is plain :class:`Store`: the coordinator uses ``async_delay_save``
    (Home Assistant writes a pending save on shutdown) and ``async_save``
    on unload.
    """

    def __init__(self, hass: HomeAssistant) -> None:
        super().__init__(
            hass,
            STORAGE_VERSION,
            STORAGE_KEY,
            minor_version=STORAGE_MINOR_VERSION,
            atomic_writes=True,
        )

    async def _async_migrate_func(
        self,
        old_major_version: int,
        old_minor_version: int,
        old_data: dict[str, Any],
    ) -> dict[str, Any]:
        """Migrate stored data to the current schema version (see :func:`migrate`)."""
        return migrate(old_major_version, old_minor_version, old_data)

    async def async_load_data(self) -> HeizplanData:
        """Load the stored data, or return empty defaults on first start."""
        raw = await self.async_load()
        if raw is None:
            return HeizplanData()
        return HeizplanData.from_dict(raw)

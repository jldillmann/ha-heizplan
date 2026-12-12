"""Persistence of the Heizplan data in ``.storage/heizplan``."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import PRESENCE_STORAGE_KEY, STORAGE_KEY, STORAGE_MINOR_VERSION, STORAGE_VERSION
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
    if major == 1 and minor < 6:
        # 1.6: whether anyone is at home (presence detection) is runtime state
        # of this installation's persons: its own store, never exported.
        data.pop("presence_home", None)
        data.pop("presence_changed_at", None)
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


@dataclass(frozen=True, slots=True)
class PresenceState:
    """Whether anyone is at home (presence detection) and since when (aware).

    Survives a restart of Home Assistant, which resets the persons'
    ``last_changed``. It belongs to this installation's persons right now, so
    it is stored apart from the data and never exported or imported.
    """

    home: bool | None = None
    changed_at: datetime | None = None

    @classmethod
    def from_dict(cls, raw: dict[str, Any]) -> PresenceState:
        """Read the stored state; anything unreadable is "unknown"."""
        home, changed = raw.get("home"), raw.get("changed_at")
        parsed = dt_util.parse_datetime(changed) if isinstance(changed, str) else None
        if not isinstance(home, bool) or parsed is None or parsed.tzinfo is None:
            return cls()
        return cls(home=home, changed_at=parsed)

    def to_dict(self) -> dict[str, Any]:
        return {
            "home": self.home,
            "changed_at": self.changed_at.isoformat() if self.changed_at else None,
        }


class PresenceStore(Store[dict[str, Any]]):
    """``.storage/heizplan.presence``: the :class:`PresenceState`."""

    def __init__(self, hass: HomeAssistant) -> None:
        super().__init__(hass, 1, PRESENCE_STORAGE_KEY, atomic_writes=True)

    async def async_load_state(self) -> PresenceState:
        """The stored state (unknown on first start)."""
        raw = await self.async_load()
        return PresenceState.from_dict(raw) if isinstance(raw, dict) else PresenceState()

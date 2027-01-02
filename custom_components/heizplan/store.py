"""Persistence of the Heizplan data in ``.storage/heizplan``."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import (
    PRESENCE_STORAGE_KEY,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)
from .models import HeizplanData
from .settings import SETTING_BOUNDS, Settings


def migrate(major: int, minor: int, old_data: dict[str, Any]) -> dict[str, Any]:
    """Bring data of schema ``major.minor`` to the current schema.

    Used for the storage file and for imported exports. Minor versions are
    backwards compatible (new keys get their defaults in
    ``HeizplanData.from_dict``). Add a branch here for every schema change
    and raise ``STORAGE_MINOR_VERSION``. A newer major version never gets
    here (Store and the import reject it).

    Schema 1.6 is the baseline: data of 1.1 to 1.6 is passed through (keys
    that are missing get their defaults in ``HeizplanData.from_dict``, unknown
    ones are ignored). 1.7 only adds the setting ``boiler_notice``.
    """
    return dict(old_data)


def _settings_clamped(stored: dict[str, Any], settings: Settings) -> bool:
    """Whether loading moved a stored number into its bounds (see ``Settings.from_dict``)."""
    loaded = settings.to_dict()
    return any(
        name in loaded and not isinstance(value, bool) and value != loaded[name]
        for name, value in stored.items()
        if name in SETTING_BOUNDS and isinstance(value, int | float)
    )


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
        self.clamped_on_load = False  # the last load moved a stored number into its bounds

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
        self.clamped_on_load = False
        raw = await self.async_load()
        if raw is None:
            return HeizplanData()
        data = HeizplanData.from_dict(raw)
        # The coordinator saves the moved values (one save path), or the warning would
        # repeat on every start.
        self.clamped_on_load = _settings_clamped(raw.get("settings") or {}, data.settings)
        return data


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


class HeatSourceStore(Store[dict[str, Any]]):
    """``.storage/heizplan.gas``, ``heizplan.boiler_days`` and ``heizplan.boiler_block``: they
    belong to this boiler and gas meter, so they are never exported or imported."""

    def __init__(self, hass: HomeAssistant, key: str) -> None:
        super().__init__(hass, 1, key, atomic_writes=True)
        # where an unreadable content is set aside
        self.damaged: Store[dict[str, Any]] = Store(hass, 1, f"{key}_damaged")

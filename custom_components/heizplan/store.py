"""Persistence of the Heizplan data in ``.storage/heizplan``."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .const import SAVE_DELAY, STORAGE_KEY, STORAGE_MINOR_VERSION, STORAGE_VERSION
from .models import HeizplanData


class HeizplanStore(Store[dict[str, Any]]):
    """Versioned store holding :class:`HeizplanData`.

    Changes are written with a short delay (``SAVE_DELAY``). Home Assistant
    writes pending data on shutdown (final write event); on unload the
    integration calls :meth:`async_flush`.
    """

    def __init__(self, hass: HomeAssistant) -> None:
        super().__init__(
            hass,
            STORAGE_VERSION,
            STORAGE_KEY,
            minor_version=STORAGE_MINOR_VERSION,
            atomic_writes=True,
        )
        self._latest: HeizplanData | None = None
        self._dirty = False

    async def _async_migrate_func(
        self,
        old_major_version: int,
        old_minor_version: int,
        old_data: dict[str, Any],
    ) -> dict[str, Any]:
        """Migrate stored data to the current schema version.

        Minor versions are backwards compatible (new keys get their defaults in
        ``HeizplanData.from_dict``). Add a branch here for every schema change.
        """
        if old_major_version > STORAGE_VERSION:
            raise NotImplementedError(
                f"storage version {old_major_version} is newer than supported {STORAGE_VERSION}"
            )
        data = dict(old_data)
        if old_major_version == 1 and old_minor_version < 2:
            # 1.2: master switch and away state moved from the package's
            # input_booleans into the storage file.
            data.setdefault("active", True)
            data.setdefault("away", False)
        settings = data.get("settings")
        if old_major_version == 1 and old_minor_version < 3 and isinstance(settings, dict):
            # 1.3: the time of the last backup is runtime state, not a setting.
            data["settings"] = {k: v for k, v in settings.items() if k != "backup_last"}
        return data

    async def async_load_data(self) -> HeizplanData:
        """Load the stored data, or return empty defaults on first start."""
        raw = await self.async_load()
        if raw is None:
            return HeizplanData()
        return HeizplanData.from_dict(raw)

    @callback
    def async_schedule_save(self, data: HeizplanData) -> None:
        """Write ``data`` after ``SAVE_DELAY`` seconds (coalescing changes)."""
        self._latest = data
        self._dirty = True
        self.async_delay_save(self._serialize_latest, SAVE_DELAY)

    async def async_save_data(self, data: HeizplanData) -> None:
        """Write ``data`` immediately."""
        self._latest = data
        self._dirty = False
        await self.async_save(data.to_dict())

    async def async_flush(self) -> None:
        """Write a pending delayed save immediately, if there is one."""
        if self._dirty and self._latest is not None:
            await self.async_save_data(self._latest)

    @property
    def save_pending(self) -> bool:
        """Return True while a delayed save has not been written yet."""
        return self._dirty

    @callback
    def _serialize_latest(self) -> dict[str, Any]:
        """Serialize the latest data when the delayed write fires."""
        assert self._latest is not None  # set by async_schedule_save
        self._dirty = False
        return self._latest.to_dict()

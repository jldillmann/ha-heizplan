"""Backup file: the package's backup format, written through a file notify entity.

Same behaviour as the package's ``heizplan_sichern`` script: all plans and
settings are appended as one JSON line (``heizplan_backup: 5``) to the file of
a ``notify`` entity of the File integration (``Settings.backup_target``);
empty plans are never backed up. The line is read again by ``heizplan.import``
(newest line wins) and by the package's card.

* On demand: the action ``heizplan.backup`` (and the card's button).
* Daily at :data:`BACKUP_TIME` local time while ``Settings.backup`` is on
  (control mode only; in observe mode the package writes its own backups).
* A repair issue appears while the backup is on but the target is missing.
"""

from __future__ import annotations

import asyncio
from datetime import datetime
import json
import logging
from typing import TYPE_CHECKING

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_track_time_change
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from .const import DOMAIN, ISSUE_BACKUP_TARGET_MISSING
from .legacy_backup import to_legacy_backup
from .runtime import ChangeKind

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

_LOGGER = logging.getLogger(__name__)

BACKUP_HOUR = 3
BACKUP_MINUTE = 17  # like the package
NOTIFY_TIMEOUT = 30  # seconds


def _error(key: str) -> ServiceValidationError:
    return ServiceValidationError(translation_domain=DOMAIN, translation_key=key)


class BackupWriter:
    """Writes the backup line; owns the daily timer and the repair issue."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        self.coordinator = coordinator
        self.hass: HomeAssistant = coordinator.hass
        self.last: datetime | None = None  # last successful backup (runtime state)
        self._unsubs: list[CALLBACK_TYPE] = []

    async def async_start(self) -> None:
        """Arm the daily timer; check the target once Home Assistant runs."""
        self._unsubs.append(
            async_track_time_change(
                self.hass, self._async_on_daily, hour=BACKUP_HOUR, minute=BACKUP_MINUTE, second=0
            )
        )
        self._unsubs.append(
            self.coordinator.async_add_listener(self._on_settings, ChangeKind.SETTINGS)
        )
        self._unsubs.append(async_at_started(self.hass, self._on_started))

    @callback
    def async_stop(self) -> None:
        """Cancel the timer and listeners."""
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()

    @callback
    def _on_started(self, _hass: HomeAssistant) -> None:
        self.check()

    @callback
    def _on_settings(self, _kind: ChangeKind) -> None:
        self.check()

    # ------------------------------------------------------------------
    # target and repair
    # ------------------------------------------------------------------

    def _target_exists(self, target: str) -> bool:
        if not target.startswith("notify."):
            return False
        entry = er.async_get(self.hass).async_get(target)
        if entry is not None:
            return entry.disabled_by is None
        return self.hass.states.get(target) is not None

    @callback
    def check(self) -> None:
        """Create or remove the repair issue for a missing backup target."""
        settings = self.coordinator.data.settings
        if settings.backup and not self._target_exists(settings.backup_target):
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                ISSUE_BACKUP_TARGET_MISSING,
                is_fixable=False,
                severity=ir.IssueSeverity.WARNING,
                translation_key=ISSUE_BACKUP_TARGET_MISSING,
            )
        else:
            ir.async_delete_issue(self.hass, DOMAIN, ISSUE_BACKUP_TARGET_MISSING)

    # ------------------------------------------------------------------
    # writing
    # ------------------------------------------------------------------

    @callback
    def _async_on_daily(self, _now: datetime) -> None:
        coordinator = self.coordinator
        if not coordinator.data.settings.backup or not coordinator.writer.controls:
            return
        coordinator.entry.async_create_task(self.hass, self._async_daily(), "heizplan_backup")

    async def _async_daily(self) -> None:
        try:
            await self.async_backup(trigger="daily")
        except HomeAssistantError as err:
            _LOGGER.warning("Heizplan: daily backup failed: %s", err)

    async def async_backup(self, *, trigger: str = "action") -> int:
        """Append one backup line to the target file; returns the number of plans.

        Raises :class:`ServiceValidationError` without a usable target or
        plans, :class:`HomeAssistantError` if the notify call fails.
        """
        coordinator = self.coordinator
        data = coordinator.data
        target = data.settings.backup_target
        self.check()
        if not self._target_exists(target):
            raise _error("backup_no_target")
        if not data.rooms:
            raise _error("backup_no_plans")
        line = json.dumps(
            to_legacy_backup(data, dt_util.now()), ensure_ascii=False, separators=(",", ":")
        )
        try:
            async with asyncio.timeout(NOTIFY_TIMEOUT):
                await self.hass.services.async_call(
                    "notify", "send_message", {"entity_id": target, "message": line}, blocking=True
                )
        except TimeoutError as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN, translation_key="backup_failed"
            ) from err
        self.last = dt_util.utcnow()
        coordinator.history.add(None, "backup", trigger=trigger, rooms=len(data.rooms))
        coordinator.notify(ChangeKind.SETTINGS)
        return len(data.rooms)

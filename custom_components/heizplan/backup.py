"""Backup file: the package's backup format, written through a file notify entity.

Same behaviour as the package's ``heizplan_sichern`` script and its automatic
backup: all plans and settings are appended as one JSON line
(``heizplan_backup: 5``) to the file of a ``notify`` entity of the File
integration (``Settings.backup_target``); empty plans are never backed up. The
line is read again by ``heizplan.import`` (newest line wins) and by the
package's card.

* On demand: the action ``heizplan.backup`` (and the card's button), control
  mode only.
* While ``Settings.backup`` is on (control mode only; in observe mode the
  package writes its own backups): :data:`QUIET_SECONDS` after the last change
  of plans, exceptions, absences or settings, and daily at :data:`BACKUP_HOUR`
  :data:`BACKUP_MINUTE` local time. A line is only written if the content
  (everything but the time stamp) differs from the last line written.
* Repair issues while the backup is on and the target is missing, or while the
  package's own backup automation is still on (two writers).
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from datetime import datetime
import json
import logging
from typing import TYPE_CHECKING

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_call_later, async_track_time_change
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from .const import (
    DOMAIN,
    ISSUE_BACKUP_TARGET_MISSING,
    ISSUE_LEGACY_BACKUP_ACTIVE,
    LEGACY_BACKUP_AUTOMATION_ID,
)
from .legacy_automations import active_legacy_automations
from .legacy_backup import to_legacy_backup
from .runtime import ChangeKind

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

_LOGGER = logging.getLogger(__name__)

BACKUP_HOUR = 3
BACKUP_MINUTE = 17  # like the package
QUIET_SECONDS = 120  # like the package: 2 minutes without change
NOTIFY_TIMEOUT = 30  # seconds
# Changes of what the backup contains (not: switches, away state, overrides).
CONTENT_CHANGES = ChangeKind.ROOMS | ChangeKind.SETTINGS


def _error(key: str) -> ServiceValidationError:
    return ServiceValidationError(translation_domain=DOMAIN, translation_key=key)


class BackupWriter:
    """Writes the backup line; owns the timers and the repair issues."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        self.coordinator = coordinator
        self.hass: HomeAssistant = coordinator.hass
        self.last: datetime | None = None  # last successful backup (runtime state)
        self._written: str | None = None  # content of the last line written
        self._known = ""  # content at the start: what the file may already hold
        self._unsubs: list[CALLBACK_TYPE] = []
        self._unsub_quiet: CALLBACK_TYPE | None = None

    async def async_start(self) -> None:
        """Arm the daily timer; follow the changes; check the target once Home Assistant runs."""
        self._known = self._content()
        self._unsubs.append(
            async_track_time_change(
                self.hass, self._async_on_daily, hour=BACKUP_HOUR, minute=BACKUP_MINUTE, second=0
            )
        )
        self._unsubs.append(self.coordinator.async_add_listener(self._on_change, CONTENT_CHANGES))
        self._unsubs.append(async_at_started(self.hass, self._on_started))

    @callback
    def async_stop(self) -> None:
        """Cancel the timers and listeners."""
        self._cancel_quiet()
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()

    @property
    def enabled(self) -> bool:
        """Automatic backups run: control mode and the setting on."""
        return self.coordinator.writer.controls and self.coordinator.data.settings.backup

    def _reference(self) -> str:
        """What the file holds as far as we know: the last line written, else the start."""
        return self._written if self._written is not None else self._known

    def _content(self) -> str:
        """The backup without its time stamp (what decides whether a line is new)."""
        backup = to_legacy_backup(self.coordinator.data)
        backup.pop("zeit")
        return json.dumps(backup, ensure_ascii=False, sort_keys=True, separators=(",", ":"))

    # ------------------------------------------------------------------
    # target and repairs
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
        """Create or remove the repair issues (control mode with the backup on only)."""
        enabled = self.enabled
        missing = enabled and not self._target_exists(self.coordinator.data.settings.backup_target)
        self._issue(ISSUE_BACKUP_TARGET_MISSING, missing)
        duplicate = enabled and bool(
            active_legacy_automations(self.hass, (LEGACY_BACKUP_AUTOMATION_ID,))
        )
        self._issue(ISSUE_LEGACY_BACKUP_ACTIVE, duplicate)

    def _issue(self, key: str, active: bool) -> None:
        if not active:
            ir.async_delete_issue(self.hass, DOMAIN, key)
            return
        ir.async_create_issue(
            self.hass,
            DOMAIN,
            key,
            is_fixable=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key=key,
        )

    @callback
    def _on_started(self, _hass: HomeAssistant) -> None:
        self.check()

    # ------------------------------------------------------------------
    # timers
    # ------------------------------------------------------------------

    def _cancel_quiet(self) -> None:
        if self._unsub_quiet is not None:
            self._unsub_quiet()
            self._unsub_quiet = None

    @callback
    def _on_change(self, _kind: ChangeKind) -> None:
        """Plans, exceptions, absences or settings changed: re-arm the quiet timer."""
        self.check()
        if not self.enabled:
            self._cancel_quiet()
            return
        # The notification after the start (or one that changes nothing the
        # backup holds) must not cause a write.
        if self._content() == self._reference():
            return
        self._cancel_quiet()
        self._unsub_quiet = async_call_later(self.hass, QUIET_SECONDS, self._async_on_quiet)

    @callback
    def _async_on_quiet(self, _now: datetime) -> None:
        self._unsub_quiet = None
        self._run("quiet", skip_if=self._reference)

    @callback
    def _async_on_daily(self, _now: datetime) -> None:
        # the first run after a restart writes: the file may be older than the data
        self._run("daily", skip_if=lambda: self._written)

    def _run(self, trigger: str, *, skip_if: Callable[[], str | None]) -> None:
        if not self.enabled:
            return
        self.coordinator.entry.async_create_task(
            self.hass, self._async_scheduled(trigger, skip_if), "heizplan_backup"
        )

    async def _async_scheduled(self, trigger: str, skip_if: Callable[[], str | None]) -> None:
        if self._content() == skip_if():
            return
        try:
            await self.async_backup(trigger=trigger)
        except HomeAssistantError as err:
            _LOGGER.warning("Heizplan: %s backup failed: %s", trigger, err)

    # ------------------------------------------------------------------
    # writing
    # ------------------------------------------------------------------

    async def async_backup(self, *, trigger: str = "action") -> int:
        """Append one backup line to the target file; returns the number of plans.

        Raises :class:`ServiceValidationError` in observe mode or without a
        usable target or plans, :class:`HomeAssistantError` if the notify call
        fails.
        """
        coordinator = self.coordinator
        data = coordinator.data
        if not coordinator.writer.controls:
            raise _error("backup_observe_mode")
        target = data.settings.backup_target
        self.check()
        if not self._target_exists(target):
            raise _error("backup_no_target")
        if not data.rooms:
            raise _error("backup_no_plans")
        content = self._content()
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
        self._written = content
        self.last = dt_util.utcnow()
        coordinator.history.add(None, "backup", trigger=trigger, rooms=len(data.rooms))
        # only the card's "last backup" changes; not a content change, so no new backup
        coordinator.notify(ChangeKind.STATE)
        return len(data.rooms)

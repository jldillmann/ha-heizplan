"""Backup file: the versioned export, written through a file notify entity.

Plans, exceptions, absences, settings and the room order are appended as one
JSON line (the export of :func:`.transfer.export_payload` without the
switches and overrides) to the file of a ``notify`` entity of the File
integration (``Settings.backup_target``); empty plans are never backed up.
The object of a line can be given to ``heizplan.import``.

* On demand: the action ``heizplan.backup`` (and the card's button).
* While ``Settings.backup`` is on: :data:`QUIET_SECONDS` after the last change
  of plans, exceptions, absences or settings, and daily at :data:`BACKUP_HOUR`
  :data:`BACKUP_MINUTE` local time. A line is only written if the content
  differs from the last line written.
* A repair issue while the backup is on and the target is missing.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from datetime import datetime, timedelta
import json
import logging
from typing import TYPE_CHECKING

from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_time_change
from homeassistant.util import dt as dt_util

from .const import DOMAIN, ISSUE_BACKUP_TARGET_MISSING
from .issues import set_issue
from .runtime import ChangeKind, ComponentBase, service_error
from .transfer import export_payload

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

_LOGGER = logging.getLogger(__name__)

BACKUP_HOUR = 3
BACKUP_MINUTE = 17
QUIET_SECONDS = 120  # 2 minutes without change
NOTIFY_TIMEOUT = 30  # seconds
# Changes of what the backup contains (not: switches, away state, overrides).
CONTENT_CHANGES = ChangeKind.ROOMS | ChangeKind.SETTINGS
# Runtime state that is not part of a backup.
STATE_KEYS = ("overrides", "active", "away", "away_source", "away_since")


class BackupWriter(ComponentBase):
    """Writes the backup line; owns the timers and the repair issues."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self.last: datetime | None = None  # last successful backup (runtime state)
        self._written: str | None = None  # content of the last line written
        self._known = ""  # content at the start: what the file may already hold
        self._quiet = self.timer(self._async_on_quiet)

    def on_start(self) -> None:
        """Arm the daily timer and follow the changes."""
        self._known = self._content()
        self.track(
            async_track_time_change(
                self.hass, self._async_on_daily, hour=BACKUP_HOUR, minute=BACKUP_MINUTE, second=0
            )
        )
        self.track(self.coordinator.async_add_listener(self._on_change, CONTENT_CHANGES))

    @property
    def enabled(self) -> bool:
        """Automatic backups run: the setting is on."""
        return self.coordinator.data.settings.backup

    def _reference(self) -> str:
        """What the file holds as far as we know: the last line written, else the start."""
        return self._written if self._written is not None else self._known

    def _content(self) -> str:
        """The line to write (what also decides whether a line is new)."""
        payload = export_payload(self.coordinator.data)
        for key in STATE_KEYS:
            del payload["data"][key]
        return json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":"))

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
        """Create or remove the repair issue (only while the backup is on)."""
        missing = self.enabled and not self._target_exists(
            self.coordinator.data.settings.backup_target
        )
        set_issue(self.hass, ISSUE_BACKUP_TARGET_MISSING, missing)

    def on_started(self) -> None:
        self.check()

    # ------------------------------------------------------------------
    # timers
    # ------------------------------------------------------------------

    @callback
    def _on_change(self, _kind: ChangeKind) -> None:
        """Plans, exceptions, absences or settings changed: re-arm the quiet timer."""
        self.check()
        if not self.enabled:
            self._quiet.cancel()
            return
        # The notification after the start (or one that changes nothing the
        # backup holds) must not cause a write.
        if self._content() == self._reference():
            return
        self._quiet.after(timedelta(seconds=QUIET_SECONDS))

    @callback
    def _async_on_quiet(self, _now: datetime) -> None:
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

        Raises :class:`ServiceValidationError` without a usable target or
        plans, :class:`HomeAssistantError` if the notify call
        fails.
        """
        coordinator = self.coordinator
        data = coordinator.data
        target = data.settings.backup_target
        self.check()
        if not self._target_exists(target):
            raise service_error("backup_no_target")
        if not data.rooms:
            raise service_error("backup_no_plans")
        line = self._content()
        try:
            async with asyncio.timeout(NOTIFY_TIMEOUT):
                await self.hass.services.async_call(
                    "notify", "send_message", {"entity_id": target, "message": line}, blocking=True
                )
        except TimeoutError as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN, translation_key="backup_failed"
            ) from err
        self._written = line
        self.last = dt_util.utcnow()
        coordinator.history.add(None, "backup", trigger=trigger, rooms=len(data.rooms))
        # only the card's "last backup" changes; not a content change, so no new backup
        coordinator.notify(ChangeKind.STATE)
        return len(data.rooms)

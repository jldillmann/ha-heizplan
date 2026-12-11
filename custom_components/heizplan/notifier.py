"""Sending notifications (used by :mod:`.notifications`).

Two kinds of targets, both optional (see the Mobile App's two ``notify``
names):

* ``Settings.notify_action`` - a ``notify.mobile_app_<device>`` action,
  called directly. Only this one gets ``data`` (``tag``, ``group``, action
  buttons) and can remove a notification again (``clear_notification``).
* ``Settings.notify_entities`` - ``notify.*`` entities, used through
  ``notify.send_message`` (title and message only).

An action that does not exist or a notify entity that is missing is reported
as a repair issue. In observe mode nothing is sent (the YAML package sends
its own notifications); what would be sent is logged.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
import voluptuous as vol

from .const import DOMAIN, ISSUE_NOTIFY_ACTION_MISSING, ISSUE_NOTIFY_ENTITY_MISSING

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

    from .coordinator import HeizplanCoordinator
    from .settings import Settings

_LOGGER = logging.getLogger(__name__)

NOTIFY_DOMAIN = "notify"
SERVICE_SEND_MESSAGE = "send_message"
CLEAR_NOTIFICATION = "clear_notification"
GROUP = "heizplan"
NOTIFY_TIMEOUT = 30  # seconds per notify call


@dataclass(frozen=True, slots=True)
class Notice:
    """One notification; ``data`` only goes to the Mobile App action."""

    entity_id: str  # thermostat the notice is about
    kind: str  # "window", "outage", "outage_cleared"
    title: str
    message: str
    tag: str
    actions: list[dict[str, str]] = field(default_factory=list)
    to_action: bool = True  # send to the Mobile App action

    def action_data(self) -> dict[str, Any]:
        data: dict[str, Any] = {"tag": self.tag, "group": GROUP}
        if self.actions:
            data["actions"] = self.actions
        return data


class Notifier:
    """Sends notices to the configured targets; owns their repair issues."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        self.coordinator = coordinator
        self.hass: HomeAssistant = coordinator.hass

    @property
    def settings(self) -> Settings:
        """Settings in use (observe mode: the package's, like the decisions)."""
        return self.coordinator.decision_inputs().data.settings

    # ------------------------------------------------------------------
    # repairs
    # ------------------------------------------------------------------

    def _action_exists(self, action: str) -> bool:
        return self.hass.services.has_service(NOTIFY_DOMAIN, action.removeprefix("notify."))

    def _entity_exists(self, entity_id: str) -> bool:
        """A notify entity that exists and is enabled."""
        entry = er.async_get(self.hass).async_get(entity_id)
        if entry is not None:
            return entry.disabled_by is None
        return self.hass.states.get(entity_id) is not None

    def check(self) -> None:
        """Create or remove the repair issues of the notification targets."""
        action = self.settings.notify_action
        self._issue(
            ISSUE_NOTIFY_ACTION_MISSING,
            bool(action) and not self._action_exists(action),
            {"action": action},
        )
        missing = [e for e in self.settings.notify_entities if not self._entity_exists(e)]
        self._issue(ISSUE_NOTIFY_ENTITY_MISSING, bool(missing), {"entity_id": ", ".join(missing)})

    def _issue(self, key: str, active: bool, placeholders: dict[str, str]) -> None:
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
            translation_placeholders=placeholders,
        )

    # ------------------------------------------------------------------
    # sending
    # ------------------------------------------------------------------

    async def async_send(self, notice: Notice) -> None:
        """Send ``notice`` (observe mode: log only)."""
        if not self._log(notice, "notify"):
            return
        action = self.settings.notify_action
        if notice.to_action and action and self._action_exists(action):
            await self._async_call(
                action.removeprefix("notify."),
                {"title": notice.title, "message": notice.message, "data": notice.action_data()},
            )
        entities = [e for e in self.settings.notify_entities if self._entity_exists(e)]
        if entities:
            await self._async_call(
                SERVICE_SEND_MESSAGE,
                {"entity_id": entities, "title": notice.title, "message": notice.message},
            )
        self.check()

    async def async_clear(self, entity_id: str, kind: str, tag: str) -> None:
        """Remove a notification from the Mobile App (entities cannot)."""
        notice = Notice(entity_id, f"{kind}_clear", "", CLEAR_NOTIFICATION, tag)
        if not self._log(notice, "notify_clear"):
            return
        action = self.settings.notify_action
        if action and self._action_exists(action):
            await self._async_call(
                action.removeprefix("notify."),
                {"message": CLEAR_NOTIFICATION, "data": {"tag": tag}},
            )

    def _log(self, notice: Notice, event: str) -> bool:
        """Record the notice; False if nothing may be sent (observe mode)."""
        sent = self.coordinator.writer.controls
        self.coordinator.history.add(
            notice.entity_id, event if sent else f"would_{event}", kind=notice.kind
        )
        if not sent:
            _LOGGER.debug(
                "Observe mode, not sent (%s): %s", notice.kind, notice.title or notice.tag
            )
        return sent

    async def _async_call(self, service: str, data: dict[str, Any]) -> None:
        """Call a notify action; errors are logged, never raised."""
        try:
            async with asyncio.timeout(NOTIFY_TIMEOUT):
                await self.hass.services.async_call(NOTIFY_DOMAIN, service, data, blocking=True)
        except (HomeAssistantError, vol.Invalid, TimeoutError) as err:
            _LOGGER.warning("Notification via notify.%s failed: %s", service, err)

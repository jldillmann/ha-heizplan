"""Sending notifications (used by :mod:`.notifications`).

Two kinds of targets, both optional (see the Mobile App's two ``notify``
names):

* ``Settings.notify_action`` - a ``notify.mobile_app_<device>`` action,
  called directly. Only this one gets ``data`` (``tag``, ``group``, action
  buttons) and can remove a notification again (``clear_notification``).
* ``Settings.notify_entities`` - ``notify.*`` entities, used through
  ``notify.send_message`` (title and message only).

An action that does not exist or a notify entity that is missing is reported
as a repair issue.

A notify entity that belongs to the same Mobile App entry as the action (the
Mobile App has a ``notify`` entity per phone) would show every notice twice;
it is skipped when the action delivered the notice. If the entry of the action
cannot be determined (none or several match), or the action failed, everything
is sent as configured.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.util import slugify
import probatio

from .const import ISSUE_NOTIFY_ACTION_MISSING, ISSUE_NOTIFY_ENTITY_MISSING
from .issues import set_issue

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
MOBILE_APP = "mobile_app"  # integration whose ``notify.mobile_app_<device>`` actions we know
MOBILE_APP_DEVICE_NAME = "device_name"  # key in the data of its config entries


@dataclass(frozen=True, slots=True)
class Notice:
    """One notification; ``data`` only goes to the Mobile App action."""

    entity_id: str | None  # thermostat the notice is about (None: the house, the boiler)
    kind: str  # "window", "door", "outage", "outage_cleared", "heat_source",
    # "boiler", "boiler_cleared"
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
        """The current settings."""
        return self.coordinator.data.settings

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

    def _action_entry_id(self, action: str) -> str | None:
        """Config entry of the Mobile App behind ``notify.mobile_app_<slug>``.

        None if no entry or more than one matches (two phones whose names slugify alike:
        the phone cannot be told apart, so nothing is skipped).
        """
        service = action.removeprefix(f"{NOTIFY_DOMAIN}.")
        matches = [
            entry.entry_id
            for entry in self.hass.config_entries.async_entries(MOBILE_APP)
            if (name := entry.data.get(MOBILE_APP_DEVICE_NAME))
            and slugify(f"{MOBILE_APP}_{name}") == service
        ]
        return matches[0] if len(matches) == 1 else None

    def _without_action_device(self, entities: list[str], action: str) -> list[str]:
        """``entities`` minus those of the phone that the action already reaches."""
        entry_id = self._action_entry_id(action)
        if entry_id is None:
            return entities
        registry = er.async_get(self.hass)
        kept = []
        for entity_id in entities:
            entry = registry.async_get(entity_id)
            if entry is not None and entry.config_entry_id == entry_id:
                _LOGGER.debug("Skipping %s: same phone as %s", entity_id, action)
                continue
            kept.append(entity_id)
        return kept

    def check(self) -> None:
        """Create or remove the repair issues of the notification targets."""
        action = self.settings.notify_action
        set_issue(
            self.hass,
            ISSUE_NOTIFY_ACTION_MISSING,
            bool(action) and not self._action_exists(action),
            placeholders={"action": action},
        )
        missing = [e for e in self.settings.notify_entities if not self._entity_exists(e)]
        set_issue(
            self.hass,
            ISSUE_NOTIFY_ENTITY_MISSING,
            bool(missing),
            placeholders={"entity_id": ", ".join(missing)},
        )

    # ------------------------------------------------------------------
    # sending
    # ------------------------------------------------------------------

    async def async_send(self, notice: Notice, *, again: bool = False) -> bool:
        """Send ``notice``; False when there are targets and none could be reached.
        ``again``: noted already when it was tried first."""
        if not again:
            self.coordinator.history.add(notice.entity_id, "notify", kind=notice.kind)
        action = self.settings.notify_action
        entities = [e for e in self.settings.notify_entities if self._entity_exists(e)]
        reached = not action and not self.settings.notify_entities
        if notice.to_action and action and self._action_exists(action):
            delivered = await self._async_call(
                action.removeprefix("notify."),
                {"title": notice.title, "message": notice.message, "data": notice.action_data()},
            )
            reached |= delivered
            if delivered:  # a failed push must not also drop the entity of the same phone
                entities = self._without_action_device(entities, action)
        if entities:
            reached |= await self._async_call(
                SERVICE_SEND_MESSAGE,
                {"entity_id": entities, "title": notice.title, "message": notice.message},
            )
        self.check()
        return reached

    async def async_clear(self, entity_id: str | None, kind: str, tag: str) -> None:
        """Remove a notification from the Mobile App (entities cannot)."""
        notice = Notice(entity_id, f"{kind}_clear", "", CLEAR_NOTIFICATION, tag)
        self.coordinator.history.add(notice.entity_id, "notify_clear", kind=notice.kind)
        action = self.settings.notify_action
        if action and self._action_exists(action):
            await self._async_call(
                action.removeprefix("notify."),
                {"message": CLEAR_NOTIFICATION, "data": {"tag": tag}},
            )

    async def _async_call(self, service: str, data: dict[str, Any]) -> bool:
        """Call a notify action; errors are logged, never raised. Whether it succeeded."""
        try:
            async with asyncio.timeout(NOTIFY_TIMEOUT):
                await self.hass.services.async_call(NOTIFY_DOMAIN, service, data, blocking=True)
        except (HomeAssistantError, probatio.Invalid, TimeoutError) as err:
            _LOGGER.warning("Notification via notify.%s failed: %s", service, err)
            return False
        return True

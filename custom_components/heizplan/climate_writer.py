"""The only place that calls climate actions.

Context tracking
    Every batch of climate calls runs with a fresh :class:`Context` created
    here; its id is remembered in a bounded deque. State changes carrying one
    of these ids are our own and never count as manual changes.

Failures
    A failing or hanging call (``CLIMATE_CALL_TIMEOUT``) stops the actions of
    that room only; it is logged as a warning once per failure streak. After
    :data:`ISSUE_AFTER_FAILURES` failures in a row, or when a failure comes at
    least :data:`ISSUE_AFTER` after the first one of the streak, the room gets
    the repair issue ``climate_unreachable``. :class:`.retry.ClimateRetry`
    re-evaluates failing rooms every few minutes, so the issue shows up at the
    latest about :data:`ISSUE_AFTER` after the first failure. The streak (and
    the issue) ends with the next successful call, when the room needs no call
    any more, when it is no longer planned (:meth:`ClimateWriter.retain`) and
    when the runtime stops (:meth:`ClimateWriter.close`; nothing is counted
    after that).
"""

from __future__ import annotations

import asyncio
from collections import deque
from collections.abc import Collection
from dataclasses import dataclass
from datetime import datetime, timedelta
import logging
from typing import Any

from homeassistant.const import ATTR_ENTITY_ID, ATTR_TEMPERATURE
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util
import probatio

from .const import (
    ATTR_PRESET_MODE,
    CLIMATE_CALL_TIMEOUT,
    CLIMATE_DOMAIN,
    ISSUE_CLIMATE_UNREACHABLE,
    SERVICE_SET_PRESET_MODE,
    SERVICE_SET_TEMPERATURE,
)
from .engine import Action, SetPreset
from .issues import set_issue
from .runtime import EventLog, describe, room_name

_LOGGER = logging.getLogger(__name__)

OWN_CONTEXTS = 64  # remembered context ids of our own climate calls
ISSUE_AFTER_FAILURES = 3  # failed calls in a row until the repair issue
ISSUE_AFTER = timedelta(minutes=10)  # ... or failing for at least this long


def unreachable_issue_id(entity_id: str) -> str:
    """Repair issue of a thermostat that cannot be set."""
    return f"{ISSUE_CLIMATE_UNREACHABLE}_{entity_id}"


@dataclass(slots=True)
class _Streak:
    """Failed calls in a row of one room."""

    since: datetime
    count: int = 0
    issue: bool = False


class ClimateWriter:
    """Executes climate actions and remembers the contexts of its own calls."""

    def __init__(self, hass: HomeAssistant, log: EventLog) -> None:
        self.hass = hass
        self._log = log
        self._own_contexts: deque[str] = deque(maxlen=OWN_CONTEXTS)
        self._failing: dict[str, _Streak] = {}  # rooms whose last climate call failed
        self._closed = False  # the runtime stopped: failures are no longer counted

    # ------------------------------------------------------------------
    # climate actions
    # ------------------------------------------------------------------

    def new_context(self) -> Context:
        """A context remembered as our own."""
        context = Context()
        self._own_contexts.append(context.id)
        return context

    def is_own_context(self, context: Context) -> bool:
        """Whether ``context`` belongs to one of our climate calls."""
        return context.id in self._own_contexts

    @property
    def failing(self) -> list[str]:
        """Rooms whose last climate call failed (diagnostics)."""
        return sorted(self._failing)

    def retain(self, rooms: Collection[str]) -> None:
        """Forget the failures (and repair issues) of rooms not in ``rooms``."""
        for entity_id in [e for e in self._failing if e not in rooms]:
            self._succeeded(entity_id)

    def close(self) -> None:
        """The runtime stops: forget all failures, remove their repair issues, count no more."""
        self._closed = True
        self.retain(())

    async def async_apply(
        self, entity_id: str, actions: list[Action], context: Context | None = None
    ) -> None:
        """Execute ``actions`` (in order; stops at the first failure).

        ``context``: one made by :meth:`new_context` (so that the event log can
        refer to it), else a new one.
        """
        if actions:
            await self._async_execute(entity_id, actions, context or self.new_context())
        else:  # the thermostat already has its target
            self._succeeded(entity_id)

    async def _async_execute(self, entity_id: str, actions: list[Action], context: Context) -> None:
        """Call the climate actions in order; stop at the first failure."""
        for action in actions:
            if isinstance(action, SetPreset):
                service = SERVICE_SET_PRESET_MODE
                service_data: dict[str, Any] = {ATTR_PRESET_MODE: action.preset}
            else:
                service = SERVICE_SET_TEMPERATURE
                service_data = {ATTR_TEMPERATURE: action.temperature}
            try:
                async with asyncio.timeout(CLIMATE_CALL_TIMEOUT):
                    await self.hass.services.async_call(
                        CLIMATE_DOMAIN,
                        service,
                        {ATTR_ENTITY_ID: entity_id, **service_data},
                        blocking=True,
                        context=context,
                    )
            except (HomeAssistantError, probatio.Invalid, TimeoutError) as err:
                # Log once per failure streak; keep going with the other rooms.
                error = str(err) or f"no answer within {CLIMATE_CALL_TIMEOUT} s"
                level = logging.DEBUG if entity_id in self._failing else logging.WARNING
                _LOGGER.log(level, "Could not set %s (%s): %s", entity_id, describe(action), error)
                self._failed(entity_id, action, error)
                return
            except Exception as err:
                _LOGGER.exception("Unexpected error setting %s (%s)", entity_id, describe(action))
                self._failed(entity_id, action, repr(err))
                return
        self._succeeded(entity_id)

    def _failed(self, entity_id: str, action: Action, error: str) -> None:
        """Count the failure; raise the repair issue when the streak is long enough."""
        if self._closed:  # a call that was still running when the runtime stopped
            return
        now = dt_util.utcnow()
        streak = self._failing.setdefault(entity_id, _Streak(since=now))
        streak.count += 1
        self._log.add(entity_id, "error", action=describe(action), error=error)
        if streak.issue or (
            streak.count < ISSUE_AFTER_FAILURES and now - streak.since < ISSUE_AFTER
        ):
            return
        streak.issue = True
        set_issue(
            self.hass,
            unreachable_issue_id(entity_id),
            True,
            translation_key=ISSUE_CLIMATE_UNREACHABLE,
            placeholders={
                "entity_id": entity_id,
                "room": room_name(self.hass, entity_id),
                "error": error,
            },
        )

    def _succeeded(self, entity_id: str) -> None:
        streak = self._failing.pop(entity_id, None)
        if streak is not None and streak.issue:
            set_issue(self.hass, unreachable_issue_id(entity_id), False)

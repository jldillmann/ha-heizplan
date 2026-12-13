"""The only place that calls climate actions.

Context tracking
    Every batch of climate calls runs with a fresh :class:`Context` created
    here; its id is remembered in a bounded deque. State changes carrying one
    of these ids are our own and never count as manual changes.

Failures
    A failing or hanging call (``CLIMATE_CALL_TIMEOUT``) stops the actions of
    that room only; it is logged as a warning once per failure streak.
"""

from __future__ import annotations

import asyncio
from collections import deque
import logging
from typing import Any

from homeassistant.const import ATTR_ENTITY_ID, ATTR_TEMPERATURE
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import HomeAssistantError
import probatio

from .const import (
    ATTR_PRESET_MODE,
    CLIMATE_CALL_TIMEOUT,
    CLIMATE_DOMAIN,
    SERVICE_SET_PRESET_MODE,
    SERVICE_SET_TEMPERATURE,
)
from .engine import Action, SetPreset
from .runtime import EventLog, describe

_LOGGER = logging.getLogger(__name__)

OWN_CONTEXTS = 64  # remembered context ids of our own climate calls


class ClimateWriter:
    """Executes climate actions and remembers the contexts of its own calls."""

    def __init__(self, hass: HomeAssistant, log: EventLog) -> None:
        self.hass = hass
        self._log = log
        self._own_contexts: deque[str] = deque(maxlen=OWN_CONTEXTS)
        self._failing: set[str] = set()  # rooms whose last climate call failed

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

    async def async_apply(
        self, entity_id: str, actions: list[Action], context: Context | None = None
    ) -> None:
        """Execute ``actions`` (in order; stops at the first failure).

        ``context``: one made by :meth:`new_context` (so that the event log can
        refer to it), else a new one.
        """
        if actions:
            await self._async_execute(entity_id, actions, context or self.new_context())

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
                self._failing.add(entity_id)
                self._log.add(entity_id, "error", action=describe(action), error=error)
                return
            except Exception as err:
                _LOGGER.exception("Unexpected error setting %s (%s)", entity_id, describe(action))
                self._failing.add(entity_id)
                self._log.add(entity_id, "error", action=describe(action), error=repr(err))
                return
        self._failing.discard(entity_id)

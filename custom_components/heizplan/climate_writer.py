"""The only component that calls climate actions.

Mode
    In observe mode nothing is executed (dry run): every ``mode`` check of
    the runtime is here (:attr:`ClimateWriter.controls`,
    :attr:`ClimateWriter.can_act`).

Context tracking
    Every batch of climate calls runs with a fresh :class:`Context` created
    here; its id is remembered in a bounded deque. State changes carrying one
    of these ids are our own and never count as manual changes.

YAML package still active
    In control mode nothing is executed while the package's control
    automation (``LEGACY_CONTROL_AUTOMATION``) is on: both would set the
    thermostats and take each other's changes as manual. A repair issue
    explains this; when the automation is switched off, the issue is removed
    and ``on_unblocked`` lets the coordinator bring all rooms to their target.

Failures
    A failing or hanging call (``CLIMATE_CALL_TIMEOUT``) stops the actions of
    that room only; it is logged as a warning once per failure streak.
"""

from __future__ import annotations

import asyncio
from collections import deque
from collections.abc import Callable
import logging
from typing import Any

from homeassistant.const import ATTR_ENTITY_ID, ATTR_TEMPERATURE, STATE_ON
from homeassistant.core import (
    CALLBACK_TYPE,
    Context,
    Event,
    EventStateChangedData,
    HomeAssistant,
    callback,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_track_state_change_event
import probatio

from .const import (
    ATTR_PRESET_MODE,
    CLIMATE_CALL_TIMEOUT,
    CLIMATE_DOMAIN,
    DOMAIN,
    ISSUE_LEGACY_ACTIVE,
    LEGACY_CONTROL_AUTOMATION,
    SERVICE_SET_PRESET_MODE,
    SERVICE_SET_TEMPERATURE,
    Mode,
)
from .engine import Action, SetPreset
from .runtime import EventLog, describe

_LOGGER = logging.getLogger(__name__)

OWN_CONTEXTS = 64  # remembered context ids of our own climate calls


class ClimateWriter:
    """Executes climate actions (control mode) or only pretends to (observe mode)."""

    def __init__(
        self,
        hass: HomeAssistant,
        mode: Mode,
        log: EventLog,
        on_blocking_changed: Callable[[bool], None],
    ) -> None:
        self.hass = hass
        self.mode = mode
        self._log = log
        self._on_blocking_changed = on_blocking_changed
        self.blocking = False  # control mode waits for the package
        self._own_contexts: deque[str] = deque(maxlen=OWN_CONTEXTS)
        self._failing: set[str] = set()  # rooms whose last climate call failed
        self._unsub: CALLBACK_TYPE | None = None

    @property
    def controls(self) -> bool:
        """Whether Heizplan is meant to control the thermostats (control mode)."""
        return self.mode is Mode.CONTROL

    @property
    def can_act(self) -> bool:
        """Whether climate actions are executed right now."""
        return self.controls and not self.blocking

    async def async_start(self) -> None:
        """Follow the package's control automation (control mode only)."""
        if not self.controls:
            return
        self._unsub = async_track_state_change_event(
            self.hass, [LEGACY_CONTROL_AUTOMATION], self._async_on_legacy_change
        )
        self.refresh_blocking()

    @callback
    def async_stop(self) -> None:
        """Stop following the package and remove its repair issue."""
        if self._unsub is not None:
            self._unsub()
            self._unsub = None
        if self.blocking:
            self.blocking = False
            ir.async_delete_issue(self.hass, DOMAIN, ISSUE_LEGACY_ACTIVE)

    # ------------------------------------------------------------------
    # YAML package still active
    # ------------------------------------------------------------------

    def refresh_blocking(self) -> bool:
        """Follow the package's control automation; return True if that changed."""
        state = self.hass.states.get(LEGACY_CONTROL_AUTOMATION)
        blocking = self.controls and state is not None and state.state == STATE_ON
        if blocking == self.blocking:
            return False
        self.blocking = blocking
        if blocking:
            _LOGGER.warning(
                "Heizplan is in control mode, but %s of the YAML package is on; "
                "Heizplan does not set any thermostat until it is switched off",
                LEGACY_CONTROL_AUTOMATION,
            )
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                ISSUE_LEGACY_ACTIVE,
                is_fixable=False,
                severity=ir.IssueSeverity.WARNING,
                translation_key=ISSUE_LEGACY_ACTIVE,
                translation_placeholders={"entity_id": LEGACY_CONTROL_AUTOMATION},
            )
            self._log.add(None, "legacy_active")
        else:
            _LOGGER.info("%s is off; Heizplan controls the thermostats", LEGACY_CONTROL_AUTOMATION)
            ir.async_delete_issue(self.hass, DOMAIN, ISSUE_LEGACY_ACTIVE)
            self._log.add(None, "legacy_inactive")
        return True

    @callback
    def _async_on_legacy_change(self, _event: Event[EventStateChangedData]) -> None:
        if self.refresh_blocking():
            self._on_blocking_changed(self.blocking)

    def is_legacy_change(self, context: Context) -> bool:
        """Whether ``context`` is the one of the package's control automation."""
        state = self.hass.states.get(LEGACY_CONTROL_AUTOMATION)
        return state is not None and state.context.id == context.id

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

    async def async_apply(self, entity_id: str, actions: list[Action]) -> bool:
        """Execute ``actions`` if allowed; return whether they were executed."""
        if not actions or not self.can_act:
            return False
        await self._async_execute(entity_id, actions)
        return True

    async def _async_execute(self, entity_id: str, actions: list[Action]) -> None:
        """Call the climate actions in order; stop at the first failure."""
        context = self.new_context()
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

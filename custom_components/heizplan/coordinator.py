"""Runtime of the Heizplan integration.

The coordinator is the only place that sets timers, listens to state changes
and calls climate actions. All decisions come from :mod:`.engine`.

Timer
    One exact timer at ``engine.next_wakeup`` (re-planned after every change)
    plus a daily refresh at local midnight. No minute polling: every run of
    the old package's control automation pushed the interesting trace out of
    the five stored traces.

Settle delay
    While Home Assistant starts, Better Thermostat restores target
    temperatures and presets without our context. State changes count as
    manual only ``MANUAL_SETTLE_SECONDS`` after Home Assistant has started,
    or after Heizplan was (re)loaded while it runs. Catching up on a
    thermostat that came back online is not delayed.

Context tracking
    Every batch of climate calls runs with a fresh :class:`Context` created
    here; its id is remembered in a bounded deque. State changes carrying one
    of these ids are our own and never count as manual changes.

YAML package still active
    In control mode nothing is executed while the package's control
    automation (``LEGACY_CONTROL_AUTOMATION``) is on: both would set the
    thermostats and take each other's changes as manual. A repair issue
    explains this; when the automation is switched off, the issue is
    removed and all rooms are brought to their target. In both modes a
    change carrying the context of that automation is never manual.

Observe mode
    Nothing is executed; every decision records what would be done. Manual
    changes are detected as in control mode but **not stored**: the YAML
    package keeps controlling the thermostats and stores its own overrides.
    Changes made by the package's control automation (recognised by its
    context, like the package itself does) are logged as ``legacy_change``.
    Other manual changes are logged and kept as an in-memory *shadow*
    override, so the decisions (and the deviation sensor) mirror what the
    package does instead of reporting every manual change as a deviation.
    Shadow overrides are lost on restart and never written to storage.
"""

from __future__ import annotations

import asyncio
from collections import deque
from collections.abc import Iterable
from dataclasses import dataclass, replace
from datetime import UTC, date, datetime, timedelta, tzinfo
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.const import (
    ATTR_ENTITY_ID,
    ATTR_TEMPERATURE,
    STATE_ON,
    STATE_UNAVAILABLE,
    STATE_UNKNOWN,
)
from homeassistant.core import (
    CALLBACK_TYPE,
    Context,
    Event,
    EventStateChangedData,
    HomeAssistant,
    State,
    callback,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import (
    async_call_later,
    async_track_point_in_utc_time,
    async_track_state_change_event,
    async_track_time_change,
)
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util
import probatio

from . import engine
from .const import (
    ATTR_CALL_FOR_HEAT,
    ATTR_PRESET_MODE,
    ATTR_PRESET_MODES,
    ATTR_WINDOW_OPEN,
    CLIMATE_CALL_TIMEOUT,
    CLIMATE_DOMAIN,
    DEVIATION_GRACE_SECONDS,
    DOMAIN,
    ISSUE_LEGACY_ACTIVE,
    ISSUE_ORPHANED_ROOM,
    LEGACY_CONTROL_AUTOMATION,
    MANUAL_SETTLE_SECONDS,
    SERVICE_SET_PRESET_MODE,
    SERVICE_SET_TEMPERATURE,
    Mode,
)
from .engine import Action, SetPreset, Target
from .models import Absence, HeizplanData, Override, OverrideKind, RoomPlan, Settings, Slot
from .store import HeizplanStore

if TYPE_CHECKING:
    from .data import HeizplanConfigEntry

_LOGGER = logging.getLogger(__name__)

UNAVAILABLE_STATES = frozenset({STATE_UNAVAILABLE, STATE_UNKNOWN})
OWN_CONTEXTS = 64  # remembered context ids of our own climate calls
HISTORY = 50  # entries of the event log kept for diagnostics
REASON_UNAVAILABLE = "unavailable"
# Better Thermostat writes its state every few seconds (current_temperature,
# valve position, ...). Only these attributes (and the hvac state) matter.
RELEVANT_ATTRIBUTES = (ATTR_PRESET_MODE, ATTR_TEMPERATURE, ATTR_WINDOW_OPEN, ATTR_CALL_FOR_HEAT)


def orphaned_issue_id(entity_id: str) -> str:
    """Issue id of the repair for a plan whose thermostat was removed."""
    return f"{ISSUE_ORPHANED_ROOM}_{entity_id}"


def target_value(target: Target | None) -> float | str | None:
    """Temperature or preset of a target (for attributes and diagnostics)."""
    if target is None:
        return None
    return target.temperature if target.temperature is not None else target.preset


def _as_float(value: Any) -> float | None:
    try:
        return float(value)
    except TypeError, ValueError:
        return None


def _relevant_change(old: State, new: State) -> bool:
    """Whether a thermostat update can change a decision or a deviation."""
    return old.state != new.state or any(
        old.attributes.get(attr) != new.attributes.get(attr) for attr in RELEVANT_ATTRIBUTES
    )


def _describe(action: Action) -> str:
    if isinstance(action, SetPreset):
        return f"{SERVICE_SET_PRESET_MODE}:{action.preset}"
    return f"{SERVICE_SET_TEMPERATURE}:{action.temperature}"


@dataclass(frozen=True, slots=True)
class RoomDecision:
    """Last decision for one room."""

    reason: str  # engine.Reason value or "unavailable"
    target: Target | None
    actions: tuple[str, ...]  # climate actions needed to reach the target
    executed: bool  # False in observe mode or when nothing was to be done
    timestamp: datetime  # when the decision was made
    since: datetime  # since when the current target applies

    @property
    def would_act(self) -> bool:
        """Whether the thermostat had to be changed to reach the target."""
        return bool(self.actions)

    def as_dict(self) -> dict[str, Any]:
        return {
            "reason": self.reason,
            "target": target_value(self.target),
            "actions": list(self.actions),
            "would_act": self.would_act,
            "executed": self.executed,
            "timestamp": self.timestamp.isoformat(),
            "since": self.since.isoformat(),
        }


@dataclass(frozen=True, slots=True)
class NextChange:
    """Next planned switching point."""

    at: datetime
    entity_id: str | None  # None: absence start/end (affects all rooms)
    target: Target | None


class HeizplanCoordinator:
    """Owns the data and everything that happens at runtime."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry: HeizplanConfigEntry,
        store: HeizplanStore,
        data: HeizplanData,
        mode: Mode,
    ) -> None:
        self.hass = hass
        self.entry = entry
        self.store = store
        self.data = data
        self.mode = mode
        # Phase 2 loads holidays from a calendar (local dates, see engine).
        self.holidays: set[date] = set()
        self.decisions: dict[str, RoomDecision] = {}
        self.deviations: dict[str, dict[str, Any]] = {}
        self.orphaned: set[str] = set()
        self.next_change: NextChange | None = None
        self.history: deque[dict[str, Any]] = deque(maxlen=HISTORY)
        self._shadow: dict[str, Override] = {}  # observe mode only, never stored
        self._own_contexts: deque[str] = deque(maxlen=OWN_CONTEXTS)
        self._listeners: list[CALLBACK_TYPE] = []
        self._lock = asyncio.Lock()
        self._due: dict[str, datetime] = {}  # per room: next instant it must be evaluated
        self._due_all: datetime | None = None  # absence start/end: all rooms
        self._failing: set[str] = set()  # rooms whose last climate call failed
        self._tracked: frozenset[str] = frozenset()
        self._legacy_blocking = False  # control mode waits for the package
        self._settled = False  # manual changes are detected (see "Settle delay")
        self._unsub_states: CALLBACK_TYPE | None = None
        self._unsub_timer: CALLBACK_TYPE | None = None
        self._unsub_deviation: CALLBACK_TYPE | None = None
        self._unsub_settle: CALLBACK_TYPE | None = None
        self._unsubs: list[CALLBACK_TYPE] = []

    # ------------------------------------------------------------------
    # lifecycle and listeners
    # ------------------------------------------------------------------

    @property
    def tz(self) -> tzinfo:
        """Home Assistant time zone."""
        return dt_util.get_default_time_zone()

    async def async_start(self) -> None:
        """Subscribe to everything and evaluate once Home Assistant runs."""
        self._unsubs.append(
            self.hass.bus.async_listen(
                er.EVENT_ENTITY_REGISTRY_UPDATED, self._async_on_registry_updated
            )
        )
        self._unsubs.append(
            async_track_time_change(self.hass, self._async_on_midnight, hour=0, minute=0, second=0)
        )
        if self.mode is Mode.CONTROL:
            self._unsubs.append(
                async_track_state_change_event(
                    self.hass, [LEGACY_CONTROL_AUTOMATION], self._async_on_legacy_change
                )
            )
            self._update_legacy_blocking()
        self._subscribe_states()
        self._replan(dt_util.utcnow())
        self._unsubs.append(async_at_started(self.hass, self._async_on_started))

    @callback
    def async_stop(self) -> None:
        """Cancel timers and listeners."""
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        for name in ("_unsub_states", "_unsub_timer", "_unsub_deviation", "_unsub_settle"):
            unsub_attr: CALLBACK_TYPE | None = getattr(self, name)
            if unsub_attr is not None:
                unsub_attr()
                setattr(self, name, None)
        self._tracked = frozenset()
        if self._legacy_blocking:
            self._legacy_blocking = False
            ir.async_delete_issue(self.hass, DOMAIN, ISSUE_LEGACY_ACTIVE)

    @callback
    def async_add_listener(self, update_callback: CALLBACK_TYPE) -> CALLBACK_TYPE:
        """Call ``update_callback`` whenever the runtime state changes."""
        self._listeners.append(update_callback)

        @callback
        def remove() -> None:
            self._listeners.remove(update_callback)

        return remove

    @callback
    def _notify(self) -> None:
        for update_callback in list(self._listeners):
            update_callback()

    async def _async_on_started(self, _hass: HomeAssistant) -> None:
        self._start_settle_delay()
        self._check_orphans()
        await self.async_evaluate(reason="start")

    def _start_settle_delay(self) -> None:
        if MANUAL_SETTLE_SECONDS <= 0:
            self._settled = True
            return
        self._unsub_settle = async_call_later(
            self.hass, MANUAL_SETTLE_SECONDS, self._async_on_settled
        )

    @callback
    def _async_on_settled(self, _now: datetime) -> None:
        self._unsub_settle = None
        self._settled = True
        _LOGGER.debug("Heizplan: detecting manual changes from now on")

    # ------------------------------------------------------------------
    # YAML package still active (control mode only)
    # ------------------------------------------------------------------

    def _update_legacy_blocking(self) -> bool:
        """Follow the package's control automation; return True if that changed."""
        state = self.hass.states.get(LEGACY_CONTROL_AUTOMATION)
        blocking = self.mode is Mode.CONTROL and state is not None and state.state == STATE_ON
        if blocking == self._legacy_blocking:
            return False
        self._legacy_blocking = blocking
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
            self._log(None, "legacy_active")
        else:
            _LOGGER.info("%s is off; Heizplan controls the thermostats", LEGACY_CONTROL_AUTOMATION)
            ir.async_delete_issue(self.hass, DOMAIN, ISSUE_LEGACY_ACTIVE)
            self._log(None, "legacy_inactive")
        return True

    @callback
    def _async_on_legacy_change(self, _event: Event[EventStateChangedData]) -> None:
        if not self._update_legacy_blocking():
            return
        if self._legacy_blocking:
            self._notify()
        else:
            self.entry.async_create_task(
                self.hass, self.async_evaluate(reason="legacy_off"), "heizplan_legacy_off"
            )

    # ------------------------------------------------------------------
    # evaluation
    # ------------------------------------------------------------------

    def effective_data(self) -> HeizplanData:
        """Data used for decisions: stored data plus shadow overrides."""
        if not self._shadow:
            return self.data
        return replace(self.data, overrides={**self.data.overrides, **self._shadow})

    def _room_order(self, entity_ids: Iterable[str]) -> list[str]:
        wanted = set(entity_ids)
        ordered = [e for e in self.data.order if e in wanted]
        return ordered + sorted(wanted.difference(ordered))

    async def async_evaluate(
        self, entity_ids: Iterable[str] | None = None, reason: str = "update"
    ) -> None:
        """Bring the given rooms (default: all) to their current target."""
        async with self._lock:
            now = dt_util.utcnow()
            try:
                self._update_legacy_blocking()
                self._clear_expired(now)
                if self.data.active:
                    rooms = self.data.rooms if entity_ids is None else entity_ids
                    effective = self.effective_data()
                    for entity_id in self._room_order(e for e in rooms if e in self.data.rooms):
                        try:
                            await self._async_evaluate_room(entity_id, effective, now, reason)
                        except Exception:
                            # Never let one room stop the others (or the timer).
                            _LOGGER.exception("Heizplan: could not evaluate %s", entity_id)
                            self._log(entity_id, "error", trigger=reason)
            finally:
                # Without a re-plan there would be no timer until midnight.
                self._replan(now)
                self._update_deviations(now)
                self._notify()

    async def _async_evaluate_room(
        self, entity_id: str, effective: HeizplanData, now: datetime, reason: str
    ) -> None:
        state = self.hass.states.get(entity_id)
        if entity_id in self.orphaned or state is None or state.state in UNAVAILABLE_STATES:
            self._record(entity_id, REASON_UNAVAILABLE, None, (), executed=False, now=now)
            return
        preset_modes = list(state.attributes.get(ATTR_PRESET_MODES) or [])
        decision = engine.resolve(
            entity_id,
            effective,
            now,
            self.tz,
            self.holidays,
            away=self.data.away,
            preset_modes=preset_modes,
        )
        actions: list[Action] = []
        if decision.target is not None:
            actions = engine.apply_steps(
                decision.target,
                state.attributes.get(ATTR_PRESET_MODE),
                _as_float(state.attributes.get(ATTR_TEMPERATURE)),
                preset_modes,
            )
        execute = self.mode is Mode.CONTROL and bool(actions) and not self._legacy_blocking
        self._record(
            entity_id,
            str(decision.reason),
            decision.target,
            tuple(_describe(a) for a in actions),
            executed=execute,
            now=now,
        )
        if actions:
            blocked = {"blocked": "legacy_active"} if self._legacy_blocking else {}
            self._log(
                entity_id,
                "set" if execute else "would_set",
                trigger=reason,
                reason=str(decision.reason),
                target=target_value(decision.target),
                actions=[_describe(a) for a in actions],
                **blocked,
            )
        if execute:
            await self._async_execute(entity_id, actions)

    def _record(
        self,
        entity_id: str,
        reason: str,
        target: Target | None,
        actions: tuple[str, ...],
        *,
        executed: bool,
        now: datetime,
    ) -> None:
        previous = self.decisions.get(entity_id)
        since = previous.since if previous is not None and previous.target == target else now
        self.decisions[entity_id] = RoomDecision(
            reason=reason,
            target=target,
            actions=actions,
            executed=executed,
            timestamp=now,
            since=since,
        )

    def _new_context(self) -> Context:
        context = Context()
        self._own_contexts.append(context.id)
        return context

    def is_own_context(self, context: Context) -> bool:
        """Whether ``context`` belongs to one of our climate calls."""
        return context.id in self._own_contexts

    async def _async_execute(self, entity_id: str, actions: list[Action]) -> None:
        """Call the climate actions in order; stop at the first failure."""
        context = self._new_context()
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
                _LOGGER.log(level, "Could not set %s (%s): %s", entity_id, _describe(action), error)
                self._failing.add(entity_id)
                self._log(entity_id, "error", action=_describe(action), error=error)
                return
            except Exception as err:
                _LOGGER.exception("Unexpected error setting %s (%s)", entity_id, _describe(action))
                self._failing.add(entity_id)
                self._log(entity_id, "error", action=_describe(action), error=repr(err))
                return
        self._failing.discard(entity_id)

    def _clear_expired(self, now: datetime) -> None:
        expired = [e for e, o in self.data.overrides.items() if not o.active(now)]
        for entity_id in expired:
            del self.data.overrides[entity_id]
            self._log(entity_id, "override_expired")
        for entity_id in [e for e, o in self._shadow.items() if not o.active(now)]:
            del self._shadow[entity_id]
        if expired:
            self._save()

    # ------------------------------------------------------------------
    # timer
    # ------------------------------------------------------------------

    def _replan(self, now: datetime) -> None:
        """Set the single timer to the next instant any decision may change."""
        if self._unsub_timer is not None:
            self._unsub_timer()
            self._unsub_timer = None
        effective = self.effective_data()
        tz = self.tz
        self._due = {}
        for entity_id, plan in effective.rooms.items():
            candidates: list[datetime] = []
            if plan.enabled:
                change = engine.next_slot_change(plan, now, tz, self.holidays, effective.settings)
                if change is not None:
                    candidates.append(change.astimezone(UTC))
            override = effective.overrides.get(entity_id)
            if override is not None and override.until is not None:
                until = override.until.astimezone(UTC)
                if until > now:
                    candidates.append(until)
            if candidates:
                self._due[entity_id] = min(candidates)
        bounds = [
            instant
            for absence in effective.absences
            for instant in _absence_bounds(absence, tz)
            if instant > now
        ]
        self._due_all = min(bounds) if bounds else None

        wakeup = engine.next_wakeup(effective, now, tz, self.holidays)
        self.next_change = self._next_change(effective, wakeup)
        if wakeup is not None:
            self._unsub_timer = async_track_point_in_utc_time(
                self.hass, self._async_on_timer, wakeup.astimezone(UTC)
            )

    def _next_change(self, effective: HeizplanData, wakeup: datetime | None) -> NextChange | None:
        if wakeup is None:
            return None
        at = wakeup.astimezone(UTC)
        rooms = self._room_order(e for e, due in self._due.items() if due == at)
        if not rooms:
            return NextChange(at=wakeup, entity_id=None, target=None)
        entity_id = rooms[0]
        state = self.hass.states.get(entity_id)
        preset_modes = list(state.attributes.get(ATTR_PRESET_MODES) or []) if state else []
        decision = engine.resolve(
            entity_id,
            effective,
            wakeup,
            self.tz,
            self.holidays,
            away=self.data.away,
            preset_modes=preset_modes,
        )
        return NextChange(at=wakeup, entity_id=entity_id, target=decision.target)

    async def _async_on_timer(self, now: datetime) -> None:
        self._unsub_timer = None
        now = dt_util.utcnow()
        if self._due_all is not None and self._due_all <= now:
            due: list[str] | None = None
        else:
            due = [e for e, at in self._due.items() if at <= now]
        await self.async_evaluate(due, reason="schedule")

    @callback
    def _async_on_midnight(self, _now: datetime) -> None:
        # Phase 2 reloads the holidays here. Clear expired overrides and
        # re-plan; nothing is set unless a room is due.
        self.entry.async_create_task(
            self.hass, self.async_evaluate([], reason="midnight"), "heizplan_midnight"
        )

    # ------------------------------------------------------------------
    # deviations (observe mode: package vs. integration)
    # ------------------------------------------------------------------

    def _update_deviations(self, now: datetime) -> bool:
        """Recompute the deviations; return True if they changed."""
        if self._unsub_deviation is not None:
            self._unsub_deviation()
            self._unsub_deviation = None
        deviations: dict[str, dict[str, Any]] = {}
        next_check: datetime | None = None
        grace = timedelta(seconds=DEVIATION_GRACE_SECONDS)
        for entity_id, decision in self.decisions.items() if self.data.active else ():
            if decision.target is None:
                continue
            state = self.hass.states.get(entity_id)
            if state is None or state.state in UNAVAILABLE_STATES:
                continue
            settled = decision.since + grace
            if settled > now:
                next_check = settled if next_check is None else min(next_check, settled)
                continue
            preset_modes = list(state.attributes.get(ATTR_PRESET_MODES) or [])
            preset = state.attributes.get(ATTR_PRESET_MODE)
            temperature = _as_float(state.attributes.get(ATTR_TEMPERATURE))
            if engine.apply_steps(decision.target, preset, temperature, preset_modes):
                deviations[entity_id] = {
                    "entity_id": entity_id,
                    "target": target_value(decision.target),
                    "preset_mode": preset,
                    "temperature": temperature,
                    "since": decision.since.isoformat(),
                }
        changed = deviations != self.deviations
        self.deviations = deviations
        if next_check is not None:
            self._unsub_deviation = async_call_later(
                self.hass, next_check - now, self._async_on_deviation_check
            )
        return changed

    @callback
    def _async_on_deviation_check(self, _now: datetime) -> None:
        self._unsub_deviation = None
        if self._update_deviations(dt_util.utcnow()):
            self._notify()

    # ------------------------------------------------------------------
    # state changes: manual changes and thermostats coming back
    # ------------------------------------------------------------------

    def _subscribe_states(self) -> None:
        wanted = frozenset(self.data.rooms).difference(self.orphaned)
        if wanted == self._tracked and self._unsub_states is not None:
            return
        if self._unsub_states is not None:
            self._unsub_states()
            self._unsub_states = None
        self._tracked = wanted
        if wanted:
            self._unsub_states = async_track_state_change_event(
                self.hass, sorted(wanted), self._async_on_state_change
            )

    @callback
    def _async_on_state_change(self, event: Event[EventStateChangedData]) -> None:
        entity_id = event.data["entity_id"]
        old = event.data["old_state"]
        new = event.data["new_state"]
        if (
            new is not None
            and new.state not in UNAVAILABLE_STATES
            and (old is None or old.state in UNAVAILABLE_STATES)
        ):
            # (Back) online: catch up on switching points missed meanwhile.
            self.entry.async_create_task(
                self.hass,
                self.async_evaluate([entity_id], reason="available"),
                "heizplan_available",
            )
            return
        if old is not None and new is not None:
            if not _relevant_change(old, new):
                return
            if self._is_manual_change(entity_id, old, new, event.context):
                self._handle_manual_change(entity_id, event.context)
                return
        if self._update_deviations(dt_util.utcnow()):
            self._notify()

    def _is_manual_change(self, entity_id: str, old: State, new: State, context: Context) -> bool:
        """Same guards as the package's ``heizplan_override_erkennung``."""
        if old.state in UNAVAILABLE_STATES or new.state in UNAVAILABLE_STATES:
            return False
        old_attrs, new_attrs = old.attributes, new.attributes
        if old.state != new.state:  # hvac mode changed (Better Thermostat or user)
            return False
        if old_attrs.get(ATTR_WINDOW_OPEN) != new_attrs.get(ATTR_WINDOW_OPEN):
            return False
        if old_attrs.get(ATTR_CALL_FOR_HEAT) != new_attrs.get(ATTR_CALL_FOR_HEAT):
            return False
        if new_attrs.get(ATTR_WINDOW_OPEN):
            return False
        if old_attrs.get(ATTR_TEMPERATURE) == new_attrs.get(ATTR_TEMPERATURE) and old_attrs.get(
            ATTR_PRESET_MODE
        ) == new_attrs.get(ATTR_PRESET_MODE):
            return False
        if self.is_own_context(context) or not self.data.active:
            return False
        if not self._settled:
            _LOGGER.debug("Ignoring change of %s while Home Assistant settles", entity_id)
            return False
        plan = self.data.rooms.get(entity_id)
        if plan is None or not plan.enabled:
            return False
        override = self.effective_data().overrides.get(entity_id)
        return not (
            override is not None
            and override.kind is OverrideKind.BOOST
            and override.active(dt_util.utcnow())
        )

    def _is_legacy_change(self, context: Context) -> bool:
        state = self.hass.states.get(LEGACY_CONTROL_AUTOMATION)
        return state is not None and state.context.id == context.id

    def _handle_manual_change(self, entity_id: str, context: Context) -> None:
        now = dt_util.utcnow()
        if self._is_legacy_change(context):
            self._log(entity_id, "legacy_change")
            self._update_deviations(now)
            self._notify()
            return
        until = engine.override_until(
            self.data.rooms[entity_id], now, self.tz, self.holidays, self.data.settings
        )
        override = Override(since=now, until=until, kind=OverrideKind.MANUAL)
        stored = self.mode is Mode.CONTROL
        if stored:
            self.data.overrides[entity_id] = override
            self._save()
        else:
            self._shadow[entity_id] = override
        self._log(
            entity_id,
            "manual_change",
            until=until.isoformat() if until else None,
            stored=stored,
        )
        self.entry.async_create_task(
            self.hass, self.async_evaluate([entity_id], reason="manual"), "heizplan_manual"
        )

    # ------------------------------------------------------------------
    # entity registry: renames and removed thermostats
    # ------------------------------------------------------------------

    @callback
    def _async_on_registry_updated(self, event: Event[er.EventEntityRegistryUpdatedData]) -> None:
        data = event.data
        entity_id = data["entity_id"]
        if data["action"] == "update":
            old_entity_id = data.get("old_entity_id")
            if old_entity_id is not None and old_entity_id != entity_id:
                self._move_entity(old_entity_id, entity_id)
        elif data["action"] == "remove":
            if entity_id in self.data.rooms:
                self._mark_orphaned(entity_id)
        elif entity_id in self.orphaned:  # create: thermostat added again
            self._clear_orphaned(entity_id)
            self.entry.async_create_task(
                self.hass, self.async_evaluate([entity_id], reason="restored"), "heizplan_restored"
            )

    def _move_entity(self, old: str, new: str) -> None:
        """Follow a renamed entity: plan, override, order, absences and settings."""
        data = self.data
        if data.settings.rename_entity(old, new):
            self._log(new, "renamed_in_settings", old_entity_id=old)
            _LOGGER.info("Heizplan: settings now use %s instead of %s", new, old)
            self._save()
        known = (
            old in data.rooms
            or old in data.overrides
            or old in data.order
            or any(old in a.temperatures for a in data.absences)
        )
        if not known:
            return
        if new in data.rooms:
            _LOGGER.warning(
                "%s was renamed to %s, which already has a plan; the plan of %s is kept as is",
                old,
                new,
                old,
            )
            return

        def rename[V](mapping: dict[str, V]) -> dict[str, V]:
            return {(new if key == old else key): value for key, value in mapping.items()}

        data.rooms = rename(data.rooms)
        data.overrides = rename(data.overrides)
        data.order = [new if e == old else e for e in data.order]
        data.absences = [
            replace(a, temperatures=rename(a.temperatures)) if old in a.temperatures else a
            for a in data.absences
        ]
        self._shadow = rename(self._shadow)
        self.decisions = rename(self.decisions)
        if old in self.orphaned:
            self._clear_orphaned(old)
        self._log(new, "renamed", old_entity_id=old)
        _LOGGER.info("Heizplan: moved the plan of %s to %s", old, new)
        self._save()
        self._subscribe_states()
        self._replan(dt_util.utcnow())
        self._update_deviations(dt_util.utcnow())
        self._notify()

    def _mark_orphaned(self, entity_id: str) -> None:
        self.orphaned.add(entity_id)
        self.decisions.pop(entity_id, None)
        ir.async_create_issue(
            self.hass,
            DOMAIN,
            orphaned_issue_id(entity_id),
            is_fixable=True,
            severity=ir.IssueSeverity.WARNING,
            translation_key=ISSUE_ORPHANED_ROOM,
            translation_placeholders={"entity_id": entity_id},
            data={"entity_id": entity_id},
        )
        self._log(entity_id, "orphaned")
        self._subscribe_states()
        self._update_deviations(dt_util.utcnow())
        self._notify()

    def _clear_orphaned(self, entity_id: str) -> None:
        self.orphaned.discard(entity_id)
        ir.async_delete_issue(self.hass, DOMAIN, orphaned_issue_id(entity_id))
        self._subscribe_states()

    def _check_orphans(self) -> None:
        """Mark plans whose thermostat neither exists in the registry nor as a state."""
        registry = er.async_get(self.hass)
        for entity_id in self.orphaned.difference(self.data.rooms):
            self._clear_orphaned(entity_id)  # plan gone (import)
        for entity_id in list(self.data.rooms):
            missing = (
                registry.async_get(entity_id) is None and self.hass.states.get(entity_id) is None
            )
            if missing and entity_id not in self.orphaned:
                self._mark_orphaned(entity_id)
            elif not missing and entity_id in self.orphaned:
                self._clear_orphaned(entity_id)
            elif not missing:
                ir.async_delete_issue(self.hass, DOMAIN, orphaned_issue_id(entity_id))

    # ------------------------------------------------------------------
    # changes requested through actions and entities
    # ------------------------------------------------------------------

    def _save(self) -> None:
        self.store.async_schedule_save(self.data)

    def _log(self, entity_id: str | None, event: str, **details: Any) -> None:
        self.history.append(
            {
                "time": dt_util.utcnow().isoformat(),
                "entity_id": entity_id,
                "event": event,
                **details,
            }
        )

    async def async_set_active(self, active: bool) -> None:
        """Master switch. Switching on brings all rooms to their target."""
        self.data.active = active
        self._save()
        if active:
            await self.async_evaluate(reason="active")
        else:
            self._update_deviations(dt_util.utcnow())
            self._notify()

    async def async_set_away(self, away: bool) -> None:
        """Away state; every change re-evaluates all rooms."""
        self.data.away = away
        self._save()
        await self.async_evaluate(reason="away")

    async def async_set_plan(self, entity_id: str, plan: RoomPlan) -> None:
        """Store (or replace) the plan of a room."""
        self.data.rooms[entity_id] = plan
        if entity_id not in self.data.order:
            self.data.order.append(entity_id)
        self._save()
        if entity_id in self.orphaned:
            self._clear_orphaned(entity_id)
        self._subscribe_states()
        await self.async_evaluate([entity_id], reason="plan")

    async def async_delete_plan(self, entity_id: str) -> None:
        """Delete the plan, override and order entry of a room."""
        self.data.rooms.pop(entity_id, None)
        self.data.overrides.pop(entity_id, None)
        self._shadow.pop(entity_id, None)
        self.data.order = [e for e in self.data.order if e != entity_id]
        self.decisions.pop(entity_id, None)
        self._save()
        if entity_id in self.orphaned:
            self._clear_orphaned(entity_id)
        self._subscribe_states()
        await self.async_evaluate([], reason="plan")

    async def async_set_exception(
        self, entity_id: str, day: date, slots: tuple[Slot, ...] | None
    ) -> None:
        """Set (or with ``None`` remove) the exception of a room for a date."""
        plan = self.data.rooms[entity_id]
        exceptions = dict(plan.exceptions)
        if slots is None:
            exceptions.pop(day, None)
        else:
            exceptions[day] = slots
        self.data.rooms[entity_id] = replace(plan, exceptions=exceptions)
        self._save()
        await self.async_evaluate([entity_id], reason="exception")

    async def async_set_settings(self, settings: Settings) -> None:
        """Replace the settings; all rooms are re-evaluated (like the package)."""
        self.data.settings = settings
        self._save()
        await self.async_evaluate(reason="settings")

    async def async_boost(
        self, entity_id: str, minutes: int | None, temperature: float | None
    ) -> datetime:
        """Boost a room; returns the end of the boost."""
        now = dt_util.utcnow()
        duration = minutes if minutes is not None else self.data.settings.boost_minutes
        until = now + timedelta(minutes=duration)
        # Set the override first, so our own change is never taken as manual.
        override = Override(since=now, until=until, kind=OverrideKind.BOOST)
        stored = self.mode is Mode.CONTROL
        if stored:
            self.data.overrides[entity_id] = override
            self._shadow.pop(entity_id, None)
            self._save()
        else:
            # observe mode: in memory only, like every other observe-mode override
            self._shadow[entity_id] = override
        self._log(entity_id, "boost", until=until.isoformat(), stored=stored)
        state = self.hass.states.get(entity_id)
        if (
            self.mode is Mode.CONTROL
            and not self._legacy_blocking
            and self.data.active
            and state is not None
            and state.state not in UNAVAILABLE_STATES
        ):
            preset_modes = list(state.attributes.get(ATTR_PRESET_MODES) or [])
            if temperature is None and "boost" in preset_modes:
                target = Target(preset="boost")
            else:
                target = Target(
                    temperature=(
                        temperature
                        if temperature is not None
                        else self.data.settings.boost_temperature
                    )
                )
            actions = engine.apply_steps(
                target,
                state.attributes.get(ATTR_PRESET_MODE),
                _as_float(state.attributes.get(ATTR_TEMPERATURE)),
                preset_modes,
            )
            await self._async_execute(entity_id, actions)
        await self.async_evaluate([entity_id], reason="boost")
        return until

    async def async_reset_override(self, entity_id: str | None) -> list[str]:
        """End manual changes/boosts (``None`` = all); returns the rooms reset."""
        if entity_id is None:
            rooms = sorted(set(self.data.overrides) | set(self._shadow))
        else:
            rooms = [entity_id]
        stored = False
        for room in rooms:
            self._shadow.pop(room, None)
            if self.data.overrides.pop(room, None) is not None:
                self._log(room, "override_reset")
                stored = True
        if stored:
            self._save()
        await self.async_evaluate(rooms, reason="reset")
        return rooms

    async def async_import(self, data: HeizplanData) -> None:
        """Replace all data."""
        self.data = data
        self._shadow.clear()
        self.decisions.clear()
        self._save()
        self._check_orphans()
        self._subscribe_states()
        await self.async_evaluate(reason="import")

    # ------------------------------------------------------------------
    # diagnostics
    # ------------------------------------------------------------------

    def as_diagnostics(self) -> dict[str, Any]:
        """Runtime state for the diagnostics download."""
        next_change = self.next_change
        return {
            "mode": str(self.mode),
            "active": self.data.active,
            "away": self.data.away,
            "holidays": sorted(d.isoformat() for d in self.holidays),
            "next_change": (
                {
                    "at": next_change.at.isoformat(),
                    "entity_id": next_change.entity_id,
                    "target": target_value(next_change.target),
                }
                if next_change is not None
                else None
            ),
            "decisions": {e: d.as_dict() for e, d in sorted(self.decisions.items())},
            "deviations": dict(sorted(self.deviations.items())),
            "shadow_overrides": {e: o.to_dict() for e, o in sorted(self._shadow.items())},
            "orphaned": sorted(self.orphaned),
            "history": list(self.history),
        }


def _absence_bounds(absence: Absence, tz: tzinfo) -> tuple[datetime, datetime]:
    return (
        engine.localize(absence.start, tz).astimezone(UTC),
        engine.localize(absence.end, tz).astimezone(UTC),
    )


__all__ = ["HeizplanCoordinator", "NextChange", "RoomDecision", "orphaned_issue_id"]

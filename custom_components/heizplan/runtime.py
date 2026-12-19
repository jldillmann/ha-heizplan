"""Shared types of the runtime: the coordinator and its components.

* :class:`ChangeKind` - what changed when the coordinator notifies listeners
  (entities, components, the websocket API of the card).
* :class:`Component` - a part of the runtime with its own listeners and
  timers (``override_watch``, ``registry_watch``, ``presence``,
  ``preheat``). The coordinator starts and stops
  them. :class:`ComponentBase` does the bookkeeping (tracked unsubscribe
  callbacks, owned :class:`Timer` objects, ``spawn`` / ``every`` for tasks, the
  "Home Assistant started" hook).
* :class:`ClimateState` - the attributes of a Better Thermostat climate
  entity that matter for a decision.
* :class:`Snapshot` - the public, typed view of the runtime state used by
  the card's websocket API and diagnostics; :class:`RoomSnapshot` the view of
  one room used by room entities.
"""

from __future__ import annotations

import asyncio
from collections import deque
from collections.abc import Callable, Coroutine, Iterable, Mapping
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta
from enum import Flag, auto
import json
import math
import re
from typing import TYPE_CHECKING, Any, Protocol

from homeassistant.const import ATTR_TEMPERATURE, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import (
    CALLBACK_TYPE,
    Context,
    Event,
    EventStateChangedData,
    HomeAssistant,
    State,
    callback,
)
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import (
    async_track_point_in_utc_time,
    async_track_state_change_event,
    async_track_time_interval,
)
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from . import engine
from .const import (
    ATTR_BT_PRESET_TEMPERATURES,
    ATTR_CALL_FOR_HEAT,
    ATTR_CURRENT_TEMPERATURE,
    ATTR_DOOR_OPEN,
    ATTR_HEATING_BLOCKED_BY,
    ATTR_HVAC_ACTION,
    ATTR_PRESET_MODE,
    ATTR_PRESET_MODES,
    ATTR_WINDOW_OPEN,
    BETTER_THERMOSTAT,
    CLIMATE_DOMAIN,
    DOMAIN,
    EVENT_HEIZPLAN,
    HVAC_OFF,
    SERVICE_SET_PRESET_MODE,
    SERVICE_SET_TEMPERATURE,
)
from .engine import Action, HeatDemand, Outlook, Reason, Rise, RoomStatus, SetPreset, Target
from .issues import set_issue
from .settings import Settings

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

UNAVAILABLE_STATES = frozenset({STATE_UNAVAILABLE, STATE_UNKNOWN})
HISTORY = 50  # entries of the event log kept for diagnostics
# Events of the log that also go on the event bus (``heizplan_event``) for the logbook.
LOGBOOK_EVENTS = frozenset(
    {
        "set",  # target set at a room
        "manual_change",  # manual change detected
        "override_expired",  # manual change or boost ended by itself
        "override_reset",  # manual change or boost ended by an action
        "boost",  # boost started
        "away",  # away switched on or off
        "overrides_cleared",  # manual changes and boosts ended by an automatic away
        "absence_set",  # absence planned
        "absence_started",  # a planned absence begins
        "absence_ended",  # absence ended (by itself, by an action) or deleted
        "room_paused",  # plan of a room paused
        "room_resumed",  # plan of a room resumed
        "exception_set",  # exception of a day set or removed (action, quick action)
        "backup",  # backup file written
    }
)


class ChangeKind(Flag):
    """What changed. Each notification carries the kinds of that one change
    (always with ``DECISIONS`` after an evaluation); a listener is only called
    if they overlap the kinds it registered for."""

    ROOMS = auto()  # plans added, removed or renamed; rooms orphaned or restored
    SETTINGS = auto()  # settings, absences
    STATE = auto()  # master switch, away, overrides
    DECISIONS = auto()  # decisions, next change, deviations
    HEAT = auto()  # heat demand only: current temperature, window, hvac action, summer mode
    ALL = ROOMS | SETTINGS | STATE | DECISIONS | HEAT
    # The runtime stopped (unload); not part of ALL, ask for it explicitly.
    STOPPED = auto()


type ChangeListener = Callable[[ChangeKind], None]
# ``entity_ids``: the rooms the change is about; None = any or all rooms
# (global changes such as settings, the master switch or a full evaluation).
type RoomChangeListener = Callable[[ChangeKind, frozenset[str] | None], None]


class ChangeNotifier:
    """Listeners told what changed (base of the coordinator)."""

    def __init__(self) -> None:
        self._listeners: list[tuple[RoomChangeListener, ChangeKind]] = []

    @callback
    def async_add_listener(
        self, update_callback: ChangeListener, kinds: ChangeKind = ChangeKind.ALL
    ) -> CALLBACK_TYPE:
        """Call ``update_callback(kind)`` whenever something of ``kinds`` changes."""
        return self.async_add_room_listener(lambda kind, _ids: update_callback(kind), kinds)

    @callback
    def async_add_room_listener(
        self, update_callback: RoomChangeListener, kinds: ChangeKind = ChangeKind.ALL
    ) -> CALLBACK_TYPE:
        """Like :meth:`async_add_listener`, also told which rooms changed."""
        listener = (update_callback, kinds)
        self._listeners.append(listener)

        @callback
        def remove() -> None:
            if listener in self._listeners:
                self._listeners.remove(listener)

        return remove

    @callback
    def notify(self, kind: ChangeKind, entity_ids: Iterable[str] | None = None) -> None:
        """Tell the listeners interested in ``kind`` (about ``entity_ids``, None = all)."""
        rooms = frozenset(entity_ids) if entity_ids is not None else None
        for update_callback, kinds in list(self._listeners):
            if kinds & kind:
                update_callback(kind, rooms)


class Component(Protocol):
    """A part of the runtime that owns listeners or timers."""

    async def async_start(self) -> None:
        """Subscribe to whatever the component needs."""

    def async_stop(self) -> None:
        """Cancel all listeners and timers (a callback)."""


class Timer:
    """A re-armable one-shot timer (fires a callback, then is idle again)."""

    def __init__(
        self, hass: HomeAssistant, action: Callable[[datetime], None] | None = None
    ) -> None:
        self.hass = hass
        self.action = action
        self._unsub: CALLBACK_TYPE | None = None

    @property
    def armed(self) -> bool:
        """Whether a firing is pending."""
        return self._unsub is not None

    def at(self, when: datetime, action: Callable[[datetime], None] | None = None) -> None:
        """Fire at ``when`` (at once if it is past); replaces a pending firing.

        ``action`` replaces the callback given at construction.
        """
        self.cancel()
        if action is not None:
            self.action = action
        self._unsub = async_track_point_in_utc_time(self.hass, self._fire, when)

    def after(self, delay: timedelta, action: Callable[[datetime], None] | None = None) -> None:
        """Fire after ``delay``; replaces a pending firing."""
        self.at(dt_util.utcnow() + delay, action)

    def cancel(self) -> None:
        """Drop a pending firing."""
        if self._unsub is not None:
            self._unsub()
            self._unsub = None

    @callback
    def _fire(self, now: datetime) -> None:
        self._unsub = None
        if self.action is not None:
            self.action(now)


class ComponentBase:
    """Bookkeeping shared by the components of the runtime.

    * :meth:`track` remembers unsubscribe callbacks; :meth:`timer` creates
      timers; :meth:`async_stop` cancels both (and calls :meth:`on_stop`).
    * :meth:`async_start` calls :meth:`on_start` (subscribe to what is
      needed right away) and :meth:`on_started` once Home Assistant runs
      (a callback; before the coordinator's first evaluation).
    * :meth:`track_rooms` follows the state changes of the planned
      thermostats (re-subscribed when the rooms change, released on stop).
    """

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        self.coordinator = coordinator
        self.hass: HomeAssistant = coordinator.hass
        self._unsubs: list[CALLBACK_TYPE] = []
        self._timers: list[Timer] = []
        self._room_action: Callable[[Event[EventStateChangedData]], None] | None = None
        self._room_extra: Callable[[], Iterable[str]] | None = None
        self._tracked_rooms: frozenset[str] | None = None  # None: no subscription
        self._unsub_rooms: CALLBACK_TYPE | None = None

    async def async_start(self) -> None:
        """Subscribe (:meth:`on_start`); :meth:`on_started` once Home Assistant runs."""
        self.on_start()
        self.track(async_at_started(self.hass, self._async_on_ha_started))

    @callback
    def async_stop(self) -> None:
        """Cancel all tracked listeners and timers."""
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        for timer in self._timers:
            timer.cancel()
        self.on_stop()

    def on_start(self) -> None:
        """Hook: subscribe to what is needed from the start."""

    def on_started(self) -> None:
        """Hook: Home Assistant is running."""

    def on_stop(self) -> None:
        """Hook: release what is not tracked (state subscriptions, flags)."""

    def track(self, unsub: CALLBACK_TYPE) -> None:
        """Call ``unsub`` on stop."""
        self._unsubs.append(unsub)

    def timer(self, action: Callable[[datetime], None] | None = None) -> Timer:
        """A timer cancelled on stop."""
        timer = Timer(self.hass, action)
        self._timers.append(timer)
        return timer

    def spawn(
        self, coro: Coroutine[Any, Any, Any], name: str, *, background: bool = False
    ) -> asyncio.Task[Any]:
        """Run ``coro`` as a task of the config entry (the only way components start tasks).

        A normal task is awaited by Home Assistant when the entry unloads and holds up
        startup; with ``background=True`` it is cancelled on unload and never blocks
        startup (for work that may wait, such as loads from other integrations).
        """
        entry = self.coordinator.entry
        if background:
            return entry.async_create_background_task(self.hass, coro, name)
        return entry.async_create_task(self.hass, coro, name)

    def every(
        self, interval: timedelta, async_action: Callable[[], Coroutine[Any, Any, None]]
    ) -> None:
        """Run ``async_action()`` as a background task every ``interval`` (until stop)."""

        @callback
        def fire(_now: datetime) -> None:
            self.spawn(async_action(), f"heizplan_{type(self).__name__}_every", background=True)

        self.track(async_track_time_interval(self.hass, fire, interval))

    def planned_rooms(self) -> frozenset[str]:
        """Thermostats with a plan that exist (rooms minus orphaned)."""
        coordinator = self.coordinator
        return frozenset(set(coordinator.data.rooms) - coordinator.registry.orphaned)

    @property
    def tracked_rooms(self) -> frozenset[str]:
        """The thermostats :meth:`track_rooms` currently follows."""
        return self._tracked_rooms or frozenset()

    def track_rooms(
        self,
        action: Callable[[Event[EventStateChangedData]], None],
        *,
        extra: Callable[[], Iterable[str]] | None = None,
    ) -> None:
        """Call ``action`` on every state change of the planned thermostats.

        ``extra`` adds more entities to follow. On ``ChangeKind.ROOMS``
        :meth:`on_rooms_changed` runs (default: re-subscribe); call
        :meth:`retrack_rooms` when ``extra`` changes for other reasons. The
        subscription is released on stop.
        """
        self._room_action = action
        self._room_extra = extra
        self.track(
            self.coordinator.async_add_listener(self._async_retrack_on_rooms, ChangeKind.ROOMS)
        )
        self.track(self._release_rooms)
        self.retrack_rooms()

    def retrack_rooms(self) -> None:
        """Follow the current planned thermostats (no-op if they did not change)."""
        if self._room_action is None:
            return
        wanted = self.planned_rooms()
        if self._room_extra is not None:
            wanted |= frozenset(self._room_extra())
        if wanted == self._tracked_rooms:
            return
        self._release_rooms()
        self._tracked_rooms = wanted
        if wanted:
            self._unsub_rooms = async_track_state_change_event(
                self.hass, sorted(wanted), self._room_action
            )

    def on_rooms_changed(self) -> None:
        """Hook: the rooms changed (after :meth:`track_rooms`); re-subscribes by default.

        An override must call :meth:`retrack_rooms` itself.
        """
        self.retrack_rooms()

    @callback
    def _async_retrack_on_rooms(self, _kind: ChangeKind) -> None:
        self.on_rooms_changed()

    @callback
    def _release_rooms(self) -> None:
        if self._unsub_rooms is not None:
            self._unsub_rooms()
            self._unsub_rooms = None
        self._tracked_rooms = None

    @callback
    def _async_on_ha_started(self, _hass: HomeAssistant) -> None:
        self.on_started()


class FailureStreak:
    """Failed calls in a row of one target; raises a repair issue when it lasts.

    The first failure of a streak starts it. After ``after_failures`` failures in a
    row, or when a failure comes at least ``after`` after the first one, the repair
    issue ``issue_id`` is created (once). :meth:`succeeded` ends the streak and
    removes the issue; :meth:`close` does the same and ignores all later failures
    (the runtime stopped).
    """

    def __init__(
        self,
        hass: HomeAssistant,
        issue_id: str,
        *,
        translation_key: str,
        placeholders: Callable[[str], dict[str, str]],
        after_failures: int = 3,
        after: timedelta = timedelta(minutes=10),
    ) -> None:
        """``placeholders(error)`` gives the texts of the issue, called when it is raised."""
        self.hass = hass
        self.issue_id = issue_id
        self._translation_key = translation_key
        self._placeholders = placeholders
        self._after_failures = after_failures
        self._after = after
        self._since: datetime | None = None
        self.count = 0
        self.issue = False
        self._closed = False

    @property
    def active(self) -> bool:
        """Whether a streak is running."""
        return self.count > 0

    def failed(self, error: str) -> None:
        """Count a failure; raise the repair issue when the streak is long enough."""
        if self._closed:  # a call that was still running when the runtime stopped
            return
        now = dt_util.utcnow()
        if self._since is None:
            self._since = now
        self.count += 1
        if self.issue or (self.count < self._after_failures and now - self._since < self._after):
            return
        self.issue = True
        set_issue(
            self.hass,
            self.issue_id,
            True,
            translation_key=self._translation_key,
            placeholders=self._placeholders(error),
        )

    def succeeded(self) -> None:
        """End the streak; remove the repair issue if it was raised."""
        if self.issue:
            set_issue(self.hass, self.issue_id, False)
        self._since = None
        self.count = 0
        self.issue = False

    def close(self) -> None:
        """End the streak and count no more."""
        self._closed = True
        self.succeeded()


def service_error(key: str, **placeholders: str) -> ServiceValidationError:
    """A translated validation error (``exceptions`` of ``strings.json``)."""
    return ServiceValidationError(
        translation_domain=DOMAIN,
        translation_key=key,
        translation_placeholders=placeholders or None,
    )


def room_name(hass: HomeAssistant, entity_id: str) -> str:
    """Area of the thermostat (entity or device), else its name."""
    entry = er.async_get(hass).async_get(entity_id)
    area_id = entry.area_id if entry is not None else None
    if entry is not None and area_id is None and entry.device_id is not None:
        device = dr.async_get(hass).async_get(entry.device_id)
        area_id = device.area_id if device is not None else None
    area = ar.async_get(hass).async_get_area(area_id) if area_id else None
    if area is not None:
        return area.name
    state = hass.states.get(entity_id)
    return str(state.attributes.get("friendly_name") or entity_id) if state else entity_id


def better_thermostats(hass: HomeAssistant) -> set[str]:
    """Enabled Better Thermostat climate entities (with or without a plan)."""
    return {
        entry.entity_id
        for entry in er.async_get(hass).entities.values()
        if entry.platform == BETTER_THERMOSTAT
        and entry.domain == CLIMATE_DOMAIN
        and entry.disabled_by is None
    }


def target_value(target: Target | None) -> float | str | None:
    """Temperature or preset of a target (for attributes and diagnostics)."""
    if target is None:
        return None
    return target.temperature if target.temperature is not None else target.preset


def describe(action: Action) -> str:
    """Action as ``<service>:<value>`` (event log, decisions)."""
    if isinstance(action, SetPreset):
        return f"{SERVICE_SET_PRESET_MODE}:{action.preset}"
    return f"{SERVICE_SET_TEMPERATURE}:{action.temperature}"


_NUMBER = re.compile(r"[+-]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?")  # ASCII, as in JS


def parse_temperature(value: Any) -> float | None:
    """A finite number, or text that is one (``" 21.5 "``); None otherwise.

    The same rule as ``parseTemperature`` in the card (``frontend/src/entities.ts``),
    checked by the shared vectors in ``tests/integration/test_contract.py``.
    """
    if isinstance(value, bool):
        return None
    if isinstance(value, int | float):
        result = float(value)
    elif isinstance(value, str) and _NUMBER.fullmatch(text := value.strip()):
        result = float(text)
    else:
        return None
    return result if math.isfinite(result) else None


def state_number(hass: HomeAssistant, entity_id: str, attribute: str | None = None) -> float | None:
    """The state (or ``attribute``) of ``entity_id`` as a finite number, else None.

    Missing entities, ``unavailable``/``unknown``, text and NaN/infinity are None
    (the rules of :func:`parse_temperature`).
    """
    state = hass.states.get(entity_id)
    if state is None:
        return None
    return parse_temperature(state.attributes.get(attribute) if attribute else state.state)


def outdoor_temperature(hass: HomeAssistant, settings: Settings) -> float | None:
    """Outdoor temperature of ``settings.outdoor_sensor`` (sensor state or weather
    attribute); None if not configured or unknown."""
    source = settings.outdoor_sensor
    if not source:
        return None
    return state_number(hass, source, "temperature" if source.startswith("weather.") else None)


def _reject_constant(name: str) -> None:
    raise ValueError(name)  # NaN, Infinity: not JSON for the card either


def parse_preset_temperatures(value: Any) -> dict[str, float]:
    """``bt_preset_temperatures`` (preset in lower case -> °C), without unusable entries.

    Better Thermostat sends a mapping, some versions a JSON text of one. The same rule as
    ``btPresetTemperatures`` in the card.
    """
    if isinstance(value, str):
        try:
            value = json.loads(value, parse_constant=_reject_constant)
        except ValueError:
            return {}
    if not isinstance(value, Mapping):
        return {}
    return {str(k).lower(): t for k, v in value.items() if (t := parse_temperature(v)) is not None}


@dataclass(frozen=True, slots=True)
class ClimateState:
    """What a decision needs to know about a climate entity."""

    preset: str | None
    temperature: float | None
    preset_modes: list[str]
    current_temperature: float | None = None  # measured by the thermostat
    call_for_heat: bool | None = None  # BT: outdoor temperature below the cut-off (not summer)
    hvac_action: str | None = None  # "heating" while it heats, "idle" once satisfied
    heating_blocked_by: str | None = None  # newer BT: why it may not heat (None: nothing)
    window_open: bool = False  # Better Thermostat window detection
    door_open: bool = False  # Better Thermostat door contact (heat demand: like a window)
    hvac_on: bool = True  # the thermostat is not switched off
    preset_temperatures: Mapping[str, float] = field(default_factory=dict)  # BT: preset -> °C

    @classmethod
    def from_state(cls, state: State | None) -> ClimateState | None:
        """Read a state; None while the entity is missing or unavailable."""
        if state is None or state.state in UNAVAILABLE_STATES:
            return None
        attributes = state.attributes
        call_for_heat = attributes.get(ATTR_CALL_FOR_HEAT)
        hvac_action = attributes.get(ATTR_HVAC_ACTION)
        blocked_by = attributes.get(ATTR_HEATING_BLOCKED_BY)
        return cls(
            preset=attributes.get(ATTR_PRESET_MODE),
            temperature=parse_temperature(attributes.get(ATTR_TEMPERATURE)),
            preset_modes=list(attributes.get(ATTR_PRESET_MODES) or []),
            current_temperature=parse_temperature(attributes.get(ATTR_CURRENT_TEMPERATURE)),
            call_for_heat=None if call_for_heat is None else bool(call_for_heat),
            hvac_action=None if hvac_action is None else str(hvac_action),
            heating_blocked_by=str(blocked_by) if blocked_by else None,
            window_open=bool(attributes.get(ATTR_WINDOW_OPEN)),
            door_open=bool(attributes.get(ATTR_DOOR_OPEN)),
            hvac_on=state.state != HVAC_OFF,
            preset_temperatures=parse_preset_temperatures(
                attributes.get(ATTR_BT_PRESET_TEMPERATURES)
            ),
        )

    def steps(self, target: Target) -> list[Action]:
        """Climate actions needed to reach ``target`` from this state."""
        return engine.apply_steps(target, self.preset, self.temperature, self.preset_modes)

    def heat(self, target: Target | None) -> HeatDemand:
        """Heat demand of the room when ``target`` applies."""
        return engine.heat_demand(
            target,
            current=self.current_temperature,
            setpoint=self.temperature,
            preset_temperatures=self.preset_temperatures,
            hvac_on=self.hvac_on,
            window_open=self.window_open,
            door_open=self.door_open,
            call_for_heat=self.call_for_heat,
            hvac_action=self.hvac_action,
            blocked_by=self.heating_blocked_by,
        )


@dataclass(frozen=True, slots=True)
class RoomDecision:
    """Last decision for one room."""

    reason: Reason  # why the room gets (or does not get) the target
    target: Target | None
    actions: tuple[str, ...]  # climate actions needed to reach the target
    timestamp: datetime  # when the decision was made
    since: datetime  # since when the current target applies
    status: RoomStatus  # what the room is doing, for people (see engine.outlook)
    until: datetime | None  # end of a manual change, boost or planned absence
    next_at: datetime | None  # next slot change (status ``plan`` only)
    next_target: Target | None  # what applies from ``next_at``
    can_boost: bool  # a boost can be started (plan running, no boost yet)

    @classmethod
    def follow(
        cls,
        previous: RoomDecision | None,
        reason: Reason,
        target: Target | None,
        actions: tuple[str, ...],
        *,
        now: datetime,
        outlook: Outlook,
        can_boost: bool = False,
    ) -> RoomDecision:
        """Decision at ``now``; ``since`` is kept while the target stays the same."""
        same = previous is not None and previous.target == target
        return cls(
            reason=reason,
            target=target,
            actions=actions,
            timestamp=now,
            since=previous.since if previous is not None and same else now,
            status=outlook.status,
            until=outlook.until,
            next_at=outlook.next_at,
            next_target=outlook.next_target,
            can_boost=can_boost,
        )

    def as_dict(self) -> dict[str, Any]:
        return {
            "reason": str(self.reason),
            "target": target_value(self.target),
            "actions": list(self.actions),
            "timestamp": self.timestamp.isoformat(),
            "since": self.since.isoformat(),
            "status": str(self.status),
            "until": self.until.isoformat() if self.until else None,
            "next_at": self.next_at.isoformat() if self.next_at else None,
            "next_target": target_value(self.next_target),
            "can_boost": self.can_boost,
        }


@dataclass(frozen=True, slots=True)
class Deviation:
    """A thermostat that still differs from the decided target."""

    entity_id: str
    target: Target
    preset_mode: str | None  # what the thermostat is set to
    temperature: float | None
    since: datetime  # since when the target applies

    def as_dict(self) -> dict[str, Any]:
        return {
            "entity_id": self.entity_id,
            "target": target_value(self.target),
            "preset_mode": self.preset_mode,
            "temperature": self.temperature,
            "since": self.since.isoformat(),
        }


@dataclass(frozen=True, slots=True)
class NextChange:
    """Next planned switching point."""

    at: datetime
    entity_id: str | None  # None: absence start/end (affects all rooms)
    target: Target | None

    def as_dict(self) -> dict[str, Any]:
        return {
            "at": self.at.isoformat(),
            "entity_id": self.entity_id,
            "target": target_value(self.target),
        }


class EventLog(deque[dict[str, Any]]):
    """The last :data:`HISTORY` runtime events (diagnostics).

    With ``hass`` the events of :data:`LOGBOOK_EVENTS` are also fired on the
    event bus as ``heizplan_event`` (see :mod:`.logbook`), in the ``context`` of
    whoever caused them (the climate call of Heizplan, the user who changed a
    thermostat).
    """

    def __init__(self, hass: HomeAssistant | None = None) -> None:
        super().__init__(maxlen=HISTORY)
        self.hass = hass

    def add(
        self, entity_id: str | None, event: str, *, context: Context | None = None, **details: Any
    ) -> None:
        entry = {
            "time": dt_util.utcnow().isoformat(),
            "entity_id": entity_id,
            "event": event,
            **details,
        }
        self.append(entry)
        if self.hass is not None and event in LOGBOOK_EVENTS:
            self.hass.bus.async_fire(EVENT_HEIZPLAN, entry, context=context)


@dataclass(frozen=True, slots=True)
class RoomSnapshot:
    """Typed, read-only view of one room (what room entities read)."""

    entity_id: str
    decision: RoomDecision | None  # None until the room was evaluated
    deviation: Deviation | None
    orphaned: bool
    window_open_since: datetime | None
    offline_since: datetime | None
    enabled: bool  # plan of the room runs (False: paused or no plan)
    heat: HeatDemand  # planned and current temperature, demand, heating, blocked by


def heat_as_dict(heat: Mapping[str, HeatDemand]) -> dict[str, Any]:
    """The ``heat`` key of the card state (also sent alone in a partial update)."""
    return {e: h.as_dict() for e, h in sorted(heat.items())}


@dataclass(frozen=True, slots=True)
class Snapshot:
    """Typed, read-only view of the runtime state."""

    active: bool  # master switch
    away: bool  # nobody at home
    holidays: frozenset[date]  # holidays the decisions use
    next_change: NextChange | None
    decisions: Mapping[str, RoomDecision]
    deviations: Mapping[str, Deviation]
    orphaned: frozenset[str]
    windows: Mapping[str, datetime]  # rooms with an open window, since when
    offline: Mapping[str, datetime]  # unreachable thermostats with a plan, since when
    history: tuple[Mapping[str, Any], ...]
    doors: Mapping[str, datetime] = field(default_factory=dict)  # rooms with an open door
    away_source: str | None = None  # who changed the away state last
    away_since: datetime | None = None  # when the away state changed last
    away_due: datetime | None = None  # presence: away from then on unless someone returns
    backup_last: datetime | None = None  # last successful backup file write
    heat: Mapping[str, HeatDemand] = field(default_factory=dict)  # per room with a plan
    next_rise: Rise | None = None  # next planned rise of a target temperature

    def as_dict(self, *, detail: bool = True) -> dict[str, Any]:
        """JSON-friendly form (nothing personal in it).

        ``detail=False`` leaves out ``history`` (the card does not show it);
        diagnostics have it.
        """
        state: dict[str, Any] = {
            "active": self.active,
            "away": self.away,
            "holidays": sorted(d.isoformat() for d in self.holidays),
            "next_change": self.next_change.as_dict() if self.next_change else None,
            "decisions": {e: d.as_dict() for e, d in sorted(self.decisions.items())},
            "deviations": {e: d.as_dict() for e, d in sorted(self.deviations.items())},
            "orphaned": sorted(self.orphaned),
            "windows_open": {e: t.isoformat() for e, t in sorted(self.windows.items())},
            "doors_open": {e: t.isoformat() for e, t in sorted(self.doors.items())},
            "thermostats_offline": {e: t.isoformat() for e, t in sorted(self.offline.items())},
            "heat": heat_as_dict(self.heat),
            "next_rise": self.next_rise.as_dict() if self.next_rise else None,
        }
        if detail:
            state["history"] = [dict(h) for h in self.history]
        return {
            **state,
            "away_source": self.away_source,
            "away_since": self.away_since.isoformat() if self.away_since else None,
            "away_due": self.away_due.isoformat() if self.away_due else None,
            "backup_last": self.backup_last.isoformat() if self.backup_last else None,
        }

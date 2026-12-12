"""Open windows and unreachable thermostats of the rooms.

Window open
    Better Thermostat's ``window_open`` attribute of every room with a plan
    and of every Better Thermostat climate entity.

Unreachable
    A thermostat with a plan that is missing, ``unavailable`` or ``unknown``.

Rooms are tracked once Home Assistant runs. A change is published through
``coordinator.notify(ChangeKind.STATE, {entity_id})`` (the sensors
``sensor.heizplan_fenster_offen`` and ``sensor.heizplan_thermostate_offline``,
the card and diagnostics read :attr:`RoomWatch.windows` and
:attr:`RoomWatch.offline` through ``coordinator.snapshot()``). Components
that react to the start and the end of a window or an outage (the notices of
:mod:`.notifications`) register with :meth:`RoomWatch.add_listener`.
"""

from __future__ import annotations

from collections.abc import Callable, Mapping
from datetime import datetime
from enum import StrEnum
from typing import TYPE_CHECKING, Any

from homeassistant.core import (
    CALLBACK_TYPE,
    Event,
    EventStateChangedData,
    State,
    callback,
)
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.util import dt as dt_util

from .const import ATTR_WINDOW_OPEN, CLIMATE_DOMAIN
from .runtime import UNAVAILABLE_STATES, ChangeKind, ComponentBase

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

BETTER_THERMOSTAT = "better_thermostat"


class WatchKind(StrEnum):
    """What is watched."""

    WINDOW = "window"
    OFFLINE = "offline"


# (kind, entity_id, since, dropped): ``since`` is the start of the window or the
# outage, None when it ended; ``dropped``: it ended because the room is no
# longer watched (not because the window closed or the thermostat came back)
type WatchListener = Callable[[WatchKind, str, datetime | None, bool], None]


def _window_open(state: State | None) -> bool:
    return (
        state is not None
        and state.state not in UNAVAILABLE_STATES
        and bool(state.attributes.get(ATTR_WINDOW_OPEN))
    )


def as_attributes(since: Mapping[str, datetime]) -> dict[str, Any]:
    """``rooms`` and ``since`` attributes of the sensors."""
    rooms = sorted(since)
    return {"rooms": rooms, "since": {e: since[e].isoformat() for e in rooms}}


class RoomWatch(ComponentBase):
    """Open windows and unreachable thermostats (since when)."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self.windows: dict[str, datetime] = {}  # entity_id -> open since
        self.offline: dict[str, datetime] = {}  # entity_id -> unreachable since
        self._listeners: list[WatchListener] = []
        self._rooms: frozenset[str] = frozenset()  # thermostats with a plan
        self._tracked: frozenset[str] = frozenset()
        self._started = False
        self._unsub_states: CALLBACK_TYPE | None = None

    @callback
    def add_listener(self, listener: WatchListener) -> CALLBACK_TYPE:
        """Call ``listener(kind, entity_id, since, dropped)`` when a watch begins or ends."""
        self._listeners.append(listener)

        @callback
        def remove() -> None:
            if listener in self._listeners:
                self._listeners.remove(listener)

        return remove

    def on_start(self) -> None:
        """Follow the plans and the registry; the thermostats once Home Assistant runs."""
        self.track(self.coordinator.async_add_listener(self._async_on_rooms, ChangeKind.ROOMS))
        self.track(
            self.hass.bus.async_listen(
                er.EVENT_ENTITY_REGISTRY_UPDATED,
                self._async_on_registry,
                event_filter=self._registry_filter,
            )
        )

    def on_started(self) -> None:
        """Track the rooms."""
        self._started = True
        self._subscribe()

    def on_stop(self) -> None:
        """Release the state subscription."""
        if self._unsub_states is not None:
            self._unsub_states()
            self._unsub_states = None
        self._started = False

    # ------------------------------------------------------------------
    # listeners
    # ------------------------------------------------------------------

    @callback
    def _async_on_rooms(self, _kind: ChangeKind) -> None:
        self._subscribe()

    @callback
    def _registry_filter(self, data: er.EventEntityRegistryUpdatedData) -> bool:
        """Better Thermostats (added, renamed, removed) and thermostats already tracked."""
        if not self._started:
            return False
        entity_ids = {data["entity_id"], data.get("old_entity_id")}
        if self._tracked.intersection(entity_ids):
            return True
        entry = er.async_get(self.hass).async_get(data["entity_id"])
        return (
            entry is not None
            and entry.platform == BETTER_THERMOSTAT
            and entry.domain == CLIMATE_DOMAIN
        )

    @callback
    def _async_on_registry(self, _event: Event[er.EventEntityRegistryUpdatedData]) -> None:
        self._subscribe()

    @callback
    def _async_on_state(self, event: Event[EventStateChangedData]) -> None:
        entity_id = event.data["entity_id"]
        if self._update(entity_id, event.data["new_state"]):
            self.coordinator.notify(ChangeKind.STATE, {entity_id})

    # ------------------------------------------------------------------
    # tracking
    # ------------------------------------------------------------------

    def _better_thermostats(self) -> set[str]:
        return {
            entry.entity_id
            for entry in er.async_get(self.hass).entities.values()
            if entry.platform == BETTER_THERMOSTAT and entry.domain == CLIMATE_DOMAIN
        }

    def _subscribe(self) -> None:
        """Follow the rooms with a plan (and all Better Thermostats for windows)."""
        if not self._started:
            return
        coordinator = self.coordinator
        rooms = set(coordinator.data.rooms).union(coordinator.decision_inputs().data.rooms)
        self._rooms = frozenset(rooms.difference(coordinator.registry.orphaned))
        wanted = self._rooms | frozenset(self._better_thermostats())
        changed = self._drop(self.windows, wanted, WatchKind.WINDOW)
        changed |= self._drop(self.offline, self._rooms, WatchKind.OFFLINE)
        for entity_id in wanted:
            if self._update(entity_id, self.hass.states.get(entity_id)):
                changed.add(entity_id)
        if wanted != self._tracked or self._unsub_states is None:
            if self._unsub_states is not None:
                self._unsub_states()
            self._tracked = frozenset(wanted)
            self._unsub_states = async_track_state_change_event(
                self.hass, sorted(wanted), self._async_on_state
            )
        if changed:
            coordinator.notify(ChangeKind.STATE, changed)

    def _drop(
        self, watches: dict[str, datetime], keep: frozenset[str], kind: WatchKind
    ) -> set[str]:
        """Stop following rooms no longer watched; return them."""
        dropped = {e for e in watches if e not in keep}
        for entity_id in dropped:
            del watches[entity_id]
            self._emit(kind, entity_id, None, dropped=True)
        return dropped

    def _update(self, entity_id: str, state: State | None) -> bool:
        """Follow one thermostat; True if a window or its reachability changed."""
        now = dt_util.utcnow()
        changed = self._set(self.windows, WatchKind.WINDOW, entity_id, _window_open(state), now)
        offline = entity_id in self._rooms and (state is None or state.state in UNAVAILABLE_STATES)
        since = state.last_changed if state is not None else now
        return self._set(self.offline, WatchKind.OFFLINE, entity_id, offline, since) or changed

    def _set(
        self,
        watches: dict[str, datetime],
        kind: WatchKind,
        entity_id: str,
        active: bool,
        since: datetime,
    ) -> bool:
        if active and entity_id not in watches:
            watches[entity_id] = since
            self._emit(kind, entity_id, since)
            return True
        if active or entity_id not in watches:
            return False
        del watches[entity_id]
        self._emit(kind, entity_id, None)
        return True

    def _emit(
        self, kind: WatchKind, entity_id: str, since: datetime | None, *, dropped: bool = False
    ) -> None:
        for listener in list(self._listeners):
            listener(kind, entity_id, since, dropped)

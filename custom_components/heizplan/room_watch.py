"""Open windows and unreachable thermostats of the rooms.

Window open, door open
    Better Thermostat's ``window_open`` and ``door_open`` attributes of every
    room with a plan and of every Better Thermostat climate entity.

Unreachable
    A thermostat with a plan that is missing, ``unavailable`` or ``unknown``.

Rooms are tracked once Home Assistant runs. A change is published through
``coordinator.notify(ChangeKind.STATE, {entity_id})`` (the sensors
``sensor.heizplan_fenster_offen``, ``sensor.heizplan_turen_offen`` and
``sensor.heizplan_thermostate_offline``, the card and diagnostics read
:attr:`RoomWatch.windows`, :attr:`RoomWatch.doors` and
:attr:`RoomWatch.offline` through ``coordinator.snapshot()``). Components
that react to the start and the end of a window, a door or an outage (the notices of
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
from homeassistant.util import dt as dt_util

from .const import ATTR_DOOR_OPEN, ATTR_WINDOW_OPEN, BETTER_THERMOSTAT, CLIMATE_DOMAIN
from .runtime import UNAVAILABLE_STATES, ChangeKind, ComponentBase, better_thermostats

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator


class WatchKind(StrEnum):
    """What is watched."""

    WINDOW = "window"
    DOOR = "door"
    OFFLINE = "offline"


# (kind, entity_id, since, dropped): ``since`` is the start of the window or the
# outage, None when it ended; ``dropped``: it ended because the room is no
# longer watched (not because the window closed or the thermostat came back)
type WatchListener = Callable[[WatchKind, str, datetime | None, bool], None]


def _attribute_set(state: State | None, attribute: str) -> bool:
    """A Better Thermostat flag (``window_open``, ``door_open``) that is true."""
    return (
        state is not None
        and state.state not in UNAVAILABLE_STATES
        and bool(state.attributes.get(attribute))
    )


def as_attributes(since: Mapping[str, datetime]) -> dict[str, Any]:
    """``rooms`` and ``since`` attributes of the sensors."""
    rooms = sorted(since)
    return {"rooms": rooms, "since": {e: since[e].isoformat() for e in rooms}}


class RoomWatch(ComponentBase):
    """Open windows, open doors and unreachable thermostats (since when)."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self.windows: dict[str, datetime] = {}  # entity_id -> open since
        self.doors: dict[str, datetime] = {}  # entity_id -> open since
        self.offline: dict[str, datetime] = {}  # entity_id -> unreachable since
        self._listeners: list[WatchListener] = []
        self._rooms: frozenset[str] = frozenset()  # thermostats with a plan
        self._started = False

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
        """Follow the registry; the plans and thermostats once Home Assistant runs."""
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
        self._refresh()
        self.track_rooms(self._async_on_state, extra=lambda: better_thermostats(self.hass))

    def on_stop(self) -> None:
        """Nothing is followed any more."""
        self._started = False

    # ------------------------------------------------------------------
    # listeners
    # ------------------------------------------------------------------

    def on_rooms_changed(self) -> None:
        """Plans added, removed or renamed: drop, update and re-subscribe."""
        self._refresh()

    @callback
    def _registry_filter(self, data: er.EventEntityRegistryUpdatedData) -> bool:
        """Better Thermostats (added, renamed, removed) and thermostats already tracked."""
        if not self._started:
            return False
        entity_ids = {data["entity_id"], data.get("old_entity_id")}
        if self.tracked_rooms.intersection(entity_ids):
            return True
        entry = er.async_get(self.hass).async_get(data["entity_id"])
        return (
            entry is not None
            and entry.platform == BETTER_THERMOSTAT
            and entry.domain == CLIMATE_DOMAIN
        )

    @callback
    def _async_on_registry(self, _event: Event[er.EventEntityRegistryUpdatedData]) -> None:
        self._refresh()

    @callback
    def _async_on_state(self, event: Event[EventStateChangedData]) -> None:
        entity_id = event.data["entity_id"]
        if self._update(entity_id, event.data["new_state"]):
            self.coordinator.notify(ChangeKind.STATE, {entity_id})

    # ------------------------------------------------------------------
    # tracking
    # ------------------------------------------------------------------

    def _refresh(self) -> None:
        """Follow the rooms with a plan (and all Better Thermostats for windows and doors)."""
        if not self._started:
            return
        self._rooms = self.planned_rooms()
        wanted = self._rooms | frozenset(better_thermostats(self.hass))
        changed = self._drop(self.windows, wanted, WatchKind.WINDOW)
        changed |= self._drop(self.doors, wanted, WatchKind.DOOR)
        changed |= self._drop(self.offline, self._rooms, WatchKind.OFFLINE)
        for entity_id in wanted:
            if self._update(entity_id, self.hass.states.get(entity_id)):
                changed.add(entity_id)
        self.retrack_rooms()
        if changed:
            self.coordinator.notify(ChangeKind.STATE, changed)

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
        """Follow one thermostat; True if a window, a door or its reachability changed."""
        now = dt_util.utcnow()
        window = _attribute_set(state, ATTR_WINDOW_OPEN)
        door = _attribute_set(state, ATTR_DOOR_OPEN)
        changed = self._set(self.windows, WatchKind.WINDOW, entity_id, window, now)
        changed |= self._set(self.doors, WatchKind.DOOR, entity_id, door, now)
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

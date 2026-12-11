"""Window-open notices and outage warnings (the package's ``heizplan_fenster_*``
and ``heizplan_stoerung_hinweis``), with one timer per room instead of
template sensors updated every minute.

Window open
    Better Thermostat's ``window_open`` attribute of every room with a plan
    and of every Better Thermostat climate entity. After
    ``Settings.window_minutes`` a notice is sent (``Settings.window_notice``),
    unless the outdoor sensor is warmer than ``window_outdoor_max``. The
    Mobile App notice has two buttons: ``HEIZPLAN_SNOOZE|<entity>`` reminds
    again after ``window_snooze_minutes`` if the window is still open,
    ``HEIZPLAN_IGNORE|<entity>`` stops reminders until the window closes.
    Closing the window removes the notice.

Outage
    A thermostat with a plan that is missing, ``unavailable`` or ``unknown``
    for ``Settings.outage_minutes`` is reported (``Settings.outage_notice``).
    When it is back, the Mobile App notice is removed and the notify
    entities (which cannot remove a message) are told it is back.

Rooms are tracked once Home Assistant runs. The sensors
``sensor.heizplan_fenster_offen`` and ``sensor.heizplan_thermostate_offline`` listen to
this component (``ChangeKind.STATE``). Sending: :mod:`.notifier` (observe
mode: log only).
"""

from __future__ import annotations

from collections.abc import Callable, Coroutine
from dataclasses import dataclass
from datetime import datetime, timedelta
import math
from typing import TYPE_CHECKING, Any

from homeassistant.const import EVENT_SERVICE_REGISTERED, EVENT_SERVICE_REMOVED
from homeassistant.core import (
    CALLBACK_TYPE,
    Event,
    EventStateChangedData,
    HomeAssistant,
    State,
    callback,
)
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import (
    async_track_point_in_utc_time,
    async_track_state_change_event,
)
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from .const import ATTR_WINDOW_OPEN, CLIMATE_DOMAIN
from .notifier import NOTIFY_DOMAIN, Notice, Notifier
from .runtime import UNAVAILABLE_STATES, ChangeKind, ChangeNotifier

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator
    from .settings import Settings

EVENT_NOTIFICATION_ACTION = "mobile_app_notification_action"
ACTION_SNOOZE = "HEIZPLAN_SNOOZE"
ACTION_IGNORE = "HEIZPLAN_IGNORE"
WINDOW_TAG = "heizplan_fenster_"
OUTAGE_TAG = "heizplan_stoerung_"
BETTER_THERMOSTAT = "better_thermostat"


@dataclass(slots=True)
class Watch:
    """An open window or an unreachable thermostat of one room."""

    since: datetime
    notified: bool = False  # a notice was sent (and may be removed again)
    ignored: bool = False  # "Ignorieren": no reminders until closed
    unsub: CALLBACK_TYPE | None = None

    def cancel(self) -> None:
        if self.unsub is not None:
            self.unsub()
            self.unsub = None

    def arm(self, hass: HomeAssistant, at: datetime, action: Callable[[], None]) -> None:
        """Call ``action`` at ``at`` (at once if it is past)."""
        self.cancel()

        @callback
        def _fire(_now: datetime) -> None:
            self.unsub = None
            action()

        self.unsub = async_track_point_in_utc_time(hass, _fire, at)


def _local_number(value: float) -> str:
    return f"{value:.1f}".replace(".", ",")


def _minutes(since: datetime, now: datetime) -> int:
    return round((now - since).total_seconds() / 60)


def room_name(hass: HomeAssistant, entity_id: str) -> str:
    """Area of the thermostat (entity or device), else its name (like the package)."""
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


def _window_open(state: State | None) -> bool:
    return (
        state is not None
        and state.state not in UNAVAILABLE_STATES
        and bool(state.attributes.get(ATTR_WINDOW_OPEN))
    )


class Notifications(ChangeNotifier):
    """Open windows and unreachable thermostats; sends the notices."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__()
        self.coordinator = coordinator
        self.hass: HomeAssistant = coordinator.hass
        self.notifier = Notifier(coordinator)
        self.windows: dict[str, Watch] = {}
        self.offline: dict[str, Watch] = {}
        self._rooms: frozenset[str] = frozenset()  # thermostats with a plan
        self._tracked: frozenset[str] = frozenset()
        self._started = False
        self._unsub_states: CALLBACK_TYPE | None = None
        self._unsubs: list[CALLBACK_TYPE] = []

    @property
    def settings(self) -> Settings:
        """Settings in use (observe mode: the package's, like the decisions)."""
        return self.coordinator.decision_inputs().data.settings

    async def async_start(self) -> None:
        """Track the rooms once Home Assistant runs; listen to buttons and actions."""
        coordinator = self.coordinator
        bus = self.hass.bus
        self._unsubs += [
            coordinator.async_add_listener(self._async_on_rooms, ChangeKind.ROOMS),
            coordinator.async_add_listener(self._async_on_settings, ChangeKind.SETTINGS),
            bus.async_listen(EVENT_NOTIFICATION_ACTION, self._async_on_button),
            bus.async_listen(EVENT_SERVICE_REGISTERED, self._async_on_service),
            bus.async_listen(EVENT_SERVICE_REMOVED, self._async_on_service),
            bus.async_listen(
                er.EVENT_ENTITY_REGISTRY_UPDATED,
                self._async_on_registry,
                event_filter=self._registry_filter,
            ),
            bus.async_listen(
                er.EVENT_ENTITY_REGISTRY_UPDATED,
                self._async_on_notify_registry,
                event_filter=self._notify_registry_filter,
            ),
            async_at_started(self.hass, self._async_on_started),
        ]

    @callback
    def async_stop(self) -> None:
        """Cancel all listeners and timers."""
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        if self._unsub_states is not None:
            self._unsub_states()
            self._unsub_states = None
        for watch in (*self.windows.values(), *self.offline.values()):
            watch.cancel()
        self._started = False

    # ------------------------------------------------------------------
    # listeners
    # ------------------------------------------------------------------

    @callback
    def _async_on_started(self, _hass: HomeAssistant) -> None:
        self._started = True
        self.notifier.check()
        self._subscribe()

    @callback
    def _async_on_rooms(self, _kind: ChangeKind) -> None:
        self._subscribe()

    @callback
    def _async_on_settings(self, _kind: ChangeKind) -> None:
        """New durations or targets: re-arm the timers of rooms not yet reported."""
        if not self._started:
            return
        self.notifier.check()
        for entity_id, watch in self.windows.items():
            if not watch.notified and not watch.ignored:
                self._arm_window(entity_id, watch, watch.since)
        for entity_id, watch in self.offline.items():
            if not watch.notified:
                self._arm_outage(entity_id, watch)

    @callback
    def _async_on_service(self, event: Event[Any]) -> None:
        if self._started and event.data.get("domain") == NOTIFY_DOMAIN:
            self.notifier.check()

    @callback
    def _registry_filter(self, data: er.EventEntityRegistryUpdatedData) -> bool:
        """Better Thermostats (added, renamed, removed) and thermostats already tracked."""
        entity_ids = {data["entity_id"], data.get("old_entity_id")}
        if self._started and self._tracked.intersection(entity_ids):
            return True
        entry = er.async_get(self.hass).async_get(data["entity_id"])
        return (
            self._started
            and entry is not None
            and entry.platform == BETTER_THERMOSTAT
            and entry.domain == CLIMATE_DOMAIN
        )

    @callback
    def _notify_registry_filter(self, data: er.EventEntityRegistryUpdatedData) -> bool:
        """Notify entities added, renamed, removed, enabled or disabled."""
        entity_ids = (data["entity_id"], str(data.get("old_entity_id") or ""))
        return self._started and any(e.startswith(f"{NOTIFY_DOMAIN}.") for e in entity_ids)

    @callback
    def _async_on_notify_registry(self, _event: Event[er.EventEntityRegistryUpdatedData]) -> None:
        self.notifier.check()

    @callback
    def _async_on_registry(self, _event: Event[er.EventEntityRegistryUpdatedData]) -> None:
        self._subscribe()

    @callback
    def _async_on_button(self, event: Event[Any]) -> None:
        """``HEIZPLAN_SNOOZE|<entity>`` and ``HEIZPLAN_IGNORE|<entity>``.

        Anyone who can fire events (any authenticated user, automations) can
        fake ``mobile_app_notification_action``. Accepted risk: the worst
        outcome is a reminder that comes later or not at all; nothing is
        switched and no thermostat is touched.
        """
        action, _, entity_id = str(event.data.get("action") or "").partition("|")
        watch = self.windows.get(entity_id)
        if watch is None or action not in (ACTION_SNOOZE, ACTION_IGNORE):
            return  # closed meanwhile, or not ours
        self.coordinator.history.add(entity_id, "notify_button", action=action)
        if action == ACTION_IGNORE:
            watch.ignored = True
            watch.cancel()
            return
        watch.ignored = False
        self._arm_window(entity_id, watch, dt_util.utcnow(), self.settings.window_snooze_minutes)

    @callback
    def _async_on_state(self, event: Event[EventStateChangedData]) -> None:
        if self._update(event.data["entity_id"], event.data["new_state"]):
            self.notify(ChangeKind.STATE)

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
        self._drop(self.windows, wanted, "window", WINDOW_TAG)
        self._drop(self.offline, self._rooms, "outage", OUTAGE_TAG)
        for entity_id in wanted:
            self._update(entity_id, self.hass.states.get(entity_id))
        if wanted != self._tracked or self._unsub_states is None:
            if self._unsub_states is not None:
                self._unsub_states()
            self._tracked = frozenset(wanted)
            self._unsub_states = async_track_state_change_event(
                self.hass, sorted(wanted), self._async_on_state
            )
        self.notify(ChangeKind.STATE)

    def _drop(
        self, watches: dict[str, Watch], keep: frozenset[str], kind: str, prefix: str
    ) -> None:
        """Stop following rooms no longer watched; remove their notices."""
        for entity_id in [e for e in watches if e not in keep]:
            watch = watches.pop(entity_id)
            watch.cancel()
            if watch.notified:
                tag = self._tag(prefix, entity_id)
                self._run(self.notifier.async_clear(entity_id, kind, tag))

    def _update(self, entity_id: str, state: State | None) -> bool:
        """Follow one thermostat; True if a window or its reachability changed."""
        now = dt_util.utcnow()
        changed = self._set_window(entity_id, _window_open(state), now)
        offline = entity_id in self._rooms and (state is None or state.state in UNAVAILABLE_STATES)
        since = state.last_changed if state is not None else now
        return self._set_offline(entity_id, offline, since) or changed

    def _set_window(self, entity_id: str, is_open: bool, now: datetime) -> bool:
        watch = self.windows.get(entity_id)
        if is_open and watch is None:
            watch = self.windows[entity_id] = Watch(since=now)
            self._arm_window(entity_id, watch, now)
            return True
        if is_open or watch is None:
            return False
        del self.windows[entity_id]
        watch.cancel()
        if watch.notified:
            self._run(
                self.notifier.async_clear(entity_id, "window", self._tag(WINDOW_TAG, entity_id))
            )
        return True

    def _set_offline(self, entity_id: str, offline: bool, since: datetime) -> bool:
        watch = self.offline.get(entity_id)
        if offline and watch is None:
            watch = self.offline[entity_id] = Watch(since=since)
            self._arm_outage(entity_id, watch)
            return True
        if offline or watch is None:
            return False
        del self.offline[entity_id]
        watch.cancel()
        if watch.notified:
            self._run(self._async_back(entity_id))
        return True

    # ------------------------------------------------------------------
    # timers and notices
    # ------------------------------------------------------------------

    def _arm_window(
        self, entity_id: str, watch: Watch, start: datetime, minutes: int | None = None
    ) -> None:
        delay = self.settings.window_minutes if minutes is None else minutes
        watch.arm(self.hass, start + timedelta(minutes=delay), lambda: self._window_due(entity_id))

    def _arm_outage(self, entity_id: str, watch: Watch) -> None:
        at = watch.since + timedelta(minutes=self.settings.outage_minutes)
        watch.arm(self.hass, at, lambda: self._outage_due(entity_id))

    def _outdoor_temperature(self) -> float | None:
        """Outdoor temperature (sensor state or weather attribute); None if unknown."""
        source = self.settings.outdoor_sensor
        state = self.hass.states.get(source) if source else None
        if state is None:
            return None
        raw: Any = (
            state.attributes.get("temperature") if source.startswith("weather.") else state.state
        )
        try:
            value = float(raw)
        except TypeError, ValueError:
            return None
        return value if math.isfinite(value) else None

    def _window_due(self, entity_id: str) -> None:
        watch = self.windows.get(entity_id)
        settings = self.settings
        if watch is None or watch.ignored or not settings.window_notice:
            return
        outdoor = self._outdoor_temperature()
        if outdoor is not None and outdoor > settings.window_outdoor_max:
            return
        message = f"Seit {_minutes(watch.since, dt_util.utcnow())} Minuten offen"
        if outdoor is not None:
            message += f", draußen {_local_number(outdoor)} °C"
        watch.notified = True
        notice = Notice(
            entity_id,
            "window",
            f"🪟 Fenster offen – {room_name(self.hass, entity_id)}",  # noqa: RUF001
            f"{message}.",
            self._tag(WINDOW_TAG, entity_id),
            actions=[
                {
                    "action": f"{ACTION_SNOOZE}|{entity_id}",
                    "title": f"In {settings.window_snooze_minutes} min erinnern",
                },
                {"action": f"{ACTION_IGNORE}|{entity_id}", "title": "Ignorieren"},
            ],
        )
        self._run(self.notifier.async_send(notice))

    def _outage_due(self, entity_id: str) -> None:
        watch = self.offline.get(entity_id)
        if watch is None or not self.settings.outage_notice:
            return
        watch.notified = True
        minutes = _minutes(watch.since, dt_util.utcnow())
        notice = Notice(
            entity_id,
            "outage",
            f"⚠ Thermostat nicht erreichbar – {room_name(self.hass, entity_id)}",  # noqa: RUF001
            f"Seit {minutes} Minuten keine Verbindung (Batterie oder Funk prüfen). "
            "Der Heizplan kann dort gerade nicht schalten.",
            self._tag(OUTAGE_TAG, entity_id),
        )
        self._run(self.notifier.async_send(notice))

    async def _async_back(self, entity_id: str) -> None:
        tag = self._tag(OUTAGE_TAG, entity_id)
        await self.notifier.async_clear(entity_id, "outage", tag)
        notice = Notice(
            entity_id,
            "outage_cleared",
            f"✅ Thermostat wieder erreichbar – {room_name(self.hass, entity_id)}",  # noqa: RUF001
            "Der Heizplan kann dort wieder schalten.",
            tag,
            to_action=False,
        )
        await self.notifier.async_send(notice)

    @staticmethod
    def _tag(prefix: str, entity_id: str) -> str:
        return prefix + entity_id.removeprefix(f"{CLIMATE_DOMAIN}.")

    def _run(self, coro: Coroutine[Any, Any, None]) -> None:
        self.coordinator.entry.async_create_background_task(self.hass, coro, "heizplan_notify")

    # ------------------------------------------------------------------
    # state for the sensors
    # ------------------------------------------------------------------

    @staticmethod
    def as_attributes(watches: dict[str, Watch]) -> dict[str, Any]:
        """``rooms`` and ``since`` attributes of the sensors."""
        rooms = sorted(watches)
        return {"rooms": rooms, "since": {e: watches[e].since.isoformat() for e in rooms}}

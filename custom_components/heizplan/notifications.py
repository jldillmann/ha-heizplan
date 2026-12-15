"""Window and door open notices and outage warnings, with one timer per room
instead of template sensors updated every minute.

Which windows and doors are open and which thermostats are unreachable is
tracked by :mod:`.room_watch`; this component reacts to the start and the end
of each.

Window open (and door open)
    After ``Settings.window_minutes`` a notice is sent
    (``Settings.window_notice``), unless the outdoor sensor is warmer than
    ``window_outdoor_max``. The Mobile App notice has two buttons:
    ``HEIZPLAN_SNOOZE|<entity>`` reminds again after
    ``window_snooze_minutes`` if the window is still open,
    ``HEIZPLAN_IGNORE|<entity>`` stops reminders until the window closes.
    Closing the window removes the notice.

    An open door (Better Thermostat ``door_open``) behaves the same and shares
    the settings (``window_notice``, ``window_minutes``,
    ``window_snooze_minutes``, ``outdoor_sensor``, ``window_outdoor_max``);
    only texts, tag and button names differ (``HEIZPLAN_SNOOZE_DOOR|<entity>``,
    ``HEIZPLAN_IGNORE_DOOR|<entity>``), so a window and a door of the same room
    are separate notices.

Outage
    A thermostat with a plan that is unreachable for
    ``Settings.outage_minutes`` is reported (``Settings.outage_notice``).
    When it is back, the Mobile App notice is removed and the notify
    entities (which cannot remove a message) are told it is back.

Sending: :mod:`.notifier`.
"""

from __future__ import annotations

from collections.abc import Callable, Coroutine
from dataclasses import dataclass
from datetime import datetime, timedelta
import math
from typing import TYPE_CHECKING, Any

from homeassistant.const import EVENT_SERVICE_REGISTERED, EVENT_SERVICE_REMOVED
from homeassistant.core import Event, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from .const import CLIMATE_DOMAIN
from .notifier import NOTIFY_DOMAIN, Notice, Notifier
from .room_watch import WatchKind
from .runtime import ChangeKind, ComponentBase, Timer, room_name

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator
    from .settings import Settings

EVENT_NOTIFICATION_ACTION = "mobile_app_notification_action"
ACTION_SNOOZE = "HEIZPLAN_SNOOZE"
ACTION_IGNORE = "HEIZPLAN_IGNORE"
OUTAGE_TAG = "heizplan_stoerung_"


@dataclass(frozen=True, slots=True)
class Opening:
    """What differs between the notices of an open window and an open door."""

    watch: WatchKind
    kind: str  # Notice.kind
    tag: str  # tag prefix
    label: str  # German noun for the texts
    emoji: str
    snooze: str  # button actions
    ignore: str


WINDOW = Opening(
    WatchKind.WINDOW, "window", "heizplan_fenster_", "Fenster", "🪟", ACTION_SNOOZE, ACTION_IGNORE
)
DOOR = Opening(
    WatchKind.DOOR,
    "door",
    "heizplan_tuer_",
    "Tür",
    "🚪",
    f"{ACTION_SNOOZE}_DOOR",
    f"{ACTION_IGNORE}_DOOR",
)
OPENINGS = {opening.watch: opening for opening in (WINDOW, DOOR)}


@dataclass(slots=True)
class Watch:
    """The notice state of an open window or door or an unreachable thermostat of one room."""

    since: datetime
    timer: Timer
    notified: bool = False  # a notice was sent (and may be removed again)
    ignored: bool = False  # "Ignorieren": no reminders until closed

    def arm(self, at: datetime, action: Callable[[], None]) -> None:
        """Call ``action`` at ``at`` (at once if it is past)."""
        self.timer.at(at, lambda _now: action())


def _local_number(value: float) -> str:
    return f"{value:.1f}".replace(".", ",")


def _minutes(since: datetime, now: datetime) -> int:
    return round((now - since).total_seconds() / 60)


class Notifications(ComponentBase):
    """Sends the notices for open windows and doors and unreachable thermostats."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self.notifier = Notifier(coordinator)
        self._open: dict[WatchKind, dict[str, Watch]] = {WatchKind.WINDOW: {}, WatchKind.DOOR: {}}
        self._offline: dict[str, Watch] = {}
        self._started = False

    @property
    def settings(self) -> Settings:
        """The current settings."""
        return self.coordinator.data.settings

    def on_start(self) -> None:
        """Follow the rooms, the settings, the buttons and the notify targets."""
        coordinator = self.coordinator
        bus = self.hass.bus
        self.track(coordinator.room_watch.add_listener(self._on_watch))
        self.track(coordinator.async_add_listener(self._async_on_settings, ChangeKind.SETTINGS))
        self.track(bus.async_listen(EVENT_NOTIFICATION_ACTION, self._async_on_button))
        self.track(bus.async_listen(EVENT_SERVICE_REGISTERED, self._async_on_service))
        self.track(bus.async_listen(EVENT_SERVICE_REMOVED, self._async_on_service))
        self.track(
            bus.async_listen(
                er.EVENT_ENTITY_REGISTRY_UPDATED,
                self._async_on_notify_registry,
                event_filter=self._notify_registry_filter,
            )
        )

    def on_started(self) -> None:
        """Check the notify targets."""
        self._started = True
        self.notifier.check()

    def on_stop(self) -> None:
        """Cancel the timers of all watches."""
        for watch in (*self._all_open(), *self._offline.values()):
            watch.timer.cancel()
        self._started = False

    # ------------------------------------------------------------------
    # listeners
    # ------------------------------------------------------------------

    @callback
    def _async_on_settings(self, _kind: ChangeKind) -> None:
        """New durations or targets: re-arm the timers of rooms not yet reported."""
        if not self._started:
            return
        self.notifier.check()
        for opening in OPENINGS.values():
            for entity_id, watch in self._open[opening.watch].items():
                if not watch.notified and not watch.ignored:
                    self._arm_open(opening, entity_id, watch, watch.since)
        for entity_id, watch in self._offline.items():
            if not watch.notified:
                self._arm_outage(entity_id, watch)

    @callback
    def _async_on_service(self, event: Event[Any]) -> None:
        if self._started and event.data.get("domain") == NOTIFY_DOMAIN:
            self.notifier.check()

    @callback
    def _notify_registry_filter(self, data: er.EventEntityRegistryUpdatedData) -> bool:
        """Notify entities added, renamed, removed, enabled or disabled."""
        entity_ids = (data["entity_id"], str(data.get("old_entity_id") or ""))
        return self._started and any(e.startswith(f"{NOTIFY_DOMAIN}.") for e in entity_ids)

    @callback
    def _async_on_notify_registry(self, _event: Event[er.EventEntityRegistryUpdatedData]) -> None:
        self.notifier.check()

    @callback
    def _async_on_button(self, event: Event[Any]) -> None:
        """``HEIZPLAN_SNOOZE|<entity>``, ``HEIZPLAN_IGNORE|<entity>`` (and ``_DOOR`` ones).

        Anyone who can fire events (any authenticated user, automations) can
        fake ``mobile_app_notification_action``. Accepted risk: the worst
        outcome is a reminder that comes later or not at all; nothing is
        switched and no thermostat is touched.
        """
        action, _, entity_id = str(event.data.get("action") or "").partition("|")
        opening = next((o for o in OPENINGS.values() if action in (o.snooze, o.ignore)), None)
        watch = self._open[opening.watch].get(entity_id) if opening else None
        if opening is None or watch is None:
            return  # closed meanwhile, or not ours
        self.coordinator.history.add(entity_id, "notify_button", action=action)
        if action == opening.ignore:
            watch.ignored = True
            watch.timer.cancel()
            return
        watch.ignored = False
        self._arm_open(
            opening, entity_id, watch, dt_util.utcnow(), self.settings.window_snooze_minutes
        )

    # ------------------------------------------------------------------
    # windows and outages (from the room watch)
    # ------------------------------------------------------------------

    def _on_watch(
        self, kind: WatchKind, entity_id: str, since: datetime | None, dropped: bool
    ) -> None:
        if kind is WatchKind.OFFLINE:
            self._set_offline(entity_id, since, dropped=dropped)
        else:
            self._set_open(OPENINGS[kind], entity_id, since)

    def _all_open(self) -> list[Watch]:
        return [w for watches in self._open.values() for w in watches.values()]

    def _set_open(self, opening: Opening, entity_id: str, since: datetime | None) -> None:
        watches = self._open[opening.watch]
        if since is not None:
            watch = watches[entity_id] = Watch(since=since, timer=Timer(self.hass))
            self._arm_open(opening, entity_id, watch, since)
            return
        ended = watches.pop(entity_id, None)
        if ended is None:  # pragma: no cover - every end follows a start
            return
        ended.timer.cancel()
        if ended.notified:
            tag = self._tag(opening.tag, entity_id)
            self._run(self.notifier.async_clear(entity_id, opening.kind, tag))

    def _set_offline(self, entity_id: str, since: datetime | None, *, dropped: bool) -> None:
        if since is not None:
            watch = self._offline[entity_id] = Watch(since=since, timer=Timer(self.hass))
            self._arm_outage(entity_id, watch)
            return
        ended = self._offline.pop(entity_id, None)
        if ended is None:  # pragma: no cover - every end follows a start
            return
        ended.timer.cancel()
        if not ended.notified:
            return
        if dropped:  # no longer watched: remove the notice, nothing to report
            tag = self._tag(OUTAGE_TAG, entity_id)
            self._run(self.notifier.async_clear(entity_id, "outage", tag))
        else:
            self._run(self._async_back(entity_id))

    # ------------------------------------------------------------------
    # timers and notices
    # ------------------------------------------------------------------

    def _arm_open(
        self,
        opening: Opening,
        entity_id: str,
        watch: Watch,
        start: datetime,
        minutes: int | None = None,
    ) -> None:
        delay = self.settings.window_minutes if minutes is None else minutes
        watch.arm(start + timedelta(minutes=delay), lambda: self._open_due(opening, entity_id))

    def _arm_outage(self, entity_id: str, watch: Watch) -> None:
        at = watch.since + timedelta(minutes=self.settings.outage_minutes)
        watch.arm(at, lambda: self._outage_due(entity_id))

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

    def _open_due(self, opening: Opening, entity_id: str) -> None:
        watch = self._open[opening.watch].get(entity_id)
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
            opening.kind,
            f"{opening.emoji} {opening.label} offen – {room_name(self.hass, entity_id)}",  # noqa: RUF001
            f"{message}.",
            self._tag(opening.tag, entity_id),
            actions=[
                {
                    "action": f"{opening.snooze}|{entity_id}",
                    "title": f"In {settings.window_snooze_minutes} min erinnern",
                },
                {"action": f"{opening.ignore}|{entity_id}", "title": "Ignorieren"},
            ],
        )
        self._run(self.notifier.async_send(notice))

    def _outage_due(self, entity_id: str) -> None:
        watch = self._offline.get(entity_id)
        if watch is None or not self.settings.outage_notice:
            return
        watch.notified = True
        minutes = _minutes(watch.since, dt_util.utcnow())
        notice = Notice(
            entity_id,
            "outage",
            f"⚠ Thermostat offline – {room_name(self.hass, entity_id)}",  # noqa: RUF001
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
            f"✅ Thermostat wieder online – {room_name(self.hass, entity_id)}",  # noqa: RUF001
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

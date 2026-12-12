"""Runtime of the Heizplan integration.

The runtime (this coordinator and its components) is the only place that
sets timers, listens to state changes and calls climate actions. All
decisions come from :mod:`.engine`.

The coordinator owns the data and the decisions, evaluates rooms and offers
the mutation API used by actions and entities. Everything with its own
listeners or timers is a component (see :mod:`.runtime`): ``scheduler``,
``climate_writer``, ``override_watch``, ``registry_watch``, ``observe``,
``deviations``, ``holidays``, ``notifications``, ``room_watch``, ``presence``,
``preheat`` and ``backup``.
Listeners are told what changed (:class:`.runtime.ChangeKind`).
"""

from __future__ import annotations

import asyncio
from collections.abc import Iterable
from dataclasses import replace
from datetime import date, datetime, timedelta, tzinfo
import logging
from typing import Any, Literal, overload

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from . import engine
from .absences import Absences
from .backup import BackupWriter
from .climate_writer import ClimateWriter
from .const import DOMAIN, SAVE_DELAY, Mode
from .deviations import DeviationTracker
from .engine import DecisionInputs, Reason, RoomStatus
from .holidays import HolidayCalendar
from .models import AwaySource, HeizplanData, Override, OverrideKind, RoomPlan, Slot
from .notifications import Notifications
from .observe import LegacyMirror
from .override_watch import OverrideWatch
from .preheat import PreheatWatch
from .presence import PresenceWatch
from .registry_watch import RegistryWatch
from .room_watch import RoomWatch
from .runtime import (
    ChangeKind,
    ChangeNotifier,
    ClimateState,
    Component,
    EventLog,
    RoomDecision,
    RoomSnapshot,
    Snapshot,
    describe,
    target_value,
)
from .scheduler import Scheduler
from .settings import Settings
from .store import HeizplanStore

_LOGGER = logging.getLogger(__name__)

# statuses of a room that a boost can be started in (control mode only)
BOOSTABLE = frozenset({RoomStatus.PLAN, RoomStatus.MANUAL, RoomStatus.ABSENCE, RoomStatus.AWAY})


class HeizplanCoordinator(ChangeNotifier):
    """Owns the data and the decisions; starts the components."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry: HeizplanConfigEntry,
        store: HeizplanStore,
        data: HeizplanData,
        mode: Mode,
    ) -> None:
        super().__init__()
        self.hass = hass
        self.entry = entry
        self.store = store
        self.data = data
        self.mode = mode
        self.decisions: dict[str, RoomDecision] = {}
        self.history = EventLog()
        self.writer = ClimateWriter(hass, mode, self.history, self._on_blocking_changed)
        self.mirror = None if self.writer.controls else LegacyMirror(hass, self._on_mirror_change)
        self.registry = RegistryWatch(self)
        self.overrides = OverrideWatch(self)
        self.deviation_tracker = DeviationTracker(self)
        self.scheduler = Scheduler(self)
        self.absences = Absences(self)
        self.holiday_calendar = HolidayCalendar(self)
        self.room_watch = RoomWatch(self)
        self.notifications = Notifications(self)
        self.presence = PresenceWatch(self)
        self.preheat = PreheatWatch(self)
        self.backup = BackupWriter(self)
        self._lock = asyncio.Lock()
        self._unsub_started: CALLBACK_TYPE | None = None
        self._stopped = False  # after async_stop nothing may re-arm timers

    @property
    def components(self) -> list[Component]:
        """Started in this order, stopped in reverse."""
        components: list[Component] = [self.writer]
        if self.mirror is not None:
            components.append(self.mirror)
        components += [self.registry, self.overrides, self.deviation_tracker, self.scheduler]
        components += [self.holiday_calendar, self.notifications, self.room_watch]
        components += [self.presence, self.preheat, self.backup]
        return components

    @property
    def stopped(self) -> bool:
        """After :meth:`async_stop` nothing may change the data any more."""
        return self._stopped

    @property
    def tz(self) -> tzinfo:
        """Home Assistant time zone."""
        return dt_util.get_default_time_zone()

    # ------------------------------------------------------------------
    # lifecycle and listeners
    # ------------------------------------------------------------------

    async def async_start(self) -> None:
        """Start the components; evaluate once Home Assistant runs."""
        for component in self.components:
            await component.async_start()
        self._unsub_started = async_at_started(self.hass, self._async_on_started)

    @callback
    def async_stop(self) -> None:
        """Cancel the listeners and timers of all components (once)."""
        if self._stopped:
            return
        self._stopped = True
        if self._unsub_started is not None:
            self._unsub_started()
            self._unsub_started = None
        for component in reversed(self.components):
            component.async_stop()
        self.notify(ChangeKind.STOPPED)

    async def _async_on_started(self, _hass: HomeAssistant) -> None:
        await self.async_evaluate(reason="start", kind=ChangeKind.ALL)

    @callback
    def _on_blocking_changed(self, blocking: bool) -> None:
        if blocking:
            self.notify(ChangeKind.STATE)
        else:
            self.entry.async_create_task(
                self.hass, self._async_on_unblocked(), "heizplan_legacy_off"
            )

    async def _async_on_unblocked(self) -> None:
        """Apply boosts requested while the package blocked control; then all rooms."""
        now = dt_util.utcnow()
        boosts = {
            e: o.temperature
            for e, o in self.data.overrides.items()
            if o.kind is OverrideKind.BOOST and o.active(now)
        }
        for entity_id, temperature in boosts.items():
            await self._async_apply_boost(entity_id, temperature)
        await self.async_evaluate(reason="legacy_off", kind=ChangeKind.STATE)

    @callback
    def _on_mirror_change(self) -> None:
        self.async_request_evaluate(None, "legacy_data", ChangeKind.ALL)

    # ------------------------------------------------------------------
    # evaluation
    # ------------------------------------------------------------------

    def decision_inputs(self) -> DecisionInputs:
        """Data and holidays all decisions are made from (observe mode: the package's)."""
        if self.mirror is not None and self.mirror.data is not None:
            return DecisionInputs(self.mirror.data, self.mirror.holidays)
        return DecisionInputs(self.data, self.holiday_calendar.holidays)

    @callback
    def async_request_evaluate(
        self,
        entity_ids: list[str] | None,
        reason: str,
        kind: ChangeKind = ChangeKind.DECISIONS,
        *,
        notify_all: bool = False,
    ) -> None:
        """Evaluate in a task (from callbacks); ``None`` = all rooms."""
        self.entry.async_create_task(
            self.hass,
            self.async_evaluate(entity_ids, reason, kind, notify_all=notify_all),
            f"heizplan_{reason}",
        )

    async def async_evaluate(
        self,
        entity_ids: Iterable[str] | None = None,
        reason: str = "update",
        kind: ChangeKind = ChangeKind.DECISIONS,
        *,
        notify_all: bool = False,
    ) -> None:
        """Bring the given rooms (default: all) to their current target.

        The listeners are told about the rooms evaluated, those whose override
        expired and those whose deviation changed; ``notify_all``: about all.
        """
        rooms_changed = None if entity_ids is None else list(entity_ids)
        expired: list[str] = []
        # never decide with a weekday plan on a holiday still loading (bounded)
        await self.holiday_calendar.async_wait_loaded()
        async with self._lock:
            if self._stopped:  # a task scheduled before the unload
                return
            now = dt_util.utcnow()
            try:
                # Normally the writer's listener reports this first; if a state
                # change was missed, an unblock must still apply pending boosts.
                if self.writer.refresh_blocking():
                    self._on_blocking_changed(self.writer.blocking)
                expired = self._clear_expired(now)
                inputs = self.decision_inputs()
                data = inputs.data
                rooms = data.rooms if rooms_changed is None else rooms_changed
                for entity_id in data.ordered(e for e in rooms if e in data.rooms):
                    try:
                        # master switch off: decisions (the card shows them), no actions
                        await self._async_evaluate_room(
                            entity_id, inputs, now, reason, act=data.active
                        )
                    except Exception:
                        # Never let one room stop the others (or the timer).
                        _LOGGER.exception("Heizplan: could not evaluate %s", entity_id)
                        self.history.add(entity_id, "error", trigger=reason)
            finally:
                # Without a re-plan there would be no timer until midnight.
                self._refresh(
                    now,
                    kind,
                    None if notify_all or rooms_changed is None else [*rooms_changed, *expired],
                )

    async def _async_evaluate_room(
        self, entity_id: str, inputs: DecisionInputs, now: datetime, reason: str, *, act: bool
    ) -> None:
        climate = ClimateState.from_state(self.hass.states.get(entity_id))
        if entity_id in self.registry.orphaned or climate is None:
            outlook = engine.outlook(entity_id, Reason.UNAVAILABLE, inputs, now, self.tz)
            self.decisions[entity_id] = RoomDecision.follow(
                self.decisions.get(entity_id),
                Reason.UNAVAILABLE,
                None,
                (),
                executed=False,
                now=now,
                outlook=outlook,
            )
            return
        decision = engine.resolve(
            entity_id,
            inputs.data,
            now,
            self.tz,
            inputs.holidays,
            away=inputs.data.away,
            preset_modes=climate.preset_modes,
        )
        outlook = engine.outlook(entity_id, decision.reason, inputs, now, self.tz)
        actions = climate.steps(decision.target) if act and decision.target is not None else []
        described = tuple(describe(a) for a in actions)
        execute = bool(actions) and self.writer.can_act
        self.decisions[entity_id] = RoomDecision.follow(
            self.decisions.get(entity_id),
            decision.reason,
            decision.target,
            described,
            executed=execute,
            now=now,
            outlook=outlook,
            can_boost=self.writer.controls and outlook.status in BOOSTABLE,
        )
        if actions:
            blocked = {"blocked": "legacy_active"} if self.writer.blocking else {}
            self.history.add(
                entity_id,
                "set" if execute else "would_set",
                trigger=reason,
                reason=str(decision.reason),
                target=target_value(decision.target),
                actions=list(described),
                **blocked,
            )
        await self.writer.async_apply(entity_id, actions)

    def _clear_expired(self, now: datetime) -> list[str]:
        """End the overrides that ran out; return their rooms."""
        expired = self.data.expire_overrides(now)
        for entity_id in expired:
            self.history.add(entity_id, "override_expired")
        if expired:
            self.save()
        return expired

    def _refresh(
        self, now: datetime, kind: ChangeKind, entity_ids: Iterable[str] | None = None
    ) -> None:
        """Re-plan, recompute the deviations and tell the listeners.

        ``entity_ids``: the rooms the change is about (``None``: all rooms); the
        rooms whose deviation changed are added.
        """
        if self._stopped:
            return
        self.scheduler.replan(now)
        deviating = self.deviation_tracker.update(now)
        rooms = None if entity_ids is None else {*entity_ids, *deviating}
        self.notify(kind | ChangeKind.DECISIONS, rooms)

    @callback
    def async_update_deviations(
        self, entity_id: str | None = None, *, force_notify: bool = False
    ) -> None:
        """Recompute the deviations after a thermostat changed.

        Listeners are told about the rooms whose deviation changed (and
        ``entity_id`` with ``force_notify``).
        """
        changed = self.deviation_tracker.update(dt_util.utcnow())
        if changed or force_notify:
            rooms = {*changed, *([entity_id] if entity_id and force_notify else [])}
            self.notify(ChangeKind.DECISIONS, rooms)

    # ------------------------------------------------------------------
    # changes reported by the components
    # ------------------------------------------------------------------

    @callback
    def async_set_manual_override(
        self, entity_id: str, since: datetime, until: datetime | None
    ) -> None:
        """Store a manual change (control mode) and re-evaluate the room."""
        self.data.overrides[entity_id] = Override(
            since=since, until=until, kind=OverrideKind.MANUAL
        )
        self.save()
        self.async_request_evaluate([entity_id], "manual", ChangeKind.STATE)

    def room_renamed(self, old: str, new: str) -> None:
        """The data of a room was moved to a renamed entity (see :mod:`.registry_watch`)."""
        if old in self.decisions:
            self.decisions[new] = self.decisions.pop(old)
        self.save()
        self._refresh(dt_util.utcnow(), ChangeKind.ROOMS | ChangeKind.SETTINGS, (old, new))

    def room_orphaned(self, entity_id: str) -> None:
        """The thermostat of a plan was removed."""
        self.decisions.pop(entity_id, None)
        self._refresh(dt_util.utcnow(), ChangeKind.ROOMS, (entity_id,))

    # ------------------------------------------------------------------
    # changes requested through actions and entities
    # ------------------------------------------------------------------

    def save(self) -> None:
        """Write the data after ``SAVE_DELAY`` seconds (coalescing changes)."""
        # serialized when written: an import may replace self.data meanwhile
        self.store.async_delay_save(self._serialize, SAVE_DELAY)

    def _serialize(self) -> dict[str, Any]:
        return self.data.to_dict()

    async def async_save(self) -> None:
        """Write the data now (on unload; replaces a pending delayed save)."""
        await self.store.async_save(self.data.to_dict())

    async def async_set_active(self, active: bool) -> None:
        """Master switch. Switching on brings all rooms to their target."""
        self.data.active = active
        self.save()
        if active:
            await self.async_evaluate(reason="active", kind=ChangeKind.STATE)
        else:
            self._refresh(dt_util.utcnow(), ChangeKind.STATE)

    async def async_set_away(self, away: bool, source: AwaySource = AwaySource.MANUAL) -> None:
        """Away state; every change re-evaluates all rooms.

        In observe mode the package detects presence itself: automatic
        changes (presence, preheat) are only logged.

        An automatic away state (presence, preheat) that actually switches
        away from off to on overrides what people set by hand: all manual
        changes and boosts of all rooms end (one log entry), then the rooms
        follow the away state. A manually set away state leaves them alone.
        """
        if self._stopped or self.logs_only(source, "would_set_away", away=away):
            return
        was_away = self.data.away
        self.data.set_away(away, source, dt_util.utcnow())
        self.history.add(None, "away", away=away, source=str(source))
        if away and not was_away and source is not AwaySource.MANUAL:
            self._clear_all_overrides(f"{source}_away")
        self.save()
        await self.async_evaluate(reason="away", kind=ChangeKind.STATE)

    def _clear_all_overrides(self, reason: str) -> None:
        """End every manual change and boost (persisted by the caller)."""
        rooms = sorted(self.data.overrides)
        if not rooms:
            return
        self.data.overrides.clear()
        self.history.add(None, "overrides_cleared", reason=reason, rooms=rooms)

    def logs_only(self, source: AwaySource, event: str, **details: Any) -> bool:
        """Observe mode: an automatic change (presence, preheat) is only logged."""
        if source is AwaySource.MANUAL or self.writer.controls:
            return False
        self.history.add(None, event, source=str(source), **details)
        _LOGGER.info("Heizplan (observe): %s by %s: %s", event, source, details)
        return True

    def set_presence(self, home: bool | None, since: datetime | None) -> None:
        """Remember whether anyone is at home since when (survives restarts).

        Only in control mode; in observe mode a stored value would go stale,
        so it is cleared.
        """
        data = self.data
        if not self.writer.controls:
            home, since = None, None
        if (data.presence_home, data.presence_changed_at) == (home, since):
            return
        data.presence_home, data.presence_changed_at = home, since
        self.save()

    async def async_set_plan(self, entity_id: str, plan: RoomPlan) -> None:
        """Store (or replace) the plan of a room."""
        self.data.rooms[entity_id] = plan
        if entity_id not in self.data.order:
            self.data.order.append(entity_id)
        self.save()
        self.registry.clear(entity_id)
        await self.async_evaluate([entity_id], reason="plan", kind=ChangeKind.ROOMS)

    async def async_delete_plan(self, entity_id: str) -> None:
        """Delete the plan, override and order entry of a room."""
        self.data.remove_room(entity_id)
        self.decisions.pop(entity_id, None)
        self.save()
        self.registry.clear(entity_id)
        # the room has no plan any more: evaluating it only tells the listeners
        await self.async_evaluate([entity_id], reason="plan", kind=ChangeKind.ROOMS)

    async def async_set_room_enabled(self, entity_id: str, enabled: bool) -> None:
        """Pause (``False``) or resume the plan of a room (it must have a plan).

        A paused room is left alone; resuming brings it to its target.
        """
        plan = self.data.rooms[entity_id]
        if plan.enabled == enabled:
            return
        self.data.rooms[entity_id] = replace(plan, enabled=enabled)
        self.save()
        await self.async_evaluate([entity_id], reason="enabled", kind=ChangeKind.ROOMS)

    async def async_set_exception(
        self, entity_id: str, day: date, slots: tuple[Slot, ...] | None
    ) -> None:
        """Set (or with ``None`` remove) the exception of a room for a date."""
        self.data.rooms[entity_id] = self.data.rooms[entity_id].with_exception(day, slots)
        self.save()
        await self.async_evaluate([entity_id], reason="exception", kind=ChangeKind.ROOMS)

    async def async_set_settings(self, settings: Settings) -> None:
        """Replace the settings; all rooms are re-evaluated (like the package)."""
        self.data.settings = settings
        self.save()
        await self.async_evaluate(reason="settings", kind=ChangeKind.SETTINGS)

    async def async_boost(
        self, entity_id: str, minutes: int | None, temperature: float | None
    ) -> datetime:
        """Boost a room; returns the end of the boost."""
        now = dt_util.utcnow()
        duration = minutes if minutes is not None else self.data.settings.boost_minutes
        until = now + timedelta(minutes=duration)
        # Set the override first, so our own change is never taken as manual.
        self.data.overrides[entity_id] = Override(
            since=now, until=until, kind=OverrideKind.BOOST, temperature=temperature
        )
        self.save()
        self.history.add(entity_id, "boost", until=until.isoformat())
        await self._async_apply_boost(entity_id, temperature)
        await self.async_evaluate([entity_id], reason="boost", kind=ChangeKind.STATE)
        return until

    async def _async_apply_boost(self, entity_id: str, temperature: float | None) -> None:
        climate = ClimateState.from_state(self.hass.states.get(entity_id))
        if self.data.active and climate is not None:
            target = engine.boost_target(self.data.settings, climate.preset_modes, temperature)
            await self.writer.async_apply(entity_id, climate.steps(target))

    async def async_reset_override(self, entity_id: str | None) -> list[str]:
        """End manual changes/boosts (``None`` = all); returns the rooms reset."""
        rooms = sorted(self.data.overrides) if entity_id is None else [entity_id]
        stored = False
        for room in rooms:
            if self.data.overrides.pop(room, None) is not None:
                self.history.add(room, "override_reset")
                stored = True
        if stored:
            self.save()
        await self.async_evaluate(rooms, reason="reset", kind=ChangeKind.STATE)
        return rooms

    def set_order(self, order: list[str]) -> None:
        """Order of the rooms (card, sensors); decides nothing."""
        self.data.order = list(dict.fromkeys(order))
        self.save()
        self.notify(ChangeKind.SETTINGS)

    async def async_import(self, data: HeizplanData) -> None:
        """Replace all data."""
        self.data = data
        self.decisions.clear()
        self.save()
        self.registry.check_orphans()
        await self.async_evaluate(reason="import", kind=ChangeKind.ALL)

    # ------------------------------------------------------------------
    # state for entities, diagnostics and the websocket API
    # ------------------------------------------------------------------

    def room_snapshot(self, entity_id: str) -> RoomSnapshot:
        """Typed, read-only view of one room (cheap; for room entities)."""
        return RoomSnapshot(
            entity_id=entity_id,
            decision=self.decisions.get(entity_id),
            deviation=self.deviation_tracker.deviations.get(entity_id),
            orphaned=entity_id in self.registry.orphaned,
            window_open_since=self.room_watch.windows.get(entity_id),
            offline_since=self.room_watch.offline.get(entity_id),
        )

    def snapshot(self) -> Snapshot:
        """Typed, read-only view of the whole runtime state (card, diagnostics)."""
        return Snapshot(
            mode=self.mode,
            active=self.data.active,
            away=self.data.away,
            holidays=frozenset(self.decision_inputs().holidays),
            next_change=self.scheduler.next_change,
            decisions=dict(self.decisions),
            deviations=dict(self.deviation_tracker.deviations),
            orphaned=frozenset(self.registry.orphaned),
            windows=dict(self.room_watch.windows),
            offline=dict(self.room_watch.offline),
            legacy_blocking=self.writer.blocking,
            observe=self.mirror.as_diagnostics() if self.mirror is not None else None,
            history=tuple(self.history),
            away_source=str(self.data.away_source) if self.data.away_source else None,
            away_since=self.data.away_since,
            away_due=self.presence.away_due,
            backup_last=self.backup.last,
        )


type HeizplanConfigEntry = ConfigEntry[HeizplanCoordinator]


@overload
def loaded_coordinator(hass: HomeAssistant) -> HeizplanCoordinator: ...
@overload
def loaded_coordinator(hass: HomeAssistant, *, required: Literal[True]) -> HeizplanCoordinator: ...
@overload
def loaded_coordinator(
    hass: HomeAssistant, *, required: Literal[False]
) -> HeizplanCoordinator | None: ...
def loaded_coordinator(hass: HomeAssistant, *, required: bool = True) -> HeizplanCoordinator | None:
    """The coordinator of the single loaded config entry.

    ``required``: raise a translated error while there is none (actions);
    otherwise return None (websocket, repairs).
    """
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        if required:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_loaded")
        return None
    coordinator: HeizplanCoordinator = entries[0].runtime_data
    return coordinator


__all__ = ["HeizplanConfigEntry", "HeizplanCoordinator", "loaded_coordinator"]

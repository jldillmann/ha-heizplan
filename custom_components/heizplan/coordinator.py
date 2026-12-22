"""Runtime of the Heizplan integration.

The runtime (this coordinator and its components) is the only place that
sets timers, listens to state changes and calls climate actions. All
decisions come from :mod:`.engine`.

The coordinator owns the data and the decisions, evaluates rooms and offers
the mutation API used by actions and entities. Everything with its own
listeners or timers is a component (see :mod:`.runtime`): ``scheduler``,
``override_watch``, ``registry_watch``, ``deviations``, ``holidays``,
``notifications``, ``room_watch``, ``presence``, ``preheat`` and ``backup``
(the ``climate_writer`` only executes climate actions).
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
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from . import engine
from .absences import Absences
from .backup import BackupWriter
from .climate_writer import ClimateWriter
from .const import DOMAIN, SAVE_DELAY
from .deviations import DeviationTracker
from .engine import DecisionInputs, Reason, RoomStatus, Target
from .heat import HeatWatch
from .heat_source.control import SUBENTRY_TYPE, HeatSourceControl
from .holidays import HolidayCalendar
from .models import AwaySource, HeizplanData, Override, OverrideKind, RoomPlan, Slot
from .notifications import Notifications
from .override_watch import OverrideWatch
from .preheat import PreheatWatch
from .presence import PresenceWatch
from .registry_watch import RegistryWatch
from .retry import ClimateRetry, Realign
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
    service_error,
    target_value,
)
from .scheduler import Scheduler
from .settings import Settings
from .store import HeizplanStore

_LOGGER = logging.getLogger(__name__)

MAX_BOOST = timedelta(hours=24)  # longest boost until the next change

# statuses of a room that a boost can be started in
BOOSTABLE = frozenset({RoomStatus.PLAN, RoomStatus.MANUAL, RoomStatus.ABSENCE, RoomStatus.AWAY})


class HeizplanCoordinator(ChangeNotifier):
    """Owns the data and the decisions; starts the components."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry: HeizplanConfigEntry,
        store: HeizplanStore,
        data: HeizplanData,
    ) -> None:
        super().__init__()
        self.hass = hass
        self.entry = entry
        self.store = store
        self.data = data
        self.decisions: dict[str, RoomDecision] = {}
        self.history = EventLog(hass)
        self.writer = ClimateWriter(hass, self.history)
        self.registry = RegistryWatch(self)
        self.overrides = OverrideWatch(self)
        self.deviation_tracker = DeviationTracker(self)
        self.scheduler = Scheduler(self)
        self.absences = Absences(self)
        self.holiday_calendar = HolidayCalendar(self)
        self.room_watch = RoomWatch(self)
        self.heat_watch = HeatWatch(self)
        self.notifications = Notifications(self)
        self.presence = PresenceWatch(self)
        self.preheat = PreheatWatch(self)
        self.backup = BackupWriter(self)
        self.retry = ClimateRetry(self)
        self.realign = Realign(self)
        self._components: list[Component] = [
            self.registry,
            self.overrides,
            self.deviation_tracker,
            self.scheduler,
            self.holiday_calendar,
            self.notifications,
            self.room_watch,
            self.heat_watch,
            self.presence,
            self.preheat,
            self.backup,
            self.retry,
            self.realign,
        ]
        # Optional components, set up through a config subentry.
        self.heat_source: HeatSourceControl | None = next(
            (
                HeatSourceControl(self, subentry)
                for subentry in entry.subentries.values()
                if subentry.subentry_type == SUBENTRY_TYPE
            ),
            None,
        )
        if self.heat_source is not None:
            self._components.append(self.heat_source)
        self._lock = asyncio.Lock()
        self._unsub_started: CALLBACK_TYPE | None = None
        self._stopped = False  # after async_stop nothing may re-arm timers
        self._quick: dict[str, set[date]] = {}  # days held by set_today/set_tomorrow, per room
        if store.clamped_on_load:
            self.save()  # write back the settings that loading moved into their bounds

    @property
    def components(self) -> list[Component]:
        """Started in this order, stopped in reverse (built once in ``__init__``)."""
        return self._components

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
        self.writer.close()
        self.notify(ChangeKind.STOPPED)

    async def _async_on_started(self, _hass: HomeAssistant) -> None:
        await self.async_evaluate(reason="start", kind=ChangeKind.ALL)

    # ------------------------------------------------------------------
    # evaluation
    # ------------------------------------------------------------------

    def decision_inputs(self) -> DecisionInputs:
        """Data and holidays all decisions are made from."""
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
            # Rooms due right now belong to every evaluation: the re-plan below cancels a
            # timer that has not come to its turn yet and only looks ahead of ``now``.
            due = self.scheduler.due(now)
            if rooms_changed is not None:
                rooms_changed = None if due is None else list(dict.fromkeys([*rooms_changed, *due]))
            try:
                expired = self._clear_expired(now)
                self.absences.track(now)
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
        self.decisions[entity_id] = RoomDecision.follow(
            self.decisions.get(entity_id),
            decision.reason,
            decision.target,
            described,
            now=now,
            outlook=outlook,
            can_boost=outlook.status in BOOSTABLE,
        )
        context = self.writer.new_context() if actions else None
        if actions:
            self.history.add(
                entity_id,
                "set",
                context=context,
                trigger=reason,
                reason=str(decision.reason),
                source=self._schedule_source(entity_id, now),
                target=target_value(decision.target),
                actions=list(described),
            )
        await self.writer.async_apply(entity_id, actions, context)

    def _following(self, now: datetime) -> str:
        """What applies to a room once its override is over: absence, away or the plan."""
        if engine.active_absences(self.data.absences, now, self.tz):
            return "absence"
        return "away" if self.data.away else "plan"

    def _schedule_source(self, entity_id: str, now: datetime) -> str:
        """Where a scheduled target comes from: the plan, an exception or a quick action."""
        if not engine.exception_applies(self.data.rooms[entity_id], now, self.tz):
            return "plan"
        today = now.astimezone(self.tz).date()
        return "quick" if today in self._quick.get(entity_id, ()) else "exception"

    def _clear_expired(self, now: datetime) -> list[str]:
        """End the overrides that ran out; return their rooms."""
        kinds = {entity_id: override.kind for entity_id, override in self.data.overrides.items()}
        expired = self.data.expire_overrides(now)
        for entity_id in expired:
            self.history.add(
                entity_id,
                "override_expired",
                kind=str(kinds[entity_id]),
                following=self._following(now),
            )
        if expired:
            self.save()
        return expired

    def _refresh_now(self, kind: ChangeKind, entity_ids: Iterable[str] | None = None) -> None:
        """Refresh without an evaluation; rooms due right now still get theirs."""
        now = dt_util.utcnow()
        due = self.scheduler.due(now)
        self._refresh(now, kind, entity_ids)
        if due is None or due:
            self.async_request_evaluate(due, "schedule")

    def _refresh(
        self, now: datetime, kind: ChangeKind, entity_ids: Iterable[str] | None = None
    ) -> None:
        """Re-plan, recompute the deviations and tell the listeners.

        ``entity_ids``: the rooms the change is about (``None``: all rooms); the
        rooms whose deviation changed are added.
        """
        if self._stopped:
            return
        if kind & ChangeKind.ROOMS:
            self.writer.retain(set(self.data.rooms) - self.registry.orphaned)
        self.scheduler.replan(now)
        deviating = self.deviation_tracker.update(now)
        rooms = None if entity_ids is None else {*entity_ids, *deviating}
        self.heat_watch.refresh(rooms)  # before the entities read it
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
        """Store a manual change and re-evaluate the room."""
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
        self._refresh_now(ChangeKind.ROOMS | ChangeKind.SETTINGS, (old, new))

    def room_orphaned(self, entity_id: str) -> None:
        """The thermostat of a plan was removed."""
        self.decisions.pop(entity_id, None)
        self._refresh_now(ChangeKind.ROOMS, (entity_id,))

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
        await self.presence.async_save()

    async def async_set_active(self, active: bool) -> None:
        """Master switch. Switching on brings all rooms to their target."""
        self.data.active = active
        self.save()
        if active:
            await self.async_evaluate(reason="active", kind=ChangeKind.STATE)
        else:
            self._refresh_now(ChangeKind.STATE)

    async def async_set_away(self, away: bool, source: AwaySource = AwaySource.MANUAL) -> None:
        """Away state; every change re-evaluates all rooms.

        An automatic away state (presence, preheat) that actually switches
        away from off to on overrides what people set by hand: all manual
        changes and boosts of all rooms end (one log entry), then the rooms
        follow the away state. A manually set away state leaves them alone.
        """
        if self._stopped:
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
        self._quick.pop(entity_id, None)
        self.save()
        self.registry.clear(entity_id)
        # the room has no plan any more: evaluating it only tells the listeners
        await self.async_evaluate([entity_id], reason="plan", kind=ChangeKind.ROOMS)

    async def async_set_room_enabled(self, entity_id: str, enabled: bool) -> None:
        """Pause (``False``) or resume the plan of a room (it needs a plan, else an error).

        A paused room is left alone; resuming brings it to its target.
        """
        plan = self.data.rooms.get(entity_id)
        if plan is None:
            raise service_error("no_plan", entity_id=entity_id)
        if plan.enabled == enabled:
            return
        self.data.rooms[entity_id] = replace(plan, enabled=enabled)
        self.history.add(entity_id, "room_resumed" if enabled else "room_paused")
        self.save()
        await self.async_evaluate([entity_id], reason="enabled", kind=ChangeKind.ROOMS)

    async def async_set_exception(
        self, entity_id: str, day: date, slots: tuple[Slot, ...] | None
    ) -> None:
        """Set (or with ``None`` remove) the exception of a room for a date."""
        self.data.rooms[entity_id] = self.data.rooms[entity_id].with_exception(day, slots)
        self._quick.get(entity_id, set()).discard(day)  # replaced by hand
        self.history.add(
            entity_id, "exception_set", via="exception", day=day.isoformat(), removed=slots is None
        )
        self.save()
        await self.async_evaluate([entity_id], reason="exception", kind=ChangeKind.ROOMS)

    async def async_set_today(
        self, entity_id: str, target: Target, *, tomorrow: bool = False
    ) -> tuple[date, bool]:
        """Hold ``target`` for the rest of today (or all of tomorrow) as a date exception.

        Today it replaces a running manual change or boost of the room. The plan
        takes over again with the evening setback (see :func:`.engine.quick_exception`).
        Returns the day of the exception and whether the target applies to the room
        now (not for tomorrow; not while a paused plan, an absence, away or an offline
        thermostat takes precedence).
        """
        now = dt_util.utcnow()
        day = now.astimezone(self.tz).date() + timedelta(days=int(tomorrow))
        inputs = self.decision_inputs()
        slots = engine.quick_exception(
            self.data.rooms[entity_id],
            day,
            target,
            now=now,
            tz=self.tz,
            holidays=inputs.holidays,
            settings=inputs.data.settings,
            from_now=not tomorrow,
        )
        if slots is None:
            raise service_error("nothing_left_today")
        self.data.rooms[entity_id] = self.data.rooms[entity_id].with_exception(day, slots)
        if not tomorrow and (override := self.data.overrides.pop(entity_id, None)) is not None:
            self.history.add(entity_id, "override_reset", kind=str(override.kind))
        self._quick.setdefault(entity_id, set()).add(day)
        self.history.add(
            entity_id,
            "exception_set",
            via="tomorrow" if tomorrow else "today",
            day=day.isoformat(),
            target=target_value(target),
        )
        self.save()
        await self.async_evaluate([entity_id], reason="quick", kind=ChangeKind.ROOMS)
        decision = self.decisions.get(entity_id)
        effective = (
            not tomorrow
            and decision is not None
            and decision.reason is Reason.SCHEDULE
            and decision.target == target
        )
        return day, effective

    async def async_set_settings(self, settings: Settings) -> None:
        """Replace the settings; all rooms are re-evaluated."""
        self.data.settings = settings
        self.save()
        await self.async_evaluate(reason="settings", kind=ChangeKind.SETTINGS)

    async def async_boost(
        self,
        entity_id: str,
        minutes: int | None,
        temperature: float | None,
        *,
        until_next_change: bool = False,
    ) -> datetime:
        """Boost a room; returns the end of the boost.

        ``until_next_change``: the boost ends when the next slot of the plan starts
        (``minutes`` do not apply), at most 24 hours; a plan without a next slot takes the
        duration.
        """
        now = dt_util.utcnow()
        duration = minutes if minutes is not None else self.data.settings.boost_minutes
        until = now + timedelta(minutes=duration)
        if until_next_change:
            inputs = self.decision_inputs()
            following = engine.next_slot_change(
                self.data.rooms[entity_id], now, self.tz, inputs.holidays, inputs.data.settings
            )
            # never longer than a day (a plan may switch rarely)
            until = min(following, now + MAX_BOOST) if following is not None else until
        # Set the override first, so our own change is never taken as manual.
        self.data.overrides[entity_id] = Override(
            since=now, until=until, kind=OverrideKind.BOOST, temperature=temperature
        )
        self.save()
        context = self.writer.new_context()
        self.history.add(entity_id, "boost", context=context, until=until.isoformat())
        climate = ClimateState.from_state(self.hass.states.get(entity_id))
        if self.data.active and climate is not None:
            target = engine.boost_target(self.data.settings, climate.preset_modes, temperature)
            await self.writer.async_apply(entity_id, climate.steps(target), context)
        await self.async_evaluate([entity_id], reason="boost", kind=ChangeKind.STATE)
        return until

    async def async_reset_override(self, entity_id: str | None) -> list[str]:
        """End manual changes/boosts (``None`` = all); returns the rooms reset."""
        rooms = sorted(self.data.overrides) if entity_id is None else [entity_id]
        stored = False
        for room in rooms:
            if (override := self.data.overrides.pop(room, None)) is not None:
                self.history.add(room, "override_reset", kind=str(override.kind))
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
        self._quick.clear()
        self.save()
        self.registry.check_orphans()
        await self.async_evaluate(reason="import", kind=ChangeKind.ALL)

    def thermostat_traits_changed(self, entity_id: str) -> None:
        """Presets, preset temperatures or the held setpoint of a thermostat changed."""
        if self.scheduler.update_next_rise():
            self.notify(ChangeKind.DECISIONS, {entity_id})

    # ------------------------------------------------------------------
    # state for entities, diagnostics and the websocket API
    # ------------------------------------------------------------------

    def room_snapshot(self, entity_id: str) -> RoomSnapshot:
        """Typed, read-only view of one room (cheap; for room entities)."""
        plan = self.data.rooms.get(entity_id)
        return RoomSnapshot(
            decision=self.decisions.get(entity_id),
            enabled=plan is not None and plan.enabled,
            heat=self.heat_watch.demand(entity_id),
        )

    def snapshot(self) -> Snapshot:
        """Typed, read-only view of the whole runtime state (card, diagnostics)."""
        return Snapshot(
            active=self.data.active,
            away=self.data.away,
            holidays=frozenset(self.holiday_calendar.holidays),
            next_change=self.scheduler.next_change,
            decisions=dict(self.decisions),
            deviations=dict(self.deviation_tracker.deviations),
            orphaned=frozenset(self.registry.orphaned),
            windows=dict(self.room_watch.windows),
            doors=dict(self.room_watch.doors),
            offline=dict(self.room_watch.offline),
            history=tuple(self.history),
            away_source=str(self.data.away_source) if self.data.away_source else None,
            away_since=self.data.away_since,
            away_due=self.presence.away_due,
            backup_last=self.backup.last,
            heat=self.heat_watch.demands(),
            next_rise=self.scheduler.next_rise,
            heat_source=self.heat_source.snapshot() if self.heat_source else None,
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
            raise service_error("not_loaded")
        return None
    coordinator: HeizplanCoordinator = entries[0].runtime_data
    return coordinator


__all__ = ["HeizplanConfigEntry", "HeizplanCoordinator", "loaded_coordinator"]

"""Runtime of the Heizplan integration.

The runtime (this coordinator and its components) is the only place that
sets timers, listens to state changes and calls climate actions. All
decisions come from :mod:`.engine`.

The coordinator owns the data, evaluates rooms, keeps the timer and offers
the mutation API used by actions and entities. Everything with its own
listeners lives in a component (:class:`.runtime.Component`):

* :class:`.climate_writer.ClimateWriter` - climate actions, own contexts,
  dry run in observe mode, waiting for the YAML package;
* :class:`.override_watch.OverrideWatch` - manual changes, settle delay,
  thermostats coming back;
* :class:`.registry_watch.RegistryWatch` - renamed and removed thermostats;
* :class:`.observe.LegacyMirror` (observe mode) - the package's data as input;
* :class:`.observe.DeviationTracker` - thermostats not at their target.

Listeners (entities, components) are told what changed
(:class:`.runtime.ChangeKind`).

Timer
    One exact timer at the earliest of ``engine.due_times`` (re-planned after
    every change) plus a daily refresh at local midnight. No minute polling:
    every run of the old package's control automation pushed the
    interesting trace out of the five stored traces.
"""

from __future__ import annotations

import asyncio
from collections.abc import Iterable
from dataclasses import replace
from datetime import date, datetime, timedelta, tzinfo
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.event import async_track_point_in_utc_time, async_track_time_change
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from . import engine
from .climate_writer import ClimateWriter
from .const import SAVE_DELAY, Mode
from .engine import Target
from .models import HeizplanData, Override, OverrideKind, RoomPlan, Settings, Slot
from .observe import DeviationTracker, LegacyMirror
from .override_watch import OverrideWatch
from .registry_watch import RegistryWatch
from .runtime import (
    ChangeKind,
    ChangeListener,
    ClimateState,
    Component,
    EventLog,
    NextChange,
    RoomDecision,
    Snapshot,
    describe,
    target_value,
)
from .store import HeizplanStore

_LOGGER = logging.getLogger(__name__)

REASON_UNAVAILABLE = "unavailable"


class HeizplanCoordinator:
    """Owns the data, the decisions and the timer; starts the components."""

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
        self.next_change: NextChange | None = None
        self.history = EventLog()
        self.writer = ClimateWriter(hass, mode, self.history, self._on_blocking_changed)
        self.mirror = None if self.writer.controls else LegacyMirror(hass, self._on_mirror_change)
        self.registry = RegistryWatch(self)
        self.overrides = OverrideWatch(self)
        self.deviation_tracker = DeviationTracker(self)
        self._listeners: list[tuple[ChangeListener, ChangeKind]] = []
        self._lock = asyncio.Lock()
        self._due = engine.DueTimes(rooms={}, all_rooms=None)
        self._unsub_timer: CALLBACK_TYPE | None = None
        self._unsubs: list[CALLBACK_TYPE] = []

    @property
    def components(self) -> list[Component]:
        """Started in this order, stopped in reverse."""
        components: list[Component] = [self.writer]
        if self.mirror is not None:
            components.append(self.mirror)
        components += [self.registry, self.overrides, self.deviation_tracker]
        return components

    @property
    def tz(self) -> tzinfo:
        """Home Assistant time zone."""
        return dt_util.get_default_time_zone()

    @property
    def orphaned(self) -> set[str]:
        """Rooms whose thermostat was removed (see :mod:`.registry_watch`)."""
        return self.registry.orphaned

    @property
    def deviations(self) -> dict[str, dict[str, Any]]:
        """Rooms whose thermostat differs from the decided target."""
        return self.deviation_tracker.deviations

    # ------------------------------------------------------------------
    # lifecycle and listeners
    # ------------------------------------------------------------------

    async def async_start(self) -> None:
        """Start the components; evaluate once Home Assistant runs."""
        for component in self.components:
            await component.async_start()
        self._unsubs.append(
            async_track_time_change(self.hass, self._async_on_midnight, hour=0, minute=0, second=0)
        )
        self._replan(dt_util.utcnow())
        self._unsubs.append(async_at_started(self.hass, self._async_on_started))

    @callback
    def async_stop(self) -> None:
        """Cancel timers and listeners of the coordinator and all components."""
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        if self._unsub_timer is not None:
            self._unsub_timer()
            self._unsub_timer = None
        for component in reversed(self.components):
            component.async_stop()

    @callback
    def async_add_listener(
        self, update_callback: ChangeListener, kinds: ChangeKind = ChangeKind.ALL
    ) -> CALLBACK_TYPE:
        """Call ``update_callback(kind)`` whenever something of ``kinds`` changes."""
        listener = (update_callback, kinds)
        self._listeners.append(listener)

        @callback
        def remove() -> None:
            self._listeners.remove(listener)

        return remove

    @callback
    def notify(self, kind: ChangeKind) -> None:
        """Tell the listeners interested in ``kind``."""
        for update_callback, kinds in list(self._listeners):
            if kinds & kind:
                update_callback(kind)

    async def _async_on_started(self, _hass: HomeAssistant) -> None:
        await self.async_evaluate(reason="start", kind=ChangeKind.ALL)

    @callback
    def _on_blocking_changed(self, blocking: bool) -> None:
        if blocking:
            self.notify(ChangeKind.STATE)
        else:
            self.async_request_evaluate(None, "legacy_off", ChangeKind.STATE)

    @callback
    def _on_mirror_change(self) -> None:
        self.async_request_evaluate(None, "legacy_data", ChangeKind.ALL)

    # ------------------------------------------------------------------
    # evaluation
    # ------------------------------------------------------------------

    def decision_data(self) -> HeizplanData:
        """Data the decisions are made from (observe mode: the package's)."""
        if self.mirror is not None and self.mirror.data is not None:
            return self.mirror.data
        return self.data

    def decision_holidays(self) -> set[date]:
        """Holidays the decisions use (observe mode: the package's)."""
        if self.mirror is not None and self.mirror.data is not None:
            return self.mirror.holidays
        return self.holidays

    def _room_order(self, entity_ids: Iterable[str]) -> list[str]:
        wanted = set(entity_ids)
        ordered = [e for e in self.decision_data().order if e in wanted]
        return ordered + sorted(wanted.difference(ordered))

    @callback
    def async_request_evaluate(
        self,
        entity_ids: list[str] | None,
        reason: str,
        kind: ChangeKind = ChangeKind.DECISIONS,
    ) -> None:
        """Evaluate in a task (from callbacks); ``None`` = all rooms."""
        self.entry.async_create_task(
            self.hass, self.async_evaluate(entity_ids, reason, kind), f"heizplan_{reason}"
        )

    async def async_evaluate(
        self,
        entity_ids: Iterable[str] | None = None,
        reason: str = "update",
        kind: ChangeKind = ChangeKind.DECISIONS,
    ) -> None:
        """Bring the given rooms (default: all) to their current target."""
        async with self._lock:
            now = dt_util.utcnow()
            try:
                self.writer.refresh_blocking()
                self._clear_expired(now)
                data = self.decision_data()
                if data.active:
                    rooms = data.rooms if entity_ids is None else entity_ids
                    for entity_id in self._room_order(e for e in rooms if e in data.rooms):
                        try:
                            await self._async_evaluate_room(entity_id, data, now, reason)
                        except Exception:
                            # Never let one room stop the others (or the timer).
                            _LOGGER.exception("Heizplan: could not evaluate %s", entity_id)
                            self.history.add(entity_id, "error", trigger=reason)
            finally:
                # Without a re-plan there would be no timer until midnight.
                self._refresh(now, kind)

    async def _async_evaluate_room(
        self, entity_id: str, data: HeizplanData, now: datetime, reason: str
    ) -> None:
        climate = ClimateState.from_state(self.hass.states.get(entity_id))
        if entity_id in self.orphaned or climate is None:
            self._record(entity_id, REASON_UNAVAILABLE, None, (), executed=False, now=now)
            return
        decision = engine.resolve(
            entity_id,
            data,
            now,
            self.tz,
            self.decision_holidays(),
            away=data.away,
            preset_modes=climate.preset_modes,
        )
        actions = climate.steps(decision.target) if decision.target is not None else []
        described = tuple(describe(a) for a in actions)
        execute = bool(actions) and self.writer.can_act
        self._record(
            entity_id, str(decision.reason), decision.target, described, executed=execute, now=now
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

    def _clear_expired(self, now: datetime) -> None:
        expired = [e for e, o in self.data.overrides.items() if not o.active(now)]
        for entity_id in expired:
            del self.data.overrides[entity_id]
            self.history.add(entity_id, "override_expired")
        if expired:
            self._save()

    def _refresh(self, now: datetime, kind: ChangeKind) -> None:
        """Re-plan, recompute the deviations and tell the listeners."""
        self._replan(now)
        self.deviation_tracker.update(now)
        self.notify(kind | ChangeKind.DECISIONS)

    @callback
    def async_update_deviations(self, *, force_notify: bool = False) -> None:
        """Recompute the deviations after a thermostat changed."""
        if self.deviation_tracker.update(dt_util.utcnow()) or force_notify:
            self.notify(ChangeKind.DECISIONS)

    # ------------------------------------------------------------------
    # timer
    # ------------------------------------------------------------------

    def _replan(self, now: datetime) -> None:
        """Set the single timer to the next instant any decision may change."""
        if self._unsub_timer is not None:
            self._unsub_timer()
            self._unsub_timer = None
        data = self.decision_data()
        self._due = engine.due_times(data, now, self.tz, self.decision_holidays())
        wakeup = self._due.earliest
        self.next_change = None if wakeup is None else self._next_change(data, wakeup)
        if wakeup is not None:
            self._unsub_timer = async_track_point_in_utc_time(
                self.hass, self._async_on_timer, wakeup
            )

    def _next_change(self, data: HeizplanData, at: datetime) -> NextChange:
        wakeup = at.astimezone(self.tz)
        rooms = self._room_order(
            e for e, due in self._due.rooms.items() if due == at and e in data.rooms
        )
        if not rooms:
            return NextChange(at=wakeup, entity_id=None, target=None)
        entity_id = rooms[0]
        climate = ClimateState.from_state(self.hass.states.get(entity_id))
        decision = engine.resolve(
            entity_id,
            data,
            wakeup,
            self.tz,
            self.decision_holidays(),
            away=data.away,
            preset_modes=climate.preset_modes if climate is not None else [],
        )
        return NextChange(at=wakeup, entity_id=entity_id, target=decision.target)

    async def _async_on_timer(self, _now: datetime) -> None:
        self._unsub_timer = None
        now = dt_util.utcnow()
        if self._due.all_rooms is not None and self._due.all_rooms <= now:
            due: list[str] | None = None
        else:
            due = [e for e, at in self._due.rooms.items() if at <= now]
        await self.async_evaluate(due, reason="schedule")

    @callback
    def _async_on_midnight(self, _now: datetime) -> None:
        # Phase 2 reloads the holidays here. Clear expired overrides and
        # re-plan; nothing is set unless a room is due.
        self.async_request_evaluate([], "midnight")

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
        self._save()
        self.async_request_evaluate([entity_id], "manual", ChangeKind.STATE)

    def rename_entity(self, old: str, new: str) -> None:
        """Follow a renamed entity: plan, override, order, absences and settings."""
        data = self.data
        if data.settings.rename_entity(old, new):
            self.history.add(new, "renamed_in_settings", old_entity_id=old)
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
        self.decisions = rename(self.decisions)
        if old in self.orphaned:
            self.registry.clear(old)
        self.history.add(new, "renamed", old_entity_id=old)
        _LOGGER.info("Heizplan: moved the plan of %s to %s", old, new)
        self._save()
        self._refresh(dt_util.utcnow(), ChangeKind.ROOMS | ChangeKind.SETTINGS)

    def room_orphaned(self, entity_id: str) -> None:
        """The thermostat of a plan was removed."""
        self.decisions.pop(entity_id, None)
        self._refresh(dt_util.utcnow(), ChangeKind.ROOMS)

    # ------------------------------------------------------------------
    # changes requested through actions and entities
    # ------------------------------------------------------------------

    def _save(self) -> None:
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
        self._save()
        if active:
            await self.async_evaluate(reason="active", kind=ChangeKind.STATE)
        else:
            self._refresh(dt_util.utcnow(), ChangeKind.STATE)

    async def async_set_away(self, away: bool) -> None:
        """Away state; every change re-evaluates all rooms."""
        self.data.away = away
        self._save()
        await self.async_evaluate(reason="away", kind=ChangeKind.STATE)

    async def async_set_plan(self, entity_id: str, plan: RoomPlan) -> None:
        """Store (or replace) the plan of a room."""
        self.data.rooms[entity_id] = plan
        if entity_id not in self.data.order:
            self.data.order.append(entity_id)
        self._save()
        self.registry.clear(entity_id)
        await self.async_evaluate([entity_id], reason="plan", kind=ChangeKind.ROOMS)

    async def async_delete_plan(self, entity_id: str) -> None:
        """Delete the plan, override and order entry of a room."""
        self.data.rooms.pop(entity_id, None)
        self.data.overrides.pop(entity_id, None)
        self.data.order = [e for e in self.data.order if e != entity_id]
        self.decisions.pop(entity_id, None)
        self._save()
        self.registry.clear(entity_id)
        await self.async_evaluate([], reason="plan", kind=ChangeKind.ROOMS)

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
        await self.async_evaluate([entity_id], reason="exception", kind=ChangeKind.ROOMS)

    async def async_set_settings(self, settings: Settings) -> None:
        """Replace the settings; all rooms are re-evaluated (like the package)."""
        self.data.settings = settings
        self._save()
        await self.async_evaluate(reason="settings", kind=ChangeKind.SETTINGS)

    async def async_boost(
        self, entity_id: str, minutes: int | None, temperature: float | None
    ) -> datetime:
        """Boost a room; returns the end of the boost."""
        now = dt_util.utcnow()
        duration = minutes if minutes is not None else self.data.settings.boost_minutes
        until = now + timedelta(minutes=duration)
        # Set the override first, so our own change is never taken as manual.
        self.data.overrides[entity_id] = Override(since=now, until=until, kind=OverrideKind.BOOST)
        self._save()
        self.history.add(entity_id, "boost", until=until.isoformat())
        climate = ClimateState.from_state(self.hass.states.get(entity_id))
        if self.data.active and climate is not None:
            target = self._boost_target(climate, temperature)
            await self.writer.async_apply(entity_id, climate.steps(target))
        await self.async_evaluate([entity_id], reason="boost", kind=ChangeKind.STATE)
        return until

    def _boost_target(self, climate: ClimateState, temperature: float | None) -> Target:
        if temperature is None and "boost" in climate.preset_modes:
            return Target(preset="boost")
        if temperature is None:
            temperature = self.data.settings.boost_temperature
        return Target(temperature=temperature)

    async def async_reset_override(self, entity_id: str | None) -> list[str]:
        """End manual changes/boosts (``None`` = all); returns the rooms reset."""
        rooms = sorted(self.data.overrides) if entity_id is None else [entity_id]
        stored = False
        for room in rooms:
            if self.data.overrides.pop(room, None) is not None:
                self.history.add(room, "override_reset")
                stored = True
        if stored:
            self._save()
        await self.async_evaluate(rooms, reason="reset", kind=ChangeKind.STATE)
        return rooms

    async def async_import(self, data: HeizplanData) -> None:
        """Replace all data."""
        self.data = data
        self.decisions.clear()
        self._save()
        self.registry.check_orphans()
        await self.async_evaluate(reason="import", kind=ChangeKind.ALL)

    # ------------------------------------------------------------------
    # state for sensors, diagnostics (and later the websocket API)
    # ------------------------------------------------------------------

    def snapshot(self) -> Snapshot:
        """Typed, read-only view of the runtime state."""
        return Snapshot(
            mode=self.mode,
            active=self.data.active,
            away=self.data.away,
            holidays=frozenset(self.decision_holidays()),
            next_change=self.next_change,
            decisions=dict(self.decisions),
            deviations=dict(self.deviations),
            orphaned=frozenset(self.orphaned),
            legacy_blocking=self.writer.blocking,
            observe=self.mirror.as_diagnostics() if self.mirror is not None else None,
            history=tuple(self.history),
        )


type HeizplanConfigEntry = ConfigEntry[HeizplanCoordinator]

__all__ = ["HeizplanConfigEntry", "HeizplanCoordinator"]

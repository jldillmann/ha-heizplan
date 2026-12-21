"""Heat source component: reads the boiler and proposes a flow (mode *observe*).

Only part of the runtime when the config subentry "Therme" exists. In mode *off* it
neither reads nor writes. In *observe* it reads through the adapter (:mod:`.ebusd`),
recomputes the proposal (:func:`.logic.proposal`) when the rooms or the boiler change,
keeps burner runs and a short history in memory and tells the listeners
``ChangeKind.HEAT_SOURCE``. It never writes to the boiler (that comes with *active*).
"""

from __future__ import annotations

from collections import deque
from collections.abc import Mapping
from dataclasses import dataclass, field, replace
from datetime import datetime, timedelta
import logging
from types import MappingProxyType
from typing import TYPE_CHECKING, Any, Final

from homeassistant.config_entries import ConfigSubentry
from homeassistant.core import CALLBACK_TYPE, callback
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.util import dt as dt_util

from ..const import ISSUE_HEAT_SOURCE_MQTT
from ..issues import set_issue
from ..runtime import ChangeKind, ComponentBase, outdoor_temperature
from . import logic
from .ebusd import POLL, EbusdAdapter
from .logic import (
    BoilerValues,
    BurnerRun,
    FlowParams,
    HeatSourceMode,
    Proposal,
    RoomNeed,
    Sample,
    SetModeSeen,
    UpcomingRise,
)

if TYPE_CHECKING:
    from ..coordinator import HeizplanCoordinator

_LOGGER = logging.getLogger(__name__)

SUBENTRY_TYPE: Final = "heat_source"
CONNECTION_TIMEOUT: Final = timedelta(minutes=3)
SAMPLE_INTERVAL: Final = timedelta(minutes=2)
HISTORY_SAMPLES: Final = 120  # 4 hours
RUNS_KEPT: Final = 500
# a value older than this many poll intervals counts as unknown
STALE_INTERVALS: Final = 3
_FAST_KEYS: Final = frozenset({"flow", "return", "flame", "state_number", "pump"})
_MEDIUM_KEYS: Final = frozenset({"modulation", "pressure", "flow_desired", "external_min"})
_MAX_AGE: Final = {
    **dict.fromkeys(_FAST_KEYS, timedelta(seconds=min(POLL) * STALE_INTERVALS)),
    **dict.fromkeys(_MEDIUM_KEYS, timedelta(seconds=sorted(POLL)[1] * STALE_INTERVALS)),
}
SETMODE_MAX_AGE: Final = timedelta(minutes=2)  # a controller sends it every ~10 s
# new values are told to the listeners at most this often (each update carries the history)
NOTIFY_DELAY: Final = timedelta(seconds=30)


SETUP_KEYS: Final = ("adapter", "mqtt_prefix", "circuit")


def setup_key(data: Mapping[str, Any]) -> dict[str, Any]:
    """The subentry data that needs a reload when it changes: how the boiler is reached.

    The mode and the flow parameters are applied while running (:meth:`HeatSourceControl.apply`).
    """
    return {k: data.get(k) for k in SETUP_KEYS}


@dataclass(frozen=True, slots=True)
class HeatSourceSnapshot:
    """Typed, read-only view of the heat source (``Snapshot.heat_source``)."""

    mode: HeatSourceMode
    connected: bool
    values: BoilerValues
    device: Mapping[str, Any]  # device parameters and counters
    knob: float | None  # knob setting of the boiler, when it shows
    proposal: Proposal | None
    foreign: SetModeSeen | None  # SetMode of another controller, recent
    stats: logic.BurnerStats
    recommendations: tuple[logic.Recommendation, ...]
    spread: float | None
    params: FlowParams
    history: tuple[Sample, ...] = field(default=())

    def as_dict(self) -> dict[str, Any]:
        return {
            "mode": str(self.mode),
            "connected": self.connected,
            "values": self.values.as_dict(),
            "device": dict(self.device),
            "knob": self.knob,
            "proposal": self.proposal.as_dict() if self.proposal else None,
            "foreign": (
                {
                    "at": self.foreign.at.isoformat(),
                    "flow": self.foreign.flow,
                    "blocked": self.foreign.blocked,
                }
                if self.foreign
                else None
            ),
            "stats": self.stats.as_dict(),
            "recommendations": [str(r) for r in self.recommendations],
            "spread": round(self.spread, 1) if self.spread is not None else None,
            "params": self.params.as_dict(),
            "history": [s.as_dict() for s in self.history],
        }


class HeatSourceControl(ComponentBase):
    """Reads the boiler and keeps the proposal (see module docstring)."""

    def __init__(self, coordinator: HeizplanCoordinator, subentry: ConfigSubentry) -> None:
        super().__init__(coordinator)
        self.subentry_id = subentry.subentry_id
        data = subentry.data
        self.setup_data: Mapping[str, Any] = MappingProxyType(dict(data))  # as loaded
        self.params = FlowParams.from_dict(data)
        try:
            self.mode = HeatSourceMode(data.get("mode", HeatSourceMode.OFF))
        except ValueError:
            self.mode = HeatSourceMode.OFF
        self._adapter = EbusdAdapter(
            self.hass,
            str(data.get("mqtt_prefix", "ebusd")),
            str(data.get("circuit", "bai")),
            self._on_value,
        )
        self._values: dict[str, tuple[Any, datetime]] = {}
        self._last_message: datetime | None = None
        self._foreign: SetModeSeen | None = None
        self._runs: deque[BurnerRun] = deque(maxlen=RUNS_KEPT)
        self._history: deque[Sample] = deque(maxlen=HISTORY_SAMPLES)
        self._observed_since: datetime | None = None
        self._reading: list[CALLBACK_TYPE] = []
        self._starting = False
        self._generation = 0  # raised by every stop: a pending start then gives up
        self._rise_timer = self.timer(lambda _now: self._recompute())
        self._notify_timer = self.timer(lambda _now: self._notify())
        self.proposal: Proposal | None = None
        self.mqtt_missing = False

    # ------------------------------------------------------------------
    # lifecycle
    # ------------------------------------------------------------------

    def on_start(self) -> None:
        self.track(
            self.coordinator.async_add_listener(
                self._on_rooms_changed,
                ChangeKind.DECISIONS | ChangeKind.HEAT | ChangeKind.SETTINGS | ChangeKind.STATE,
            )
        )
        if self.mode is not HeatSourceMode.OFF:
            self.spawn(self._async_start_reading(), "heizplan heat source", background=True)

    def on_stop(self) -> None:
        self._stop_reading()

    async def _async_start_reading(self) -> None:
        if self._reading or self._starting:
            return
        generation = self._generation
        self._starting = True
        try:
            unsub = await self._adapter.async_subscribe()
        finally:
            self._starting = False
        if generation != self._generation:  # stopped or switched off meanwhile
            if unsub is not None:
                unsub()
            return
        self.mqtt_missing = unsub is None
        set_issue(self.hass, ISSUE_HEAT_SOURCE_MQTT, self.mqtt_missing)
        if unsub is None or self.mode is HeatSourceMode.OFF:
            if unsub is not None:
                unsub()
            self._notify()
            return
        self._reading.append(unsub)
        self._observed_since = dt_util.utcnow()
        for seconds, messages in POLL.items():
            self._reading.append(
                async_track_time_interval(
                    self.hass,
                    self._poller(messages),
                    timedelta(seconds=seconds),
                    name=f"heizplan heat source poll {seconds}s",
                )
            )
        self._reading.append(
            async_track_time_interval(
                self.hass, self._sample, SAMPLE_INTERVAL, name="heizplan heat source sample"
            )
        )
        self._recompute()
        for messages in POLL.values():
            self._request(messages)

    def _poller(self, messages: tuple[str, ...]) -> Any:
        @callback
        def poll(_now: datetime) -> None:
            self._request(messages)

        return poll

    def _request(self, messages: tuple[str, ...]) -> None:
        """Ask ebusd for these values (answers come in as messages)."""
        self.spawn(
            self._adapter.async_request(messages), "heizplan heat source request", background=True
        )

    def _stop_reading(self) -> None:
        self._generation += 1
        self._notify_timer.cancel()
        for unsub in self._reading:
            unsub()
        self._reading.clear()
        self._values.clear()
        self._last_message = None
        self._foreign = None
        self._runs.clear()
        self._history.clear()
        self._observed_since = None

    # ------------------------------------------------------------------
    # mode
    # ------------------------------------------------------------------

    async def async_set_mode(self, mode: HeatSourceMode) -> None:
        """Switch the mode at once (persisted in the subentry, no reload)."""
        if mode is self.mode:
            return
        entry = self.coordinator.entry
        subentry = entry.subentries.get(self.subentry_id)
        if subentry is not None:
            self.hass.config_entries.async_update_subentry(
                entry, subentry, data={**subentry.data, "mode": str(mode)}
            )
        self.mode = mode
        self.coordinator.history.add(None, "heat_source_mode", mode=str(mode))
        if mode is HeatSourceMode.OFF:
            self._stop_reading()
            set_issue(self.hass, ISSUE_HEAT_SOURCE_MQTT, False)
            self.mqtt_missing = False
            self._recompute()
        else:
            await self._async_start_reading()
        self._notify()

    # ------------------------------------------------------------------
    # flow parameters
    # ------------------------------------------------------------------

    def apply(self, data: Mapping[str, Any]) -> None:
        """Take over changed flow parameters of the subentry (no reload)."""
        params = FlowParams.from_dict(data)
        if params != self.params:
            self.params = params
            self._recompute()
            self._notify()

    def set_params(self, values: Mapping[str, float]) -> None:
        """Change flow parameters (action): stored in the subentry, applied at once."""
        entry = self.coordinator.entry
        subentry = entry.subentries.get(self.subentry_id)
        if subentry is None:
            return
        data = {**subentry.data, **values}
        self.hass.config_entries.async_update_subentry(entry, subentry, data=data)
        self.apply(data)

    # ------------------------------------------------------------------
    # values
    # ------------------------------------------------------------------

    @callback
    def _on_value(self, key: str, value: Any, at: datetime) -> None:
        if self.mode is HeatSourceMode.OFF or not self._reading:
            return
        reconnected = not self.connected(at)
        self._last_message = at
        if key == "setmode":
            flow, blocked = value
            self._foreign = SetModeSeen(at, flow, blocked)
        else:
            if key == "flame":
                self._track_flame(bool(value), at)
            previous = self._values.get(key)
            self._values[key] = (value, at)
            if key == "flowset_max" and (previous is None or previous[0] != value):
                self._recompute()
        if reconnected:
            self._notify()
        elif not self._notify_timer.armed:
            self._notify_timer.after(NOTIFY_DELAY)

    def _track_flame(self, on: bool, at: datetime) -> None:
        """Count a run only from a seen off->on to a seen on->off (called before storing)."""
        previous = self._values.get("flame")
        running = bool(self._runs) and self._runs[-1].end is None
        if previous is None or at - previous[1] > _MAX_AGE["flame"]:
            # unknown before: a run open across the gap ended at the latest when last seen,
            # and one burning now has an unknown start
            if running and previous is not None:
                self._runs[-1] = replace(self._runs[-1], end=previous[1])
            return
        if on and not previous[0] and not running:
            self._runs.append(BurnerRun(at))
        elif not on and running:
            self._runs[-1] = replace(self._runs[-1], end=at)

    def _value(self, key: str, now: datetime) -> Any:
        found = self._values.get(key)
        if found is None:
            return None
        value, at = found
        max_age = _MAX_AGE.get(key)
        return None if max_age is not None and now - at > max_age else value

    def values(self, now: datetime | None = None) -> BoilerValues:
        """The values read, without stale ones."""
        now = now or dt_util.utcnow()
        state = self._value("state_number", now)
        return BoilerValues(
            flow=self._value("flow", now),
            return_=self._value("return", now),
            flame=self._value("flame", now),
            state_number=int(state) if state is not None else None,
            pump=self._value("pump", now),
            modulation=self._value("modulation", now),
            pressure=self._value("pressure", now),
            flow_desired=self._value("flow_desired", now),
            external_min=self._value("external_min", now),
        )

    def device(self) -> dict[str, Any]:
        """Device parameters and counters (read hourly, never written)."""
        found = {k: v[0] for k, v in self._values.items() if k not in _FAST_KEYS | _MEDIUM_KEYS}
        hundreds, rest = found.pop("starts_hundreds", None), found.pop("starts_rest", None)
        if hundreds is not None and rest is not None:
            found["starts_total"] = int(hundreds + rest)
        return found

    def connected(self, now: datetime | None = None) -> bool:
        now = now or dt_util.utcnow()
        return self._last_message is not None and now - self._last_message <= CONNECTION_TIMEOUT

    def foreign(self, now: datetime | None = None) -> SetModeSeen | None:
        """SetMode of another controller, if it was seen recently."""
        now = now or dt_util.utcnow()
        seen = self._foreign
        return seen if seen is not None and now - seen.at <= SETMODE_MAX_AGE else None

    # ------------------------------------------------------------------
    # proposal and statistics
    # ------------------------------------------------------------------

    @callback
    def _on_rooms_changed(self, _kind: ChangeKind) -> None:
        self._recompute()

    def _recompute(self) -> None:
        if self.mode is HeatSourceMode.OFF:
            proposal = None
            self._rise_timer.cancel()
        else:
            coordinator = self.coordinator
            needing = set(coordinator.heat_watch.needing())
            needs = [
                RoomNeed(room, demand.kelvin, room in needing, demand.online)
                for room, demand in coordinator.heat_watch.demands().items()
            ]
            rise = coordinator.scheduler.next_rise
            flowset = self._values.get("flowset_max")
            now = dt_util.utcnow()
            # the proposal changes when the rise enters its lead time: recompute then
            lead_start = rise.at - timedelta(minutes=self.params.rise_lead) if rise else None
            if lead_start is not None and lead_start > now:
                self._rise_timer.at(lead_start)
            else:
                self._rise_timer.cancel()
            proposal = logic.proposal(
                needs,
                UpcomingRise(rise.at, rise.entity_id, rise.delta) if rise else None,
                now,
                active=coordinator.data.active,
                outdoor=outdoor_temperature(self.hass, coordinator.data.settings),
                params=self.params,
                flowset_max=float(flowset[0]) if flowset else None,
            )
        if proposal != self.proposal:
            self.proposal = proposal
            self._notify()

    @callback
    def _sample(self, now: datetime) -> None:
        values = self.values(now)
        proposal = self.proposal
        foreign = self.foreign(now)
        self._history.append(
            Sample(
                at=now,
                flow=values.flow,
                return_=values.return_,
                flame=values.flame,
                proposal=proposal.flow if proposal else None,
                foreign=foreign.flow if foreign else None,
            )
        )
        self._notify()

    def _notify(self) -> None:
        self.coordinator.notify(ChangeKind.HEAT_SOURCE)

    def stats(self, now: datetime | None = None) -> logic.BurnerStats:
        """Burner runs of the last 24 hours (while reading)."""
        now = now or dt_util.utcnow()
        return logic.burner_stats(self._runs, now, self._observed_since or now)

    def snapshot(self) -> HeatSourceSnapshot:
        """Everything the card and diagnostics show."""
        now = dt_util.utcnow()
        values = self.values(now)
        stats = self.stats(now)
        spread = logic.mean_spread((s.flow, s.return_, s.flame) for s in self._history)
        return HeatSourceSnapshot(
            mode=self.mode,
            connected=self.connected(now),
            values=values,
            device=MappingProxyType(self.device()),
            knob=logic.knob_limit(values.flow_desired, values.external_min),
            proposal=self.proposal,
            foreign=self.foreign(now),
            stats=stats,
            recommendations=logic.recommendations(stats, spread),
            spread=spread,
            params=self.params,
            history=tuple(self._history),
        )

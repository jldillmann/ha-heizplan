"""Heat source component: reads the boiler, proposes a flow and, in *active*, sends it.

Only part of the runtime when the config subentry "Therme" exists. In mode *off* it
neither reads nor writes. In *observe* its :class:`.reader.BoilerReader` reads through
the adapter, the component recomputes the proposal (:func:`.logic.proposal`) when the
rooms, the outdoor temperature, d.71 or the flow parameters change and at the start of
a planned rise's lead time, and tells the listeners ``ChangeKind.HEAT_SOURCE`` (new
values at most every 30 s). In *active* its :class:`.writer.BoilerWriter` sends the
proposal as ``SetMode``; when writing does not work or another controller sends, the
component falls back to *observe* with a repair issue and a notification. In *observe*
the writer runs dry: it decides the same way but sends nothing.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from datetime import datetime, timedelta
from types import MappingProxyType
from typing import TYPE_CHECKING, Any, Final

from homeassistant.config_entries import ConfigSubentry
from homeassistant.core import CALLBACK_TYPE, Event, EventStateChangedData, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_state_change_event, async_track_time_interval
from homeassistant.util import dt as dt_util

from ..const import (
    DOMAIN,
    ISSUE_HEAT_SOURCE_FOREIGN,
    ISSUE_HEAT_SOURCE_MQTT,
    ISSUE_HEAT_SOURCE_NO_ECHO,
)
from ..issues import set_issue
from ..runtime import ChangeKind, ComponentBase, outdoor_temperature, service_error
from . import logic
from .alerts import BoilerAlerts
from .boiler_params import BoilerParams
from .command import Command, Status, Why
from .day_log import DayLog
from .gas_meter import GasMeter
from .logic import (
    BoilerValues,
    FlowParams,
    HeatSourceMode,
    Proposal,
    RoomNeed,
    SetModeSeen,
    UpcomingRise,
)
from .reader import BoilerReader
from .writer import BoilerWriter, WriteFailure

if TYPE_CHECKING:
    from ..coordinator import HeizplanCoordinator

SUBENTRY_TYPE: Final = "heat_source"
# new values are told to the listeners at most this often
NOTIFY_DELAY: Final = timedelta(seconds=30)
# how long the last outdoor temperature counts when its source fails
OUTDOOR_KEPT: Final = timedelta(hours=6)
# looking for the adapter's device (MQTT discovery may come later): at most this often,
# once per history sample (every 2 min)
LINK_ATTEMPTS: Final = 10
ALERT_INTERVAL: Final = timedelta(minutes=2)


SETUP_KEYS: Final = ("adapter", "mqtt_prefix", "circuit")


# subentry data: settings of the boiler as they were before Heizplan first changed them
ORIGINALS_KEY: Final = "boiler_originals"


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
    command: Command | None = None  # what the control does now, or would do (dry run)
    sending: bool = False  # False: dry run, nothing is sent
    offline: tuple[str, ...] = ()  # rooms not reachable, as the control sees it
    outdoor: float | None = None  # outdoor temperature of the settings, if one is chosen
    gas: Mapping[str, Any] | None = None  # see GasMeter.as_dict
    boiler_params: tuple[Mapping[str, Any], ...] = ()  # see BoilerParams.as_list
    until: datetime | None = None  # when the status of ``command`` is over at the latest
    days: Mapping[str, Any] | None = None  # see DayLog.as_dict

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
            "outdoor": self.outdoor,
            "gas": dict(self.gas) if self.gas is not None else None,
            "boiler_params": [dict(p) for p in self.boiler_params],
            "days": dict(self.days) if self.days is not None else None,
            "control": (
                {
                    "status": str(self.command.status),
                    "why": str(self.command.why),
                    "flow": self.command.flow,
                    "blocked": self.command.blocked,
                    "adjusted": self.command.adjusted,
                    "basis": self.command.basis,
                    "dry_run": not self.sending,
                    "offline": list(self.offline),
                    "until": self.until.isoformat() if self.until else None,
                }
                if self.command
                else None
            ),
            # Kept empty for one release so a cached 1.2.x card still renders
            # (it maps over this list); remove in 1.4.
            "history": [],
        }


class HeatSourceControl(ComponentBase):
    """Mode, flow parameters and proposal of the heat source (see module docstring)."""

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
        self.reader = BoilerReader(self, data, self._on_values, self._on_missing)
        self.writer = BoilerWriter(
            self, coordinator, self.reader, self._on_write_failure, self._notify
        )
        originals = data.get(ORIGINALS_KEY)
        self.boiler_params = BoilerParams(
            self.reader,
            originals if isinstance(originals, Mapping) else {},
            self._store_originals,
            self._on_param_written,
        )
        self.gas = GasMeter(self, self.reader, self._notify)
        self.days = DayLog(self, self.reader, self.gas)
        self.alerts = BoilerAlerts(self, coordinator, self.reader, self.days)
        self.reader.on_tick = self._on_tick
        self._rise_timer = self.timer(lambda _now: self._recompute())
        self._notify_timer = self.timer(lambda _now: self._notify())
        self._unsub_outdoor: CALLBACK_TYPE | None = None
        self._outdoor_sensor = ""
        self._outdoor: float | None = None  # current, or the last value while it fails
        self._outdoor_failed: datetime | None = None  # since when
        self._outdoor_timer = self.timer(lambda _now: self._recompute())
        self._told_outdoor: float | None = None  # as the listeners were last told
        self._planned_rise: datetime | None = None
        self.proposal: Proposal | None = None
        self.mqtt_missing = False
        self._link_attempts = 0  # LINK_ATTEMPTS: linked, or given up

    # ------------------------------------------------------------------
    # lifecycle
    # ------------------------------------------------------------------

    async def async_start(self) -> None:
        """Load what was counted so far before anything is read."""
        await self.gas.async_load()
        await self.days.async_load()
        await super().async_start()

    def on_start(self) -> None:
        self.track(
            self.coordinator.async_add_listener(
                self._on_rooms_changed,
                ChangeKind.DECISIONS | ChangeKind.HEAT | ChangeKind.SETTINGS | ChangeKind.STATE,
            )
        )
        # also while the reader still waits for MQTT and tells nothing
        self.track(async_track_time_interval(self.hass, self._check_alerts, ALERT_INTERVAL))
        self._follow_outdoor()
        if self.mode is not HeatSourceMode.OFF:
            self.reader.start()
            self._start_writer()

    def _start_writer(self) -> None:
        sending = self.mode is HeatSourceMode.ACTIVE
        self.writer.start(self.proposal, self.params, sending=sending)

    def on_stop(self) -> None:
        self.writer.stop()
        self.reader.stop()
        self.gas.stop()
        self.days.stop()
        self._notify_timer.cancel()
        if self._unsub_outdoor is not None:
            self._unsub_outdoor()
            self._unsub_outdoor = None

    def _follow_outdoor(self) -> None:
        """Recompute when the outdoor temperature of the settings changes (heating curve)."""
        sensor = self.coordinator.data.settings.outdoor_sensor
        if sensor == self._outdoor_sensor and (self._unsub_outdoor is not None or not sensor):
            return
        if self._unsub_outdoor is not None:
            self._unsub_outdoor()
            self._unsub_outdoor = None
        self._outdoor_sensor = sensor
        self._outdoor = self._outdoor_failed = None
        if sensor:
            self._unsub_outdoor = async_track_state_change_event(
                self.hass, sensor, self._on_outdoor_changed
            )

    def _read_outdoor(self, now: datetime) -> float | None:
        """Outdoor temperature. If its source fails, the last value for ``OUTDOOR_KEPT``:
        falling back to the base value at once would mean cool water in the cold."""
        value = outdoor_temperature(self.hass, self.coordinator.data.settings)
        self._outdoor_timer.cancel()
        if value is not None:
            self._outdoor, self._outdoor_failed = value, None
        elif self._outdoor is not None:
            self._outdoor_failed = self._outdoor_failed or now
            if now < (until := self._outdoor_failed + OUTDOOR_KEPT):
                self._outdoor_timer.at(until)
            else:
                self._outdoor = self._outdoor_failed = None
        return self._outdoor

    @property
    def outdoor(self) -> float | None:
        """The outdoor temperature the heating curve uses now."""
        return self._outdoor

    def _note_rise(self, planned: datetime | None, now: datetime) -> None:
        """Tell the writer when a planned rise has come: it shortens the block time."""
        if (before := self._planned_rise) is not None and before != planned and before <= now:
            self.writer.rose(now - before)
        self._planned_rise = planned

    @callback
    def _on_outdoor_changed(self, _event: Event[EventStateChangedData]) -> None:
        self._recompute()

    @callback
    def _on_missing(self, missing: bool) -> None:
        if missing == self.mqtt_missing:
            return
        self.mqtt_missing = missing
        set_issue(self.hass, ISSUE_HEAT_SOURCE_MQTT, missing)
        self._notify()

    # ------------------------------------------------------------------
    # mode
    # ------------------------------------------------------------------

    async def async_set_mode(self, mode: HeatSourceMode) -> None:
        """Switch the mode at once (persisted in the subentry, no reload). *Active* needs
        the boiler read and no other controller sending (``heat_source_not_ready``)."""
        if mode is self.mode:
            return
        if mode is HeatSourceMode.ACTIVE:
            if self.mode is not HeatSourceMode.OBSERVE or not self.reader.connected():
                raise service_error("heat_source_not_read")
            if self.reader.foreign() is not None:
                raise service_error("heat_source_foreign")
            for issue in (ISSUE_HEAT_SOURCE_NO_ECHO, ISSUE_HEAT_SOURCE_FOREIGN):
                set_issue(self.hass, issue, False)
        self.alerts.mode_chosen()
        await self._async_change_mode(mode)

    async def _async_change_mode(self, mode: HeatSourceMode) -> None:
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
        self.writer.stop()
        self.alerts.control_ended()
        if mode is HeatSourceMode.OFF:
            self.reader.stop()
            self._notify_timer.cancel()
            self._on_missing(False)
        else:
            self.reader.start()
        self._recompute()
        if mode is not HeatSourceMode.OFF:
            self._start_writer()
        self._notify()

    @callback
    def _on_write_failure(self, failure: str) -> None:
        """Writing does not work or another controller sends: back to *observe*."""
        set_issue(self.hass, f"heat_source_{failure}", True)
        title, message = _FAILURE_TEXT[WriteFailure(failure)]
        self.alerts.fell_back(title, message)
        self.spawn(self._async_change_mode(HeatSourceMode.OBSERVE), "heizplan heat source observe")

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

    def set_params(self, values: Mapping[str, float | str]) -> None:
        """Change flow parameters (action): stored in the subentry, applied at once."""
        entry = self.coordinator.entry
        subentry = entry.subentries.get(self.subentry_id)
        if subentry is None:
            return
        kept = {k: v for k, v in subentry.data.items() if k not in logic.RETIRED_PARAMS}
        data = {**kept, **values}
        self.hass.config_entries.async_update_subentry(entry, subentry, data=data)
        self.apply(data)

    @callback
    def _store_originals(self) -> None:
        """Settings of the boiler as they were before the first change (no reload)."""
        entry = self.coordinator.entry
        if (subentry := entry.subentries.get(self.subentry_id)) is not None:
            data = {**subentry.data, ORIGINALS_KEY: dict(self.boiler_params.originals)}
            self.hass.config_entries.async_update_subentry(entry, subentry, data=data)

    @callback
    def _on_param_written(self, key: str, before: Any, value: Any) -> None:
        """An administrator changed a setting of the boiler."""
        self.coordinator.history.add(
            None, "boiler_param", parameter=key, before=before, value=value
        )
        self._notify()

    # ------------------------------------------------------------------
    # proposal
    # ------------------------------------------------------------------

    @callback
    def _on_values(self, at_once: bool, limit_changed: bool) -> None:
        if at_once and self._link_attempts < LINK_ATTEMPTS:
            self._link_attempts = LINK_ATTEMPTS if self._link_device() else self._link_attempts + 1
        if limit_changed:
            self._recompute()
        self.writer.update()  # tells of a new command itself
        self._check_alerts()
        if at_once:
            self._notify()
        else:
            self._notify_later()

    @callback
    def _check_alerts(self, _now: datetime | None = None) -> None:
        if self.mode is HeatSourceMode.OFF:
            return
        now = dt_util.utcnow()
        if self.writer.sending:
            self.alerts.check_control(now, self.writer.command, self.writer.offline)
        self.alerts.check(now)

    @callback
    def _on_tick(self, now: datetime) -> None:
        command = self.writer.command
        # while nothing is sent the boiler follows its knob, not Heizplan
        silent = command is None or (command.status is Status.SILENT and command.why != Why.FROST)
        self.days.tick(
            now,
            active=self.mode is HeatSourceMode.ACTIVE and not silent,
            proposal=self.proposal,
            command=command,
            params=self.params,
            outdoor=self._outdoor,
            knob=self.reader.values(now).knob,
        )

    @callback
    def _on_rooms_changed(self, kind: ChangeKind) -> None:
        if kind & ChangeKind.SETTINGS:
            self._follow_outdoor()
        self._recompute()

    def _recompute(self) -> None:
        now = dt_util.utcnow()
        outdoor = self._read_outdoor(now)
        if self.mode is HeatSourceMode.OFF:
            proposal = None
            self._rise_timer.cancel()
        else:
            coordinator = self.coordinator
            needing = set(coordinator.heat_watch.needing())
            demands = coordinator.heat_watch.demands()
            needs = [
                RoomNeed(room, demand.kelvin, room in needing, demand.online, demand.reference)
                for room, demand in demands.items()
            ]
            rise = coordinator.scheduler.next_rise
            upcoming = []
            for one in (rise, *rise.others) if rise is not None else ():
                room = demands.get(one.entity_id)
                current = room.current_temperature if room is not None else None
                # what the room will lack then; the size of the step says nothing about it
                lacks = one.delta if current is None else one.temperature - current
                upcoming.append(UpcomingRise(one.at, one.entity_id, lacks, one.temperature))
            flowset = self.reader.value("flowset_max")
            # only a rise that is carried out and that not every room has already
            coming = coordinator.data.active and any(one.kelvin > 0 for one in upcoming)
            self._note_rise(rise.at if rise and coming else None, now)
            # the proposal changes when the rise enters its lead time: recompute then
            lead_start = rise.at - timedelta(minutes=self.params.rise_lead) if rise else None
            if lead_start is not None and lead_start > now:
                self._rise_timer.at(lead_start)
            else:
                self._rise_timer.cancel()
            proposal = logic.proposal(
                needs,
                upcoming,
                now,
                active=coordinator.data.active,
                outdoor=outdoor,
                params=self.params,
                flowset_max=float(flowset) if flowset is not None else None,
            )
        appeared = (outdoor is None) != (self._told_outdoor is None)
        if proposal != self.proposal or appeared:
            self.proposal = proposal
            self._notify()
        elif outdoor != self._told_outdoor:
            self._notify_later()
        if proposal is not None:
            self.writer.update(proposal, self.params)

    def _link_device(self) -> bool:
        """Show the device of the adapter (e.g. ebusd's MQTT device) as "connected via".

        Best effort: the adapter names its device's entities; done once it is found.
        """
        hint = self.reader.device_hint()
        if hint is None:
            return True
        devices = dr.async_get(self.hass)
        entry_id = self.coordinator.entry.entry_id
        ours = next(
            iter(
                devices.async_get_devices(
                    identifiers={(DOMAIN, f"{entry_id}_{self.subentry_id}")},
                    config_entry_id=entry_id,
                )
            ),
            None,
        )
        found = {
            e.device_id
            for e in er.async_get(self.hass).entities.values()
            if e.device_id and e.platform == hint[0] and hint[1] in e.entity_id
        }
        if ours is None or len(found) != 1:
            return False
        (via,) = found
        if ours.via_device_id != via:
            devices.async_update_device(ours.id, via_device_id=via)
        return True

    def _notify_later(self) -> None:
        """For new readings: at most every ``NOTIFY_DELAY``."""
        if not self._notify_timer.armed:
            self._notify_timer.after(NOTIFY_DELAY)

    def _notify(self) -> None:
        self._notify_timer.cancel()
        self._told_outdoor = self._outdoor
        self.coordinator.notify(ChangeKind.HEAT_SOURCE)

    def snapshot(self) -> HeatSourceSnapshot:
        """Everything the card and diagnostics show."""
        reader = self.reader
        now = dt_util.utcnow()
        values = reader.values(now)
        stats = reader.stats(now)
        device = reader.device()
        spread = logic.mean_spread((s.flow, s.return_, s.flame) for s in reader.history)
        return HeatSourceSnapshot(
            mode=self.mode,
            connected=reader.connected(now),
            values=values,
            device=MappingProxyType(device),
            knob=values.knob,
            proposal=self.proposal,
            foreign=reader.foreign(now),
            stats=stats,
            recommendations=logic.recommendations(
                stats, spread, device.get("pump_mode"), device.get("postrun")
            ),
            spread=spread,
            params=self.params,
            command=self.writer.command,
            sending=self.writer.sending,
            offline=tuple(self.writer.offline),
            outdoor=self._outdoor,
            gas=MappingProxyType(self.gas.as_dict()),
            boiler_params=tuple(self.boiler_params.as_list()),
            until=self.writer.until,
            days=MappingProxyType(dict(self.days.as_dict(self.params))),
        )


_FAILURE_TEXT: Final = {
    WriteFailure.NO_ECHO: (
        "🔥 Therme: Heizplan steuert nicht mehr",
        "ebusd hat die Vorgaben nicht an die Therme gesendet (fehlt --accesslevel=*?). "
        "Heizplan beobachtet nur noch; die Therme folgt in einigen Minuten ihrem Drehknopf.",
    ),
    WriteFailure.FOREIGN: (
        "🔥 Therme: anderer Regler erkannt",
        "Ein anderer Regler (z. B. der VRT 350) sendet Vorgaben an die Therme. "
        "Heizplan steuert nicht mehr und beobachtet nur noch.",
    ),
}

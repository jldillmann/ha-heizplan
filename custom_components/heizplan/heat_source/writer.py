"""Running the boiler control: decides with :func:`.command.command` and sends in *active*.

:class:`BoilerWriter` belongs to :class:`.control.HeatSourceControl` and uses its timers
and tasks. It decides on every change and every 30 s. In mode *active* it sends through
the reader's adapter, recognises its own echoes among the ``SetMode`` messages on the bus
and tells the control when writing does not work (no echo) or another controller sends
(``on_failure``); the control then falls back to *observe*. In *observe* it runs dry: the
same decisions as if they were sent, but nothing leaves Heizplan, so the rules can be
watched before the room controller is disconnected. Times are monotonic
(``loop.time()``), never wall time. Only a pause or block after heating is also saved, with
wall times, so that it goes on after a restart (``.storage/heizplan.boiler_block``).
"""

from __future__ import annotations

from collections import deque
from collections.abc import Callable, Mapping
from dataclasses import asdict, replace
from datetime import datetime, timedelta
from enum import StrEnum
from typing import TYPE_CHECKING, Any, Final

from homeassistant.util import dt as dt_util

from ..const import BLOCK_STORAGE_KEY
from .command import (
    ECHO_REPEATS,
    FAULT_STATES,
    LATE_ECHO,
    Block,
    Command,
    Echo,
    Heard,
    Inputs,
    WriterState,
    blocking,
    command,
    ends_at,
    payload,
    resume,
    sent,
)
from .logic import flow_limit
from .state_file import StateFile

if TYPE_CHECKING:
    from ..coordinator import HeizplanCoordinator
    from ..runtime import ComponentBase
    from .logic import FlowParams, Proposal
    from .reader import BoilerReader

TICK: Final = timedelta(seconds=30)  # decide at least this often (repeat, echo, rooms)
ROOM_OFFLINE_MAX: Final = 600.0  # s a room may be unreachable before we stop sending
LOG_KEPT: Final = 200  # decisions, sends and SetMode messages kept for the diagnostics


class WriteFailure(StrEnum):
    """Why the control has to stop writing."""

    NO_ECHO = "no_echo"  # ebusd does not send what we hand over
    FOREIGN = "foreign"  # another controller sends SetMode


class BoilerWriter:
    """Control of the boiler, sending or dry (see module docstring)."""

    def __init__(
        self,
        owner: ComponentBase,
        coordinator: HeizplanCoordinator,
        reader: BoilerReader,
        on_failure: Callable[[str], None],
        on_change: Callable[[], None],
    ) -> None:
        self._owner = owner
        self._coordinator = coordinator
        self._reader = reader
        self._on_failure = on_failure
        self._on_change = on_change  # another command (not: sent again)
        self._timer = owner.timer(lambda _now: self.update())
        self.running = False
        self.sending = False  # False while running: dry run
        self.state = WriterState()
        self.echo = Echo()
        self.command: Command | None = None
        self._proposal: Proposal | None = None
        self._params: FlowParams | None = None
        self._offline_since: dict[str, float] = {}
        self._rose_at: float | None = None  # last planned rise
        self._heard_at: float | None = None  # last value from the heat source
        self._trust_until: float | None = None  # see start
        self._log: deque[dict[str, Any]] = deque(maxlen=LOG_KEPT)
        self._file = StateFile(owner, BLOCK_STORAGE_KEY, self._read_block, self._dump_block)
        self._block: Block | None = None  # as saved
        self._resume: Block | None = None  # saved before the restart, not taken up yet
        self._rose_since: float | None = None  # see _find_rise
        reader.own_setmode = self._own_setmode
        reader.on_message = self.heard

    async def async_load(self) -> None:
        """Load the pause or block that went on before a restart."""
        self._block = self._resume = await self._file.async_load()

    def _read_block(self, raw: Mapping[str, Any]) -> Block | None:
        """Stored wall times to our clock."""
        if not raw:
            return None
        offset = self._now() - dt_util.utcnow().timestamp()
        run, ended = raw["run"], raw["ended"]
        return Block(
            since=float(raw["since"]) + offset,
            paused=bool(raw["paused"]),
            run=None if run is None else float(run),
            ended=None if ended is None else float(ended) + offset,
        )

    def _dump_block(self) -> dict[str, Any]:
        if (block := self._block) is None:
            return {}
        offset = dt_util.utcnow().timestamp() - self._now()
        return {
            "since": block.since + offset,
            "paused": block.paused,
            "run": block.run,
            "ended": None if block.ended is None else block.ended + offset,
        }

    def _keep_block(self) -> None:
        """Save a pause or block when it begins and when it is over (a few times a day)."""
        if self._resume is not None:
            return
        block = blocking(self.state) if self.sending else None
        if block != self._block:
            self._block = block
            self._owner.spawn(self._file.async_save(), "heizplan save")

    def _take_up(self, inputs: Inputs, params: FlowParams, now: float) -> None:
        """Go on with the pause or block from before the restart, once the boiler is read.
        If the burner burns, the boiler has followed its knob meanwhile: decide afresh."""
        if (block := self._resume) is None or inputs.hold is not None:
            return
        self._resume = None
        if not inputs.flame or inputs.hot_water:
            self.state = resume(block, params, now)
        taken = self.state.phase is not None
        self._note("resume", taken=taken, ago=round(now - block.since))
        self._rose_since = block.since if taken else None

    def _find_rise(self, now: float) -> None:
        """A planned rise that came during the restart shortens the block like any other.
        Asked again while a room is offline: its preset temperatures are not known yet."""
        if (since := self._rose_since) is None:
            return
        utcnow = dt_util.utcnow()
        rose = self._coordinator.scheduler.rose_since(utcnow - timedelta(seconds=now - since))
        if rose is not None:
            self.rose(utcnow - rose)
        if rose is not None or not self._offline_since:
            self._rose_since = None

    def rose(self, ago: timedelta) -> None:
        """A planned rise of a target temperature came ``ago``."""
        self._rose_at = self._now() - ago.total_seconds()

    def _now(self) -> float:
        return self._owner.hass.loop.time()

    @property
    def offline(self) -> list[str]:
        """Rooms that are not reachable now."""
        return list(self._offline_since)

    @property
    def until(self) -> datetime | None:
        """When the present status is over at the latest (to the minute)."""
        if self.command is None or self._params is None:
            return None
        if self._reader.value("state_number") in FAULT_STATES:
            return None  # the fault lasts, and the time after it has not begun
        at = ends_at(self.command, self.state, self._params)
        if at is None:
            return None
        over = dt_util.utcnow() + timedelta(seconds=at - self._now() + 30)
        return over.replace(second=0, microsecond=0)

    def start(self, proposal: Proposal | None, params: FlowParams, *, sending: bool) -> None:
        """Begin deciding, afresh but for a pause or block from before a restart;
        ``sending`` False: only as a dry run."""
        if not sending:
            self._resume = self._rose_since = None
        if self._trust_until is None:
            # set up in *active* (a reload, a restart): what was sent just before is not
            # known, so its late or repeated echoes must not pass for another controller
            self._trust_until = self._now() + LATE_ECHO + ECHO_REPEATS if sending else 0.0
        self.running, self.sending = True, sending
        self.state, self.echo, self._offline_since = WriterState(), self.echo.restarted(), {}
        self.command = None
        self.update(proposal, params)

    def stop(self) -> None:
        """Stop at once (the boiler returns to its knob after 9-16 minutes). Echoes of our
        last sends still on their way stay ours (see :meth:`_own_setmode`)."""
        self.running = self.sending = False
        self.command = None
        self._timer.cancel()

    def heard(self) -> None:
        """A value arrived from the heat source: the way to it works."""
        self._heard_at = self._now()
        if self.command is not None and self.command.adjusted == "soft":
            self.update()  # follow the water without waiting for the next tick

    def update(self, proposal: Proposal | None = None, params: FlowParams | None = None) -> None:
        """Decide (and send if due); with the latest proposal and parameters if given."""
        if proposal is not None:
            self._proposal = proposal
        if params is not None:
            self._params = params
        if not self.running or self._proposal is None or self._params is None:
            return
        now = self._now()
        if self.sending:
            self.echo = self.echo.expire(now, self._heard_at)
            if self.echo.broken:
                self._fail(WriteFailure.NO_ECHO)
                return
        before = self.command
        self._take_up(self._inputs(now, self._params), self._params, now)
        self._find_rise(now)
        inputs = self._inputs(now, self._params)  # with a rise found just now
        cmd, self.state = command(self._proposal, inputs, self._params, self.state, now)
        self._keep_block()
        self.command = cmd
        changed = before is None or replace(before, send=cmd.send) != cmd
        # a soft start changes the flow every few seconds: only its beginning is noted
        softly = before is not None and before.adjusted == cmd.adjusted == "soft"
        if changed and not softly:
            self._note("decide", status=cmd.status, why=cmd.why, flow=cmd.flow)
        if cmd.send:
            # optimistic, so a decision during the publish does not send twice
            self.state = sent(self.state, cmd, now)
            if self.sending:
                self._send(cmd, now, quiet=softly)
        self._timer.after(TICK)
        if changed:
            self._on_change()

    def _send(self, cmd: Command, now: float, *, quiet: bool) -> None:
        flow, blocked = payload(cmd)
        self.echo = self.echo.sending(flow, blocked, now)
        if not quiet:
            self._note("send", flow=flow, blocked=blocked)
        self._owner.spawn(self._async_send(flow, blocked, now), "heizplan setmode")

    async def _async_send(self, flow: float, blocked: bool, at: float) -> None:
        if not self.sending:  # stopped meanwhile: send nothing more
            return
        if not await self._reader.async_write(flow, blocked):
            # not handed over: no echo to expect, send again at the next decision (unless
            # a newer send went out meanwhile)
            if self.state.sent_at == at:
                self.state = replace(self.state, sent=None, sent_at=None)
            self.echo = self.echo.unsent(at)
            self._note("send_failed")

    def _inputs(self, now: float, params: FlowParams) -> Inputs:
        reader = self._reader
        values = reader.values()
        flowset = reader.value("flowset_max")
        return Inputs(
            hold=self._hold(now, values.flow, values.flame, values.state_number),
            flame=values.flame,
            hot_water=reader.value("burner") == "hwc",
            state_number=values.state_number,
            flow=values.flow,
            flow_now=reader.value("flow_now"),
            burning_for=reader.burning_for(),
            flow_cap=flow_limit(params, float(flowset) if flowset is not None else None),
            uncertain=bool(self._offline_since),
            rose_at=self._rose_at,
        )

    def _hold(
        self, now: float, flow: float | None, flame: bool | None, state_number: int | None
    ) -> str | None:
        """A reason to send nothing at all (the boiler then follows its knob)."""
        demands = self._coordinator.heat_watch.demands()
        # rooms that are gone or reachable again are no reason any more
        self._offline_since = {
            room: self._offline_since.get(room, now)
            for room, demand in demands.items()
            if not demand.online
        }
        if not self._owner.hass.is_running:
            return "starting"  # thermostats may still be missing
        if not self._reader.connected():
            return "disconnected"
        if flow is None or flame is None or state_number is None:
            return "stale"
        if not demands:
            return "no_rooms"
        if any(now - since > ROOM_OFFLINE_MAX for since in self._offline_since.values()):
            return "room_offline"
        return None

    def _own_setmode(self, flow: float | None, blocked: bool) -> bool:
        """A SetMode on the bus: our echo, or another controller (then, while sending,
        stop). After a stop late echoes are still recognised and kept from the reader."""
        whose, self.echo = self.echo.seen(flow, blocked, self._now())
        if self.sending:
            soft = self.command is not None and self.command.adjusted == "soft"
            if whose is not Heard.OURS or not soft:  # one every 10 s during a soft start
                self._note("setmode", whose=whose, flow=flow, blocked=blocked)
            if whose is Heard.FOREIGN and self._now() >= (self._trust_until or 0):
                self._fail(WriteFailure.FOREIGN)
        return whose is Heard.OURS

    def _fail(self, failure: str) -> None:
        self._note("failure", failure=failure)
        self.stop()
        self._on_failure(failure)

    def _note(self, event: str, **details: Any) -> None:
        self._log.append({"at": dt_util.utcnow().isoformat(), "event": event, **details})

    def diagnostics(self) -> dict[str, Any]:
        """What helps to understand the control: state (times as seconds ago), echoes and
        the latest events."""
        now = self._now()

        def ago(value: float | None) -> float | None:
            return None if value is None else round(now - value, 1)

        state = asdict(self.state)
        times = ("ended_at", "silent_since", "sent_at", "fault_until")
        for key in state:
            if key in times or key.endswith("_since"):
                state[key] = ago(state[key])
        return {
            "running": self.running,
            "sending": self.sending,
            "state": state,
            "offline_rooms": {room: ago(at) for room, at in self._offline_since.items()},
            "last_value": ago(self._heard_at),
            "echo": {
                "misses": self.echo.misses,
                "strays": [ago(at) for at in self.echo.strays],
                "sends": [
                    {**asdict(s), "at": ago(s.at), "echo_at": ago(s.echo_at)}
                    for s in self.echo.sends
                ],
            },
            "log": list(self._log),
        }

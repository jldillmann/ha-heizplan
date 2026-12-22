"""Writing to the boiler in mode *active*: runs :func:`.command.command` and sends.

:class:`BoilerWriter` belongs to :class:`.control.HeatSourceControl` and uses its timers
and tasks. While active it decides on every change and every 30 s, sends through the
reader's adapter, recognises its own echo among the ``SetMode`` messages on the bus and
tells the control when writing does not work (no echo) or another controller sends
(``on_failure``); the control then falls back to *observe*. Times are monotonic
(``loop.time()``), never wall time.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import replace
from datetime import timedelta
from enum import StrEnum
from typing import TYPE_CHECKING, Final

from .command import Command, Echo, Inputs, WriterState, command, payload, sent
from .logic import flow_limit

if TYPE_CHECKING:
    from ..coordinator import HeizplanCoordinator
    from ..runtime import ComponentBase
    from .logic import FlowParams, Proposal
    from .reader import BoilerReader

TICK: Final = timedelta(seconds=30)  # decide at least this often (repeat, echo, rooms)
ROOM_OFFLINE_MAX: Final = 600.0  # s a room may be unreachable before we stop sending


class WriteFailure(StrEnum):
    """Why the control has to stop writing."""

    NO_ECHO = "no_echo"  # ebusd does not send what we hand over
    FOREIGN = "foreign"  # another controller sends SetMode


class BoilerWriter:
    """Active control of the boiler (see module docstring)."""

    def __init__(
        self,
        owner: ComponentBase,
        coordinator: HeizplanCoordinator,
        reader: BoilerReader,
        on_failure: Callable[[str], None],
    ) -> None:
        self._owner = owner
        self._coordinator = coordinator
        self._reader = reader
        self._on_failure = on_failure
        self._timer = owner.timer(lambda _now: self.update())
        self.active = False
        self.state = WriterState()
        self.echo = Echo()
        self.command: Command | None = None
        self._proposal: Proposal | None = None
        self._params: FlowParams | None = None
        self._offline_since: dict[str, float] = {}
        reader.own_setmode = self._own_setmode

    def _now(self) -> float:
        return self._owner.hass.loop.time()

    def start(self, proposal: Proposal | None, params: FlowParams) -> None:
        """Begin sending (mode *active*); decisions start afresh."""
        self.active = True
        # a late echo of a send before the last stop is still ours
        self.state, self.echo, self._offline_since = WriterState(), Echo(last=self.echo.last), {}
        self.update(proposal, params)

    def stop(self) -> None:
        """Stop sending at once (the boiler returns to its knob after 9-16 minutes). Echoes
        of our last sends still on their way stay ours (see :meth:`_own_setmode`)."""
        self.active = False
        self.command = None
        self._timer.cancel()

    def update(self, proposal: Proposal | None = None, params: FlowParams | None = None) -> None:
        """Decide (and send if due); with the latest proposal and parameters if given."""
        if proposal is not None:
            self._proposal = proposal
        if params is not None:
            self._params = params
        if not self.active or self._proposal is None or self._params is None:
            return
        now = self._now()
        self.echo = self.echo.expire(now)
        if self.echo.broken:
            self._fail(WriteFailure.NO_ECHO)
            return
        cmd, self.state = command(self._proposal, self._inputs(now), self._params, self.state, now)
        self.command = cmd
        if cmd.send:
            flow, blocked = payload(cmd)
            # optimistic, so a decision during the publish does not send twice
            self.state = sent(self.state, cmd, now)
            self.echo = self.echo.sending(flow, blocked, now)
            self._owner.spawn(self._async_send(flow, blocked, now), "heizplan setmode")
        self._timer.after(TICK)

    async def _async_send(self, flow: float, blocked: bool, at: float) -> None:
        if not self.active:  # stopped meanwhile: send nothing more
            return
        if not await self._reader.async_write(flow, blocked):
            # not handed over: no echo to expect, send again at the next decision (unless
            # a newer send went out meanwhile)
            if self.state.sent_at == at:
                self.state = replace(self.state, sent=None, sent_at=None)
            self.echo = self.echo.unsent(at)

    def _inputs(self, now: float) -> Inputs:
        reader, params = self._reader, self._params
        values = reader.values()
        flowset = reader.value("flowset_max")
        cap = (
            flow_limit(params, float(flowset) if flowset is not None else None) if params else None
        )
        return Inputs(
            hold=self._hold(now, values.flow, values.flame, values.state_number),
            flame=values.flame,
            state_number=values.state_number,
            flow=values.flow,
            burning_for=reader.burning_for(),
            flow_cap=cap,
        )

    def _hold(
        self, now: float, flow: float | None, flame: bool | None, state_number: int | None
    ) -> str | None:
        """A reason to send nothing at all (the boiler then follows its knob)."""
        if not self._reader.connected():
            return "disconnected"
        if flow is None or flame is None or state_number is None:
            return "stale"
        demands = self._coordinator.heat_watch.demands()
        if not demands:
            return "no_rooms"
        for room, demand in demands.items():
            if demand.online:
                self._offline_since.pop(room, None)
            else:
                self._offline_since.setdefault(room, now)
        if any(now - since > ROOM_OFFLINE_MAX for since in self._offline_since.values()):
            return "room_offline"
        return None

    def _own_setmode(self, flow: float | None, blocked: bool) -> bool:
        """A SetMode on the bus: our echo, or another controller (then, while active,
        stop). After a stop late echoes are still recognised and kept from the reader."""
        ours, self.echo = self.echo.seen(flow, blocked, self._now())
        if not ours and self.active:
            self._fail(WriteFailure.FOREIGN)
        return ours

    def _fail(self, failure: str) -> None:
        self.stop()
        self._on_failure(failure)

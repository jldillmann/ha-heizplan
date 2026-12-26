"""Feeds :mod:`.days` with what the reader sees. Belongs to :class:`.control.HeatSourceControl`."""

from __future__ import annotations

from collections import deque
from collections.abc import Mapping
from datetime import datetime, timedelta
from typing import TYPE_CHECKING, Any, Final

from homeassistant.util import dt as dt_util

from ..const import DAYS_STORAGE_KEY
from .command import Command, Status, Why
from .days import LOW_POWER, DayStats, Decided
from .logic import Reason
from .state_file import StateFile

if TYPE_CHECKING:
    from ..runtime import ComponentBase
    from .gas_meter import GasMeter
    from .logic import BurnerRun, FlowParams, Proposal
    from .reader import BoilerReader

# a room heated towards the same target for that long, and not warmer than an hour ago,
# lacks what the flow does not bring
STEADY_AFTER: Final = timedelta(hours=2)
STEADY_WITHIN: Final = timedelta(hours=1)
STEADY_CHANGE: Final = 0.2  # K
# the flow sent is not the one the curve asks for
OTHER_FLOW: Final = frozenset({"soft", "lockout"})
TICK_GAP: Final = timedelta(minutes=5)  # not read for longer: nobody knows what happened
SAVE_DELAY: Final = 1800.0  # s; little is lost by a crash


class DayLog:
    """Counts per day (see module docstring)."""

    def __init__(self, owner: ComponentBase, reader: BoilerReader, gas: GasMeter) -> None:
        self._gas = gas
        self._file = StateFile(owner, DAYS_STORAGE_KEY, DayStats.from_dict, self._dump, SAVE_DELAY)
        self.stats = DayStats()
        self._owner = owner
        # the deciding room, its target and what it lacked, since that is so
        self._room: tuple[str, float | None] | None = None
        self._lacked: deque[tuple[datetime, float]] = deque()
        self._ticked: datetime | None = None
        reader.on_run = self._on_run
        reader.on_modulation = self._on_modulation

    async def async_load(self) -> None:
        self.stats = await self._file.async_load() or self.stats

    def _dump(self) -> dict[str, Any]:
        return self.stats.to_dict()

    def stop(self) -> None:
        self._file.stop()

    def _on_run(self, run: BurnerRun) -> None:
        """A run began (no end yet) or ended."""
        day = self.stats.day(dt_util.as_local(run.start).date())
        if run.end is None:
            day.starts += 1
        else:
            day.runs += 1
            day.burn += (run.end - run.start).total_seconds()
        self._file.changed()

    def _on_modulation(self, value: float, at: datetime) -> None:
        day = self.stats.day(dt_util.as_local(at).date())
        day.modulated += 1
        day.low += value <= LOW_POWER

    def tick(
        self,
        now: datetime,
        *,
        active: bool,
        proposal: Proposal | None,
        command: Command | None,
        params: FlowParams,
        outdoor: float | None,
        knob: float | None = None,
    ) -> None:
        """Every two minutes while the boiler is read."""
        # a room is only heated by the curve while Heizplan controls and the knob does not
        # limit the flow, and while that is seen
        if (
            not active
            or knob is not None
            or (self._ticked is not None and now - self._ticked > TICK_GAP)
        ):
            self._room = None
        self._ticked = now
        decided = self._decided(now, proposal, params) if active and knob is None else None
        if (
            command is None
            or (command.status, command.why) != _HEATING
            or command.adjusted in OTHER_FLOW
        ):
            decided = None  # the rooms got another flow than the curve says, or none
        self.stats.tick(
            dt_util.as_local(now).date(),
            active=active,
            demand=proposal is not None and proposal.request,
            outdoor=outdoor,
            decided=decided,
        )
        self._file.changed()

    def _decided(
        self, now: datetime, proposal: Proposal | None, params: FlowParams
    ) -> Decided | None:
        """The curve (not a limit) decides the flow for a room that needs heat now."""
        if proposal is None or proposal.reason is not Reason.DEMAND:
            self._room = None
            return None
        room = (proposal.rooms[0], proposal.needs[0][0])
        if room != self._room:
            self._room = room
            self._lacked.clear()
        self._lacked.append((now, proposal.kelvin))
        while now - self._lacked[0][0] > STEADY_AFTER and len(self._lacked) > 1:
            # the oldest entry is the last one that is old enough
            if now - self._lacked[1][0] < STEADY_AFTER:
                break
            self._lacked.popleft()
        parts = proposal.parts
        if parts is None or parts.outdoor is None:
            return None
        if not parts.low < parts.base + parts.bonus < parts.high:
            return None
        curve = _curve(params)
        if now - self._lacked[0][0] < STEADY_AFTER:
            return Decided(curve)
        recent = [lack for at, lack in self._lacked if now - at <= STEADY_WITHIN]
        if max(recent) - min(recent) > STEADY_CHANGE:
            return Decided(curve)  # still getting warmer (or colder: a window?)
        rise = (parts.base - parts.room) / params.curve_slope
        return Decided(curve, proposal.kelvin, rise)

    def limiter(self, count: int) -> bool:
        """The boiler's count of temperature limiter cut-offs; True when there was one."""
        before, self.stats.limiter = self.stats.limiter, count
        if count != before:
            self._file.changed()
        return before is not None and count > before

    def save(self) -> None:
        """Save at once: a warning must not be repeated or lost by a restart."""
        self._owner.spawn(self._file.async_save(), "heizplan save")

    def as_dict(self, params: FlowParams) -> Mapping[str, Any]:
        """For the card and the diagnostics."""
        today = dt_util.now().date()
        advice = self.stats.advice(today, _curve(params), params.curve_slope, params.gain)
        return {
            **self.stats.summary(today, self._gas.state.of_day),
            "slope_advice": advice.as_dict() if advice else None,
        }


_HEATING: Final = (Status.HEATING, Why.DEMAND)


def _curve(params: FlowParams) -> str:
    """What decides the flow for a room besides the temperatures."""
    values = (
        params.curve_slope,
        params.curve_exponent,
        params.gain,
        params.curve_room,
        params.curve_reference,
    )
    return "/".join(str(value) for value in values)

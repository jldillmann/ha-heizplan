"""Feeds :mod:`.days` with what the reader sees. Belongs to :class:`.control.HeatSourceControl`."""

from __future__ import annotations

from collections.abc import Mapping
from datetime import datetime, timedelta
from typing import TYPE_CHECKING, Any, Final

from homeassistant.util import dt as dt_util

from ..const import DAYS_STORAGE_KEY
from .command import Command, Status, Why
from .days import LOW_POWER, DayStats, Steady
from .state_file import StateFile

if TYPE_CHECKING:
    from ..runtime import ComponentBase
    from .gas_meter import GasMeter
    from .logic import BurnerRun, FlowParams, Proposal
    from .reader import BoilerReader

# a room heated towards the same target for that long lacks what the flow does not bring
STEADY_AFTER: Final = timedelta(hours=2)


class DayLog:
    """Counts per day (see module docstring)."""

    def __init__(self, owner: ComponentBase, reader: BoilerReader, gas: GasMeter) -> None:
        self._gas = gas
        self._file = StateFile(owner, DAYS_STORAGE_KEY, DayStats.from_dict, self._dump)
        self.stats = DayStats()
        self._targets: dict[str, tuple[float | None, datetime]] = {}  # since when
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
    ) -> None:
        """Every two minutes while the boiler is read."""
        steady = self._steady(now, proposal, params)
        if not active or command is None or (command.status, command.why) != _HEATING:
            steady = None  # the rooms got another flow than the curve says, or none
        self.stats.tick(
            dt_util.as_local(now).date(),
            active=active,
            demand=proposal is not None and proposal.request,
            outdoor=outdoor,
            steady=steady,
        )
        self._file.changed()

    def _steady(
        self, now: datetime, proposal: Proposal | None, params: FlowParams
    ) -> Steady | None:
        """The deciding room is heated towards the same target for a while, and the curve
        (not a limit) decides the flow."""
        rooms = () if proposal is None else tuple(zip(proposal.rooms, proposal.needs, strict=False))
        self._targets = {
            room: known
            if (known := self._targets.get(room)) is not None and known[0] == target
            else (target, now)
            for room, (target, _lack) in rooms
        }
        parts = proposal.parts if proposal is not None else None
        if proposal is None or parts is None or parts.outdoor is None:
            return None
        if now - self._targets[proposal.rooms[0]][1] < STEADY_AFTER:
            return None
        if not parts.low < parts.base + parts.bonus < parts.high:
            return None
        rise = (parts.base - parts.room) / params.curve_slope
        return Steady(proposal.kelvin, rise, params.curve_slope)

    def limiter(self, count: int) -> bool:
        """The boiler's count of temperature limiter cut-offs; True when there was one."""
        before, self.stats.limiter = self.stats.limiter, count
        if count != before:
            self._file.changed()
        return before is not None and count > before

    def as_dict(self, params: FlowParams) -> Mapping[str, Any]:
        """For the card and the diagnostics."""
        today = dt_util.now().date()
        advice = self.stats.advice(today, params.curve_slope, params.gain)
        return {
            **self.stats.summary(today, lambda day: self._gas.state.volume(day, day)),
            "slope_advice": advice.as_dict() if advice else None,
        }


_HEATING: Final = (Status.HEATING, Why.DEMAND)

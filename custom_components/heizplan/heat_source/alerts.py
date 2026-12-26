"""Warnings about the boiler: a fault, low water pressure, an overheating cut-off.

Each is noted in the logbook and sent through the notifier (``Settings.boiler_notice``)
once per occurrence. What was reported and what still has to be sent is stored with the
days (:class:`.days.DayStats`), so a restart neither repeats nor loses a warning. When
a fault or the low pressure is over, the notice is removed and the notify entities, which
cannot remove a message, are told.
"""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import TYPE_CHECKING, Final

from ..notifier import Notice
from .command import FAULT_STATES

if TYPE_CHECKING:
    from ..coordinator import HeizplanCoordinator
    from ..runtime import ComponentBase
    from .day_log import DayLog
    from .reader import BoilerReader

PRESSURE_LOW: Final = 0.8  # bar, like the hint of the card
# the pressure rises with the water temperature: over only when it stays fine
PRESSURE_FINE: Final = 1.0
PRESSURE_FOR: Final = timedelta(minutes=10)
PRESSURE_FINE_FOR: Final = timedelta(hours=6)
# too little water or a sensor test: the boiler passes through these states now and then
STATE_FOR: Final = timedelta(minutes=10)
RETRY: Final = timedelta(minutes=10)
FAULT: Final = "fault"
PRESSURE: Final = "pressure"
OVERHEAT: Final = "overheat"
CLEARED: Final = {FAULT: "Störung behoben", PRESSURE: "Wasserdruck wieder in Ordnung"}


class BoilerAlerts:
    """Watches the values read (see module docstring)."""

    def __init__(
        self,
        owner: ComponentBase,
        coordinator: HeizplanCoordinator,
        reader: BoilerReader,
        days: DayLog,
    ) -> None:
        self._owner = owner
        self._coordinator = coordinator
        self._reader = reader
        self._days = days
        self._since: dict[str, tuple[str, datetime]] = {}  # kind -> what holds since when
        self._fine: dict[str, datetime] = {}  # reported, but fine since
        self._again: dict[str, datetime] = {}  # when to try a notice again
        self._sending: set[str] = set()

    def check(self, now: datetime) -> None:
        """Look at the values; unknown ones change nothing."""
        self._check_fault(now)
        pressure = self._reader.value("pressure", now)
        if pressure is not None:
            if pressure < PRESSURE_LOW:
                bar = f"{pressure:.1f} bar".replace(".", ",")
                self._holds(
                    PRESSURE,
                    "low",
                    now,
                    PRESSURE_FOR,
                    title=f"Wasserdruck nur noch {bar}",
                    more="Fülle Heizungswasser nach, üblich sind 1 bis 2 bar.",
                )
            else:
                self._holds_no_more(PRESSURE)
                if pressure >= PRESSURE_FINE:
                    self._over(PRESSURE, now, PRESSURE_FINE_FOR)
                else:
                    self._fine.pop(PRESSURE, None)
        count = self._reader.value("limiter")
        if count is not None and self._days.limiter(int(count)):
            self._tell(
                OVERHEAT,
                f"Temperaturbegrenzer hat abgeschaltet (insgesamt {int(count)}-mal)",
                "Sind genug Heizkörper offen und stimmt der Wasserdruck? "
                "Kommt das öfter vor, frage den Heizungsbauer.",
            )
        self._send(now)

    def _check_fault(self, now: datetime) -> None:
        code, state = self._reader.value("error", now), self._reader.value("state_number", now)
        stuck = state is not None and int(state) in FAULT_STATES
        if code:
            what = f"F.{int(code):02}"
            more = "Was der Fehler bedeutet, steht in der Anleitung der Therme."
            self._holds(FAULT, what, now, timedelta(0), title=f"Fehler {what}", more=more)
            return
        if stuck:
            what = f"S.{int(state)}"
            more = "Das dauert schon länger als üblich, sieh nach der Therme."
            self._holds(FAULT, what, now, STATE_FOR, title=f"Status {what}", more=more)
            return
        if state is not None:
            self._holds_no_more(FAULT)
        # over only when the value that reported it says so
        reported = self._days.stats.reported.get(FAULT) or ""
        if (code if reported.startswith("F") else state) is not None:
            self._over(FAULT, now, timedelta(0))

    def _holds(
        self, kind: str, what: str, now: datetime, long: timedelta, *, title: str, more: str
    ) -> None:
        self._fine.pop(kind, None)
        if self._days.stats.reported.get(kind) == what:
            return
        before = self._since.get(kind)
        if before is None or before[0] != what:
            before = self._since[kind] = (what, now)
        if now - before[1] >= long:
            self._days.stats.reported[kind] = what
            self._tell(kind, title, more)

    def _holds_no_more(self, kind: str) -> None:
        self._since.pop(kind, None)

    def _over(self, kind: str, now: datetime, long: timedelta) -> None:
        if self._days.stats.reported.get(kind) is None:
            return
        if now - self._fine.setdefault(kind, now) < long:
            return
        del self._fine[kind]
        self._since.pop(kind, None)
        stats = self._days.stats
        del stats.reported[kind]
        self._coordinator.history.add(None, "boiler_alert", text=CLEARED[kind])
        # never delivered: nothing to take back (one on its way: see _async_send)
        if stats.unsent.pop(kind, None) is None and self._wanted:
            self._owner.spawn(self._async_over(kind), "heizplan boiler notice", background=True)
        self._days.save()

    @property
    def _wanted(self) -> bool:
        return self._coordinator.data.settings.boiler_notice

    async def _async_over(self, kind: str) -> None:
        notifier = self._coordinator.notifications.notifier
        await notifier.async_clear(None, "boiler", _tag(kind))
        title = f"✅ Therme: {CLEARED[kind]}"
        await notifier.async_send(
            Notice(
                None, "boiler_cleared", title, "Alles wieder normal.", _tag(kind), to_action=False
            )
        )

    def _tell(self, kind: str, title: str, more: str) -> None:
        self._coordinator.history.add(None, "boiler_alert", text=title)
        if self._wanted:
            self._days.stats.unsent[kind] = (title, more)
            self._again.pop(kind, None)
        self._days.save()

    def _send(self, now: datetime) -> None:
        unsent = self._days.stats.unsent
        if unsent and not self._wanted:
            unsent.clear()  # switched off meanwhile
        if not self._owner.hass.is_running:
            return  # the notify targets may still be missing
        for kind, texts in list(unsent.items()):  # one may be delivered at once
            if kind in self._sending or now < self._again.get(kind, now):
                continue
            again = kind in self._again
            self._again[kind] = now + RETRY
            self._sending.add(kind)
            self._owner.spawn(
                self._async_send(kind, texts, again), "heizplan boiler notice", background=True
            )

    async def _async_send(self, kind: str, texts: tuple[str, str], again: bool) -> None:
        title, more = texts
        notice = Notice(None, "boiler", f"{_EMOJI[kind]} Therme: {title}", more, _tag(kind))
        notifier = self._coordinator.notifications.notifier
        try:
            delivered = await notifier.async_send(notice, again=again)
        finally:
            self._sending.discard(kind)
        if not delivered:
            return
        stats = self._days.stats
        if stats.unsent.get(kind) == texts:
            del stats.unsent[kind]
            self._again.pop(kind, None)
            self._days.save()
        elif kind in CLEARED and kind not in stats.reported:
            await self._async_over(kind)  # it was over before the notice arrived


_EMOJI: Final = {FAULT: "⚠", PRESSURE: "💧", OVERHEAT: "🌡"}


def _tag(kind: str) -> str:
    return f"heizplan_therme_{kind}"

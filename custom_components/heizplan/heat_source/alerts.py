"""Warnings about the boiler: a fault, low water pressure, an overheating cut-off.

Sent once per occurrence through the notifier (``Settings.boiler_notice``) and noted in
the logbook in any case; when a fault or the low pressure is over, the notice is removed
and the notify entities, which cannot remove a message, are told.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import TYPE_CHECKING, Any, Final

from ..notifier import Notice
from .command import FAULT_STATES

if TYPE_CHECKING:
    from collections.abc import Callable

    from ..coordinator import HeizplanCoordinator
    from ..runtime import ComponentBase
    from .reader import BoilerReader

PRESSURE_LOW: Final = 0.8  # bar, like the hint of the card
PRESSURE_FINE: Final = 0.9
PRESSURE_FOR: Final = timedelta(minutes=10)
# too little water or a sensor test: the boiler passes through these states now and then
STATE_FOR: Final = timedelta(minutes=10)
FAULT: Final = "fault"
PRESSURE: Final = "pressure"
OVERHEAT: Final = "overheat"
CLEARED: Final = {FAULT: "Störung behoben", PRESSURE: "Wasserdruck wieder in Ordnung"}


@dataclass(slots=True)
class _Seen:
    """A condition that holds; reported once it has held long enough."""

    since: datetime
    told: bool = False


class BoilerAlerts:
    """Watches the values read (see module docstring)."""

    def __init__(
        self,
        owner: ComponentBase,
        coordinator: HeizplanCoordinator,
        reader: BoilerReader,
        limiter: Callable[[int], bool],
    ) -> None:
        """``limiter(count)``: whether d.60 rose since it was last seen (over restarts)."""
        self._owner = owner
        self._coordinator = coordinator
        self._reader = reader
        self._limiter = limiter
        self._seen: dict[str, _Seen] = {}

    def check(self, now: datetime) -> None:
        """Look at the values; unknown ones change nothing."""
        code, state = self._reader.value("error", now), self._reader.value("state_number", now)
        if code:
            self._holds(FAULT, now, timedelta(0), f"Die Therme meldet den Fehler F.{int(code):02}.")
        elif state is not None and int(state) in FAULT_STATES:
            self._holds(FAULT, now, STATE_FOR, f"Die Therme steht im Status S.{int(state)}.")
        elif code is not None or state is not None:
            self._over(FAULT)
        pressure = self._reader.value("pressure", now)
        if pressure is not None:
            if pressure < PRESSURE_LOW:
                bar = f"{pressure:.1f}".replace(".", ",")
                text = f"Nur noch {bar} bar. Fülle Heizungswasser nach, üblich sind 1 bis 2 bar."
                self._holds(PRESSURE, now, PRESSURE_FOR, text)
            elif pressure >= PRESSURE_FINE:
                self._over(PRESSURE)
        count = self._reader.value("limiter")
        if count is not None and self._limiter(int(count)):
            self._tell(
                OVERHEAT,
                f"Der Temperaturbegrenzer hat abgeschaltet (insgesamt {int(count)}-mal). "
                "Sind genug Heizkörper offen und stimmt der Wasserdruck? "
                "Kommt das öfter vor, frage den Heizungsbauer.",
            )

    def _holds(self, kind: str, now: datetime, long: timedelta, text: str) -> None:
        seen = self._seen.setdefault(kind, _Seen(now))
        if not seen.told and now - seen.since >= long:
            seen.told = True
            self._tell(kind, text)

    def _over(self, kind: str) -> None:
        seen = self._seen.pop(kind, None)
        if seen is None or not seen.told:
            return
        self._coordinator.history.add(None, "boiler_alert", alert=kind, over=True)
        if self._coordinator.data.settings.boiler_notice:
            self._owner.spawn(self._async_over(kind), "heizplan boiler notice", background=True)

    async def _async_over(self, kind: str) -> None:
        notifier = self._coordinator.notifications.notifier
        await notifier.async_clear(None, "boiler", _tag(kind))
        title = f"✅ Therme: {CLEARED[kind]}"
        await notifier.async_send(
            Notice(
                None, "boiler_cleared", title, "Alles wieder normal.", _tag(kind), to_action=False
            )
        )

    def _tell(self, kind: str, text: str) -> None:
        self._coordinator.history.add(None, "boiler_alert", alert=kind, text=text)
        if self._coordinator.data.settings.boiler_notice:
            notice = Notice(None, "boiler", _TITLES[kind], text, _tag(kind))
            send: Any = self._coordinator.notifications.notifier.async_send(notice)
            self._owner.spawn(send, "heizplan boiler notice", background=True)


_TITLES: Final = {
    FAULT: "⚠ Therme: Störung",
    PRESSURE: "💧 Therme: Wasserdruck zu niedrig",
    OVERHEAT: "🌡 Therme: Überhitzung",
}


def _tag(kind: str) -> str:
    return f"heizplan_therme_{kind}"

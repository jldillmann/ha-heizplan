"""Retrying thermostats that could not be set.

While :attr:`.climate_writer.ClimateWriter.failing` lists rooms, the failing
rooms are evaluated again every :data:`RETRY_INTERVAL`: the plan is retried,
and a streak that keeps failing reaches the threshold of the repair issue
``climate_unreachable`` (about ten minutes after the first failure) even when
nothing else would evaluate the room.
"""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import TYPE_CHECKING

from homeassistant.core import callback

from .runtime import ChangeKind, ComponentBase

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

RETRY_INTERVAL = timedelta(minutes=5)


class ClimateRetry(ComponentBase):
    """Re-evaluates the failing rooms while there are any."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self._retry = self.timer(self._on_retry)

    def on_start(self) -> None:
        """Check after every evaluation whether rooms still fail."""
        self.track(self.coordinator.async_add_listener(self._async_check, ChangeKind.DECISIONS))

    @callback
    def _async_check(self, _kind: ChangeKind) -> None:
        if not self.coordinator.writer.failing:
            self._retry.cancel()
        elif not self._retry.armed:
            self._retry.after(RETRY_INTERVAL)

    @callback
    def _on_retry(self, _now: datetime) -> None:
        failing = self.coordinator.writer.failing
        if failing:
            self.coordinator.async_request_evaluate(failing, "retry")

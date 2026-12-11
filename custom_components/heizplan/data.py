"""Runtime data of the Heizplan config entry.

Kept out of ``__init__.py`` so platforms, services and diagnostics can import
these types without importing the integration module (no import cycles).
"""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.config_entries import ConfigEntry

from .const import Mode
from .coordinator import HeizplanCoordinator
from .models import HeizplanData
from .store import HeizplanStore


@dataclass(slots=True)
class HeizplanRuntime:
    """Runtime state of the config entry (``entry.runtime_data``)."""

    coordinator: HeizplanCoordinator

    @property
    def store(self) -> HeizplanStore:
        return self.coordinator.store

    @property
    def data(self) -> HeizplanData:
        """Current data (replaced as a whole by an import)."""
        return self.coordinator.data

    @property
    def mode(self) -> Mode:
        return self.coordinator.mode


type HeizplanConfigEntry = ConfigEntry[HeizplanRuntime]

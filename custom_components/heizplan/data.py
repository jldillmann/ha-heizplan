"""Runtime data of the Heizplan config entry.

Kept out of ``__init__.py`` so platforms, the coordinator and diagnostics can
import these types without importing the integration module (no import cycles).
"""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.config_entries import ConfigEntry

from .const import Mode
from .models import HeizplanData
from .store import HeizplanStore


@dataclass(slots=True)
class HeizplanRuntime:
    """Runtime state of the config entry (``entry.runtime_data``)."""

    store: HeizplanStore
    data: HeizplanData
    mode: Mode


type HeizplanConfigEntry = ConfigEntry[HeizplanRuntime]

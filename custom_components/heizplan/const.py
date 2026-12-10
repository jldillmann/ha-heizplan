"""Constants of the Heizplan integration."""

from __future__ import annotations

from enum import StrEnum
from typing import Final

DOMAIN: Final = "heizplan"

STORAGE_KEY: Final = DOMAIN
STORAGE_VERSION: Final = 1
STORAGE_MINOR_VERSION: Final = 2  # 1.2: active, away
SAVE_DELAY: Final = 2.0  # seconds

CONF_MODE: Final = "mode"

# Storage sensor of the frozen YAML package (``legacy/packages/heizplan.yaml``).
LEGACY_STORAGE_ENTITY: Final = "sensor.heizplan_speicher"


class Mode(StrEnum):
    """Operating mode of the integration."""

    OBSERVE = "observe"  # calculate and log only, never touch a thermostat
    CONTROL = "control"  # set presets and temperatures


DEFAULT_MODE: Final = Mode.OBSERVE

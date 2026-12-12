"""Constants of the Heizplan integration."""

from __future__ import annotations

from enum import StrEnum
from typing import Final

DOMAIN: Final = "heizplan"

STORAGE_KEY: Final = DOMAIN
STORAGE_VERSION: Final = 1
# 1.2: active, away; 1.3: no backup_last; 1.4: boost temperature in overrides;
# 1.5: away_source, away_since, presence_home, presence_changed_at;
# 1.6: presence_home and presence_changed_at moved to their own store
STORAGE_MINOR_VERSION: Final = 6
PRESENCE_STORAGE_KEY: Final = f"{DOMAIN}.presence"
SAVE_DELAY: Final = 2.0  # seconds

CONF_MODE: Final = "mode"
CONF_IMPORT_LEGACY: Final = "import_legacy"  # config flow only, not stored

# Storage sensor of the frozen YAML package (``legacy/packages/heizplan.yaml``).
LEGACY_STORAGE_ENTITY: Final = "sensor.heizplan_speicher"
# Master switch and away state of the package (mirrored in observe mode).
LEGACY_ACTIVE_ENTITY: Final = "input_boolean.heizplan_aktiv"
LEGACY_AWAY_ENTITY: Final = "input_boolean.heizplan_abwesend"


class Mode(StrEnum):
    """Operating mode of the integration."""

    OBSERVE = "observe"  # calculate and log only, never touch a thermostat
    CONTROL = "control"  # set presets and temperatures


DEFAULT_MODE: Final = Mode.OBSERVE

# Better Thermostat climate entities (string constants instead of importing the
# climate integration, which Heizplan does not depend on).
CLIMATE_DOMAIN: Final = "climate"
SERVICE_SET_PRESET_MODE: Final = "set_preset_mode"
SERVICE_SET_TEMPERATURE: Final = "set_temperature"
ATTR_PRESET_MODE: Final = "preset_mode"
ATTR_PRESET_MODES: Final = "preset_modes"
ATTR_WINDOW_OPEN: Final = "window_open"  # Better Thermostat
ATTR_CALL_FOR_HEAT: Final = "call_for_heat"  # Better Thermostat
CLIMATE_CALL_TIMEOUT: Final = 30  # seconds per climate action

# Control automation of the YAML package. Its context identifies the package's
# own thermostat changes (never manual changes, in both modes). While it is on,
# control mode does not touch the thermostats (both would fight each other).
LEGACY_CONTROL_AUTOMATION: Final = "automation.heizplan_steuerung"

# Ids (``id:`` in the YAML, the unique id in the entity registry) of all
# automations of the package. Their entity ids derive from the alias and are
# not stable, so the package's automations are found through these.
LEGACY_AUTOMATION_IDS: Final = (
    "heizplan_steuerung",
    "heizplan_override_erkennung",
    "heizplan_anwesenheit",
    "heizplan_vorheizen",
    "heizplan_fenster_hinweis",
    "heizplan_stoerung_hinweis",
    "heizplan_fenster_aktion",
    "heizplan_feiertage",
    "heizplan_sicherung",
    "heizplan_ersteinrichtung",
)

# A room counts as deviating if its thermostat still differs from the decided
# target this long after the target started to apply.
DEVIATION_GRACE_SECONDS: Final = 180

# After Home Assistant has started (or Heizplan was (re)loaded while it runs),
# Better Thermostat restores target temperatures and presets without our
# context. State changes in this period are never taken as manual changes.
MANUAL_SETTLE_SECONDS: Final = 90

ISSUE_ORPHANED_ROOM: Final = "orphaned_room"
ISSUE_LEGACY_ACTIVE: Final = "legacy_active"
ISSUE_PREHEAT_SENSOR_MISSING: Final = "preheat_sensor_missing"
ISSUE_HOLIDAY_CALENDAR_MISSING: Final = "holiday_calendar_missing"
ISSUE_NOTIFY_ACTION_MISSING: Final = "notify_action_missing"
ISSUE_NOTIFY_ENTITY_MISSING: Final = "notify_entity_missing"
ISSUE_LEGACY_IMPORT_WARNINGS: Final = "legacy_import_warnings"
ISSUE_BACKUP_TARGET_MISSING: Final = "backup_target_missing"
ISSUE_CARD_RESOURCE: Final = "card_resource"
ISSUE_LEGACY_RESOURCE: Final = "legacy_card_resource"
ISSUE_LEGACY_BACKUP_ACTIVE: Final = "legacy_backup_active"
LEGACY_BACKUP_AUTOMATION_ID: Final = "heizplan_sicherung"

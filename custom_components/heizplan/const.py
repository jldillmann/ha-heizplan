"""Constants of the Heizplan integration."""

from __future__ import annotations

from typing import Final

DOMAIN: Final = "heizplan"

STORAGE_KEY: Final = DOMAIN
STORAGE_VERSION: Final = 1
# Baseline 1.6: data of 1.1 to 1.6 is read as it is (``store.migrate``); only changes
# beyond 1.6 need a migration branch.
# 1.7: setting ``boiler_notice`` (default when missing)
STORAGE_MINOR_VERSION: Final = 7
PRESENCE_STORAGE_KEY: Final = f"{DOMAIN}.presence"
GAS_STORAGE_KEY: Final = f"{DOMAIN}.gas"
DAYS_STORAGE_KEY: Final = f"{DOMAIN}.boiler_days"
BLOCK_STORAGE_KEY: Final = f"{DOMAIN}.boiler_block"
SAVE_DELAY: Final = 2.0  # seconds

# Better Thermostat climate entities (string constants instead of importing the
# climate integration, which Heizplan does not depend on).
CLIMATE_DOMAIN: Final = "climate"
BETTER_THERMOSTAT: Final = "better_thermostat"  # platform of Better Thermostat entities
SERVICE_SET_PRESET_MODE: Final = "set_preset_mode"
SERVICE_SET_TEMPERATURE: Final = "set_temperature"
ATTR_PRESET_MODE: Final = "preset_mode"
ATTR_PRESET_MODES: Final = "preset_modes"
ATTR_WINDOW_OPEN: Final = "window_open"  # Better Thermostat
ATTR_DOOR_OPEN: Final = "door_open"  # Better Thermostat (like window_open)
ATTR_CALL_FOR_HEAT: Final = "call_for_heat"  # Better Thermostat: weather-based shutdown
ATTR_HEATING_BLOCKED_BY: Final = "heating_blocked_by"  # Better Thermostat (newer versions)
ATTR_HVAC_ACTION: Final = "hvac_action"
ATTR_CURRENT_TEMPERATURE: Final = "current_temperature"
ATTR_BT_PRESET_TEMPERATURES: Final = "bt_preset_temperatures"  # Better Thermostat: preset -> °C
HVAC_OFF: Final = "off"  # state of a climate entity that does not heat
CLIMATE_CALL_TIMEOUT: Final = 30  # seconds per climate action

# Bus event of the logbook (see ``logbook.py``): one per notable runtime event.
EVENT_HEIZPLAN: Final = f"{DOMAIN}_event"

# A room counts as deviating if its thermostat still differs from the decided
# target this long after the target started to apply.
DEVIATION_GRACE_SECONDS: Final = 180

# After Home Assistant has started (or Heizplan was (re)loaded while it runs),
# Better Thermostat restores target temperatures and presets without our
# context. State changes in this period are never taken as manual changes.
MANUAL_SETTLE_SECONDS: Final = 90

ISSUE_ORPHANED_ROOM: Final = "orphaned_room"
ISSUE_PREHEAT_SENSOR_MISSING: Final = "preheat_sensor_missing"
ISSUE_HOLIDAY_CALENDAR_MISSING: Final = "holiday_calendar_missing"
ISSUE_NOTIFY_ACTION_MISSING: Final = "notify_action_missing"
ISSUE_NOTIFY_ENTITY_MISSING: Final = "notify_entity_missing"
ISSUE_BACKUP_TARGET_MISSING: Final = "backup_target_missing"
ISSUE_CARD_RESOURCE: Final = "card_resource"
ISSUE_CLIMATE_UNREACHABLE: Final = "climate_unreachable"
ISSUE_HEAT_SOURCE_MQTT: Final = "heat_source_mqtt"
ISSUE_HEAT_SOURCE_NO_ECHO: Final = "heat_source_no_echo"
ISSUE_HEAT_SOURCE_FOREIGN: Final = "heat_source_foreign"

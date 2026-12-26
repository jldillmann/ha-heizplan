/**
 * The card's types mirror the integration: compares the key lists of
 * types.ts with test/fixtures/contract.json, which
 * tests/integration/test_contract.py writes from the Python dataclasses.
 */
import { describe, expect, it } from "vitest";
import contract from "../fixtures/contract.json";
import {
  ABSENCE_KEYS,
  API_VERSION,
  CARD_STATE_KEYS,
  CARD_STOPPED_KEYS,
  CARD_PATCH_KEYS,
  CARD_UPDATE_KEYS,
  HEAT_PATCH_KEYS,
  DECISION_KEYS,
  DEVIATION_KEYS,
  ENTITY_KEYS,
  ENUMS,
  HEAT_KEYS,
  HEAT_SOURCE_ENUMS,
  HEAT_SOURCE_KEYS,
  HEAT_SOURCE_PARAMS_META,
  HEAT_SOURCE_VALUES_KEYS,
  HEAT_SOURCE_PROPOSAL_KEYS,
  HEAT_SOURCE_FOREIGN_KEYS,
  HEAT_SOURCE_BOILER_PARAM_KEYS,
  HEAT_SOURCE_GAS_KEYS,
  HEAT_SOURCE_GAS_READING_KEYS,
  HEAT_SOURCE_STATS_KEYS,
  HEAT_SOURCE_PARAMS_KEYS,
  HEAT_SOURCE_PARTS_KEYS,
  HEAT_SOURCE_CONTROL_KEYS,
  HEAT_SOURCE_DAYS_KEYS,
  HEAT_SOURCE_DAY_KEYS,
  HEAT_SOURCE_COMPARE_KEYS,
  HEAT_SOURCE_COMPARED_KEYS,
  HEAT_SOURCE_SLOPE_ADVICE_KEYS,
  KEY_CHECKS,
  NEXT_CHANGE_KEYS,
  OVERRIDE_KEYS,
  ROOM_PLAN_KEYS,
  SETTINGS_KEYS,
  SLOT_PRESET_KEYS,
  SLOT_TEMPERATURE_KEYS,
  UNAVAILABLE_STATES,
} from "../../src/types";

describe("types.ts mirrors models.py, settings.py and websocket.py", () => {
  it.each([
    ["card_state", CARD_STATE_KEYS],
    ["card_update", CARD_UPDATE_KEYS],
    ["card_patch", CARD_PATCH_KEYS],
    ["heat_patch_keys", HEAT_PATCH_KEYS],
    ["card_stopped", CARD_STOPPED_KEYS],
    ["entities", ENTITY_KEYS],
    ["settings", SETTINGS_KEYS],
    ["room_plan", ROOM_PLAN_KEYS],
    ["slot_temperature", SLOT_TEMPERATURE_KEYS],
    ["slot_preset", SLOT_PRESET_KEYS],
    ["override", OVERRIDE_KEYS],
    ["absence", ABSENCE_KEYS],
    ["decision", DECISION_KEYS],
    ["deviation", DEVIATION_KEYS],
    ["heat", HEAT_KEYS],
    ["next_change", NEXT_CHANGE_KEYS],
    ["heat_source", HEAT_SOURCE_KEYS],
    ["heat_source_values", HEAT_SOURCE_VALUES_KEYS],
    ["heat_source_proposal", HEAT_SOURCE_PROPOSAL_KEYS],
    ["heat_source_parts", HEAT_SOURCE_PARTS_KEYS],
    ["heat_source_control", HEAT_SOURCE_CONTROL_KEYS],
    ["heat_source_days", HEAT_SOURCE_DAYS_KEYS],
    ["heat_source_day", HEAT_SOURCE_DAY_KEYS],
    ["heat_source_compare", HEAT_SOURCE_COMPARE_KEYS],
    ["heat_source_compared", HEAT_SOURCE_COMPARED_KEYS],
    ["heat_source_slope_advice", HEAT_SOURCE_SLOPE_ADVICE_KEYS],
    ["heat_source_foreign", HEAT_SOURCE_FOREIGN_KEYS],
    ["heat_source_boiler_param", HEAT_SOURCE_BOILER_PARAM_KEYS],
    ["heat_source_gas", HEAT_SOURCE_GAS_KEYS],
    ["heat_source_gas_reading", HEAT_SOURCE_GAS_READING_KEYS],
    ["heat_source_stats", HEAT_SOURCE_STATS_KEYS],
    ["heat_source_params", HEAT_SOURCE_PARAMS_KEYS],
  ] as const)("%s", (name, keys) => {
    expect([...keys].sort()).toEqual([...contract[name]].sort());
    if (name !== "entities" && name !== "heat_patch_keys") expect(KEY_CHECKS[name]).toBe(true);
  });

  it("knows the states of an unreachable thermostat", () => {
    expect([...UNAVAILABLE_STATES].sort()).toEqual([...contract.unavailable_states].sort());
  });

  it("has the same enums of the heat source", () => {
    expect(HEAT_SOURCE_ENUMS).toEqual(contract.heat_source_enums);
  });

  it("has the same bounds, steps and units of the flow parameters", () => {
    expect(HEAT_SOURCE_PARAMS_META).toEqual(contract.heat_source_params_meta);
  });

  it("has the same enums and API version", () => {
    expect(API_VERSION).toBe(contract.api_version);
    for (const [name, values] of Object.entries(ENUMS)) {
      expect([...values]).toEqual(contract.enums[name as keyof typeof contract.enums]);
    }
  });
});

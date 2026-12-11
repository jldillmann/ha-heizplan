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
  CARD_UPDATE_KEYS,
  DECISION_KEYS,
  ENUMS,
  KEY_CHECKS,
  NEXT_CHANGE_KEYS,
  OVERRIDE_KEYS,
  ROOM_PLAN_KEYS,
  SETTINGS_KEYS,
  SLOT_PRESET_KEYS,
  SLOT_TEMPERATURE_KEYS,
} from "../../src/types";

describe("types.ts mirrors models.py, settings.py and websocket.py", () => {
  it.each([
    ["card_state", CARD_STATE_KEYS],
    ["card_update", CARD_UPDATE_KEYS],
    ["settings", SETTINGS_KEYS],
    ["room_plan", ROOM_PLAN_KEYS],
    ["slot_temperature", SLOT_TEMPERATURE_KEYS],
    ["slot_preset", SLOT_PRESET_KEYS],
    ["override", OVERRIDE_KEYS],
    ["absence", ABSENCE_KEYS],
    ["decision", DECISION_KEYS],
    ["next_change", NEXT_CHANGE_KEYS],
  ] as const)("%s", (name, keys) => {
    expect([...keys].sort()).toEqual([...contract[name]].sort());
    expect(KEY_CHECKS[name]).toBe(true);
  });

  it("has the same enums and API version", () => {
    expect(API_VERSION).toBe(contract.api_version);
    for (const [name, values] of Object.entries(ENUMS)) {
      expect([...values]).toEqual(contract.enums[name as keyof typeof contract.enums]);
    }
  });
});

import { describe, expect, it } from "vitest";
import { SETTING_BOUNDS, stepSetting } from "../../src/settings-bounds";
import contract from "../fixtures/contract.json";

describe("ranges of the settings", () => {
  // generated/settings-bounds.json is written from settings.SETTING_BOUNDS; that every
  // numeric setting has a range is checked when compiling (settings-bounds.ts)
  it("name only settings and are usable ranges", () => {
    for (const key of Object.keys(SETTING_BOUNDS)) expect(contract.settings).toContain(key);
    for (const { min, max, step } of Object.values(SETTING_BOUNDS)) {
      expect(min).toBeLessThan(max);
      expect(step).toBeGreaterThan(0);
    }
  });

  it("keep a stepped value in range", () => {
    expect(stepSetting("boost_minutes", 30, 1)).toBe(35);
    expect(stepSetting("boost_minutes", 180, 1)).toBe(180);
    expect(stepSetting("away_temperature", 5, -1)).toBe(5);
    expect(stepSetting("away_temperature", 17, 1)).toBe(17.5);
    expect(stepSetting("window_outdoor_max", -20, -1)).toBe(-20);
    // a value from an action outside the range comes back into it
    expect(stepSetting("away_temperature", 25, -1)).toBe(22);
  });
});

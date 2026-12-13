import { describe, expect, it } from "vitest";
import { nextTarget, targetLimits } from "../../src/manual";
import type { ResolvedConfig } from "../../src/types";

const config: ResolvedConfig = {
  type: "custom:heizplan-card",
  title: "Heizplan",
  min_temp: 5,
  max_temp: 30,
  step: 0.5,
};

describe("manual −/+", () => {
  it("uses the thermostat's own range, else the card's", () => {
    expect(targetLimits({ min_temp: 7, max_temp: 28 }, config)).toEqual({ min: 7, max: 28 });
    expect(targetLimits({ min_temp: "x" }, config)).toEqual({ min: 5, max: 30 });
  });

  it("steps, rounds to 0.1 and stays inside the range", () => {
    expect(nextTarget(20, 0.5, { min: 5, max: 30 })).toBe(20.5);
    expect(nextTarget(20.1, 0.2, { min: 5, max: 30 })).toBe(20.3);
    expect(nextTarget(27.8, 0.5, { min: 5, max: 28 })).toBe(28);
    expect(nextTarget(7.2, -0.5, { min: 7, max: 28 })).toBe(7);
  });
});

import { describe, expect, it } from "vitest";
import { heatDemand, heatView } from "../../src/ring";

describe("heatDemand", () => {
  it("is empty when the target is reached or exceeded", () => {
    expect(heatDemand(20, 20)).toBe(0);
    expect(heatDemand(21, 20)).toBe(0);
  });
  it("fills the ring in proportion to the missing degrees, at most completely", () => {
    expect(heatDemand(19.5, 21)).toBeCloseTo(0.5);
    expect(heatDemand(10, 21)).toBe(1);
  });
  it("is empty without usable values", () => {
    expect(heatDemand(null, 21)).toBe(0);
    expect(heatDemand(20, undefined)).toBe(0);
    expect(heatDemand("x", 21)).toBe(0);
  });
});

describe("heatView", () => {
  const heat = {
    current_temperature: 19,
    target_temperature: 21,
    demand: 1.5,
    call_for_heat: true,
    preset_temperatures: {},
  };

  it("takes ring and flame of a room with a plan from the integration", () => {
    const view = heatView(heat, { temperature: 99, current_temperature: 99, hvac_action: "idle" });
    expect(view).toEqual({ demand: 0.5, flame: true, target: 21 });
  });

  it("lights the flame by the call for heat, not by the hvac action", () => {
    const quiet = { ...heat, demand: 0, call_for_heat: false };
    expect(heatView(quiet, { hvac_action: "heating" }).flame).toBe(false);
  });

  it("uses the attribute target when the integration does not know it", () => {
    const unknown = { ...heat, target_temperature: null };
    expect(heatView(unknown, { temperature: 22 }).target).toBe(22);
  });

  it("falls back to the climate attributes for a room without a plan", () => {
    expect(heatView(undefined, { current_temperature: 19.5, temperature: 21 })).toEqual({
      demand: 0.5,
      flame: false,
      target: 21,
    });
    expect(heatView(undefined, { hvac_action: "heating", temperature: 21 }).flame).toBe(true);
    expect(heatView(undefined, { call_for_heat: false, hvac_action: "heating" }).flame).toBe(false);
    expect(heatView(undefined, { call_for_heat: true }).flame).toBe(true);
  });

  it("is empty without any values", () => {
    expect(heatView(undefined, {})).toEqual({ demand: 0, flame: false, target: null });
  });
});

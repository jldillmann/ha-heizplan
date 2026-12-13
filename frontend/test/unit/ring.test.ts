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
    heating: true,
    blocked_by: null,
    preset_temperatures: {},
  };

  it("takes ring and flame of a room with a plan from the integration", () => {
    const view = heatView(heat, { temperature: 99, current_temperature: 99, hvac_action: "idle" });
    expect(view).toEqual({ demand: 0.5, flame: true, target: 21, summer: false });
  });

  it("lights the flame by the integration's heating, not by the raw attributes", () => {
    const quiet = { ...heat, demand: 0, heating: false };
    expect(heatView(quiet, { hvac_action: "heating", call_for_heat: true }).flame).toBe(false);
  });

  it("shows summer mode only for no_call_for_heat", () => {
    const summer = { ...heat, demand: 0, heating: false, blocked_by: "no_call_for_heat" };
    expect(heatView(summer, {}).summer).toBe(true);
    // window and off have their own display
    expect(heatView({ ...summer, blocked_by: "window" }, {}).summer).toBe(false);
    expect(heatView({ ...summer, blocked_by: "hvac_off" }, {}).summer).toBe(false);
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
      summer: false,
    });
    expect(heatView(undefined, { hvac_action: "heating", temperature: 21 }).flame).toBe(true);
  });

  it("lights the flame only by hvac_action", () => {
    // the beta-test case: BT calls for heat (outdoor temperature), the room is satisfied
    expect(heatView(undefined, { call_for_heat: true, hvac_action: "idle" }).flame).toBe(false);
    expect(heatView(undefined, { call_for_heat: true, hvac_action: "heating" }).flame).toBe(true);
    expect(heatView(undefined, { hvac_action: "preheating" }).flame).toBe(true);
    // without hvac_action no flame: call_for_heat is shared by all rooms
    expect(heatView(undefined, { call_for_heat: true }).flame).toBe(false);
  });

  it("neither heats nor shows a demand in summer mode, with an open window or off", () => {
    const base = { hvac_action: "heating", current_temperature: 19, temperature: 21 };
    const summer = heatView(undefined, { ...base, call_for_heat: false });
    expect(summer).toEqual({ demand: 0, flame: false, target: 21, summer: true });
    expect(heatView(undefined, { ...base, heating_blocked_by: "no_call_for_heat" }).summer).toBe(
      true,
    );
    expect(heatView(undefined, { ...base, window_open: true })).toMatchObject({
      demand: 0,
      flame: false,
      summer: false,
    });
    expect(heatView(undefined, base, true)).toMatchObject({ demand: 0, flame: false });
    // any other reason Better Thermostat reports, e.g. an open door
    expect(heatView(undefined, { ...base, heating_blocked_by: "door" })).toEqual({
      demand: 0,
      flame: false,
      target: 21,
      summer: false,
    });
    // null: nothing blocks
    expect(heatView(undefined, { ...base, heating_blocked_by: null }).flame).toBe(true);
  });

  it("is empty without any values", () => {
    expect(heatView(undefined, {})).toEqual({
      demand: 0,
      flame: false,
      target: null,
      summer: false,
    });
  });
});

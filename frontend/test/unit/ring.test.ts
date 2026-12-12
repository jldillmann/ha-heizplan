import { describe, expect, it } from "vitest";
import { heatDemand } from "../../src/ring";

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

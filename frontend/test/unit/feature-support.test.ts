import { describe, expect, it } from "vitest";
import { featureSupported } from "../../src/feature-support";
import { storeFor } from "../../src/store";
import type { HomeAssistant } from "../../src/hass";
import type { CardState } from "../../src/types";

function hass(state?: Partial<CardState>): HomeAssistant {
  const h = { connection: {} } as unknown as HomeAssistant;
  // the shared store of this connection already knows the plans
  if (state) (storeFor(h) as unknown as { snapshot: unknown }).snapshot = { state, error: null };
  return h;
}

describe("featureSupported", () => {
  it("is only for climate entities", () => {
    expect(featureSupported(hass(), { entity_id: "light.flur" })).toBe(false);
    expect(featureSupported(hass(), {})).toBe(false);
  });
  it("accepts a climate entity while the plans are not known yet", () => {
    expect(featureSupported(hass(), { entity_id: "climate.bad" })).toBe(true);
  });
  it("needs a plan once the plans are known", () => {
    const h = hass({ rooms: { "climate.bad": { enabled: true, days: [], exceptions: {} } } });
    expect(featureSupported(h, { entity_id: "climate.bad" })).toBe(true);
    expect(featureSupported(h, { entity_id: "climate.keller" })).toBe(false);
  });
});

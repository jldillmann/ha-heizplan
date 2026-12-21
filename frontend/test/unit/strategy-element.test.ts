import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { HomeAssistant } from "../../src/hass";

type Element = typeof import("../../src/strategy-element").HeizplanDashboardStrategy;

describe("HeizplanDashboardStrategy.generate", () => {
  let strategy: Element;
  beforeAll(async () => {
    vi.stubGlobal("HTMLElement", EventTarget);
    strategy = (await import("../../src/strategy-element")).HeizplanDashboardStrategy;
  });
  afterAll(() => {
    vi.unstubAllGlobals();
  });

  it.each([
    ["not set up or not loaded", { code: "not_found", message: "Heizplan is not loaded" }],
    ["a failed request", new Error("connection lost")],
  ])("shows the hint view: %s", async (_name, error) => {
    const callWS = vi.fn(() => Promise.reject(error as Error));
    const hass = { callWS, entities: {}, states: {} } as unknown as HomeAssistant;
    const dashboard = await strategy.generate({ type: "custom:heizplan" }, hass);
    expect(callWS).toHaveBeenCalledWith({ type: "heizplan/state" });
    expect(dashboard.views).toHaveLength(1);
    expect(JSON.stringify(dashboard)).toContain("nicht eingerichtet oder nicht geladen");
  });
});

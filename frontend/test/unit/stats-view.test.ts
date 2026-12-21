import { afterEach, describe, expect, it, vi } from "vitest";

import type { HeizplanCard } from "../../src/card";
import { ensureStats } from "../../src/stats-view";

const fakeCard = (callWS: () => Promise<unknown>) =>
  ({
    hass: { callWS },
    stats: {},
    chartRange: {},
    requestUpdate: vi.fn(),
  }) as unknown as HeizplanCard;

describe("ensureStats", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("does not repeat a failed fetch on every render, but after a while", async () => {
    vi.useFakeTimers();
    const callWS = vi.fn(() => Promise.reject(new Error("recorder off")));
    const card = fakeCard(callWS);
    ensureStats(card, "climate.bad");
    await vi.advanceTimersByTimeAsync(0);
    expect(card.stats["climate.bad"]).toMatchObject({ error: "recorder off", range: "today" });
    for (let i = 0; i < 20; i++) ensureStats(card, "climate.bad");
    expect(callWS).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(10 * 60 * 1000);
    ensureStats(card, "climate.bad");
    expect(callWS).toHaveBeenCalledTimes(2);
  });
});

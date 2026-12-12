import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { heatingPerDay, lastSevenDays, loadStats, windowStart } from "../../src/stats-calc";
import { setTimeZone } from "../../src/time";
import type { HomeAssistant } from "../../src/hass";

const H = 3600000;

beforeEach(() => {
  setTimeZone("Europe/Berlin");
});
afterEach(() => {
  setTimeZone(null);
});

describe("heating statistics", () => {
  it("splits heating time at local midnight", () => {
    const start = Date.parse("2026-12-09T00:00:00+01:00");
    const end = Date.parse("2026-12-10T12:00:00+01:00");
    const rows = [
      {
        s: "heat",
        a: { hvac_action: "heating" },
        lu: Date.parse("2026-12-09T23:00:00+01:00") / 1000,
      },
      { s: "heat", a: { hvac_action: "idle" }, lu: Date.parse("2026-12-10T01:00:00+01:00") / 1000 },
      {
        state: "heat",
        attributes: { hvac_action: "heating" },
        last_updated: "2026-12-10T10:00:00+01:00",
      },
      { s: "unavailable", lu: Date.parse("2026-12-10T10:30:00+01:00") / 1000 },
      { s: "heat", lu: Date.parse("2026-12-10T11:00:00+01:00") / 1000 },
    ];
    const stats = heatingPerDay(rows, start, end);
    expect(stats.rows).toBe(5);
    expect(stats.days).toEqual({ "2026-12-09": H, "2026-12-10": H + 1.5 * H });
  });

  it("returns the last seven days and the window start", () => {
    const today = new Date(2026, 11, 10);
    const days = lastSevenDays(
      { days: { "2026-12-10": 5, "2026-12-04": 3 }, rows: 2, history: [] },
      today,
    );
    expect(days.map((d) => d.ms)).toEqual([3, 0, 0, 0, 0, 0, 5]);
    const now = Date.parse("2026-12-10T12:00:00+01:00");
    expect(new Date(windowStart(now)).toISOString()).toBe("2026-12-03T23:00:00.000Z");
  });

  it("loads the history over the websocket", async () => {
    const callWS = vi.fn().mockResolvedValue({});
    const hass = { callWS } as unknown as HomeAssistant;
    const stats = await loadStats(hass, "climate.bad", Date.parse("2026-12-10T12:00:00+01:00"));
    expect(stats).toEqual({ days: {}, rows: 0, history: [] });
    expect(callWS).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "history/history_during_period",
        entity_ids: ["climate.bad"],
      }),
    );
  });
});

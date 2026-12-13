import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { heatingPerDay, lastSevenDays, loadHistory, windowStart } from "../../src/stats-calc";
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
    const days = lastSevenDays({ days: { "2026-12-10": 5, "2026-12-04": 3 }, rows: 2 }, today);
    expect(days.map((d) => d.ms)).toEqual([3, 0, 0, 0, 0, 0, 5]);
    const now = Date.parse("2026-12-10T12:00:00+01:00");
    expect(new Date(windowStart(now)).toISOString()).toBe("2026-12-03T23:00:00.000Z");
  });

  it("loads only today for the Heute range and 7 days for the 7-day range", async () => {
    const callWS = vi.fn().mockResolvedValue({});
    const hass = { callWS } as unknown as HomeAssistant;
    const now = Date.parse("2026-12-10T12:00:00+01:00");
    const today = await loadHistory(hass, "climate.bad", now, "today");
    expect(today.rows).toEqual([]);
    expect(callWS).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: "history/history_during_period",
        entity_ids: ["climate.bad"],
        start_time: "2026-12-09T23:00:00.000Z",
      }),
    );
    await loadHistory(hass, "climate.bad", now, "7d");
    expect(callWS).toHaveBeenLastCalledWith(
      expect.objectContaining({ start_time: "2026-12-03T23:00:00.000Z" }),
    );
  });

  it("keeps only time, state and the three attributes of the rows", async () => {
    const callWS = vi.fn().mockResolvedValue({
      "climate.bad": [
        {
          s: "heat",
          lu: 1000,
          a: {
            temperature: 21,
            current_temperature: 19.5,
            hvac_action: "heating",
            preset_modes: ["eco", "boost"],
            friendly_name: "Bad",
          },
        },
        { state: "off", last_updated: "1970-01-01T00:00:02+00:00", attributes: { temperature: 5 } },
      ],
    });
    const hass = { callWS } as unknown as HomeAssistant;
    const { rows } = await loadHistory(hass, "climate.bad", Date.now(), "today");
    expect(rows).toEqual([
      {
        lu: 1000,
        s: "heat",
        a: { temperature: 21, current_temperature: 19.5, hvac_action: "heating" },
      },
      { lu: 2, s: "off", a: { temperature: 5 } },
    ]);
  });
});

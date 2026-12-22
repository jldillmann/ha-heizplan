import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { setTimeZone } from "../../src/time";
import {
  chartData,
  chartWindow,
  istAt,
  mapHistory,
  plannedSpans,
  valueAt,
  yAxis,
} from "../../src/chart-data";
import { NO_HOLIDAYS } from "../../src/plan";
import type { HistoryRow } from "../../src/stats-calc";
import type { RoomPlan } from "../../src/types";

const H = 3600000;

// The card only knows the Home Assistant time zone (setTimeZone from hass.config.time_zone),
// never the system zone: the fixtures below are Berlin wall-clock times.
beforeEach(() => {
  setTimeZone("Europe/Berlin");
});
afterEach(() => {
  setTimeZone(null);
});
const T0 = Date.parse("2026-12-10T00:00:00+01:00");
const at = (hours: number): number => T0 + hours * H;
const row = (hours: number, state: string, a: Record<string, unknown>): HistoryRow => ({
  s: state,
  a,
  lu: at(hours) / 1000,
});

const ROWS: HistoryRow[] = [
  row(0, "heat", { temperature: 18, current_temperature: 18.5, hvac_action: "idle" }),
  row(6, "heat", { temperature: 21, current_temperature: 18, hvac_action: "heating" }),
  row(7, "heat", { current_temperature: 19.5 }), // carried: temperature 21, heating
  row(8, "heat", { current_temperature: 20.1, hvac_action: "idle" }),
  row(8.5, "heat", { temperature: 19.5, current_temperature: 20 }),
];

describe("mapHistory", () => {
  const data = mapHistory(ROWS, T0, T0 + 24 * H, at(10));

  it("maps `temperature` to the Soll step line, held until the next change", () => {
    expect(data.soll).toEqual([
      { from: at(0), to: at(6), v: 18 },
      { from: at(6), to: at(8.5), v: 21 },
      { from: at(8.5), to: at(10), v: 19.5 },
    ]);
  });

  it("maps `current_temperature` to the Ist line up to now", () => {
    expect(data.ist).toHaveLength(1);
    expect(data.ist[0]).toEqual([
      { t: at(0), v: 18.5 },
      { t: at(6), v: 18 },
      { t: at(7), v: 19.5 },
      { t: at(8), v: 20.1 },
      { t: at(8.5), v: 20 },
      { t: at(10), v: 20 },
    ]);
  });

  it("maps `hvac_action: heating` to heating phases, carrying the action over rows without it", () => {
    expect(data.heating).toEqual([[at(6), at(8)]]);
  });

  it("draws nothing beyond now", () => {
    expect(data.now).toBe(at(10));
    expect(Math.max(...data.soll.map((s) => s.to))).toBe(at(10));
  });

  it("cuts a longer history at the start of the window and keeps the value in force", () => {
    const day = mapHistory(ROWS, at(7.5), at(24), at(10));
    expect(day.soll[0]).toEqual({ from: at(7.5), to: at(8.5), v: 21 });
    expect(day.ist[0]?.[0]).toEqual({ t: at(7.5), v: 19.5 });
    expect(day.heating).toEqual([[at(7.5), at(8)]]);
  });

  it("leaves a gap while the thermostat is unavailable", () => {
    const rows = [
      row(0, "heat", { temperature: 20, current_temperature: 19, hvac_action: "idle" }),
      row(2, "unavailable", {}),
      row(3, "heat", { temperature: 20, current_temperature: 19.4, hvac_action: "idle" }),
    ];
    const gap = mapHistory(rows, T0, T0 + 24 * H, at(5));
    expect(gap.ist).toEqual([
      [
        { t: at(0), v: 19 },
        { t: at(2), v: 19 },
      ],
      [
        { t: at(3), v: 19.4 },
        { t: at(5), v: 19.4 },
      ],
    ]);
    expect(gap.soll.map((s) => [s.from, s.to])).toEqual([
      [at(0), at(2)],
      [at(3), at(5)],
    ]);
  });

  it("handles an empty history", () => {
    const empty = mapHistory([], T0, T0 + 24 * H, at(5));
    expect(empty.soll).toEqual([]);
    expect(empty.ist).toEqual([]);
    expect(empty.heating).toEqual([]);
  });
});

describe("mapHistory and preheating", () => {
  it("draws preheating as heating", () => {
    const rows: HistoryRow[] = [{ lu: at(5) / 1000, s: "heat", a: { hvac_action: "preheating" } }];
    expect(mapHistory(rows, T0, T0 + 24 * H, at(6)).heating).toHaveLength(1);
  });
});

describe("plannedSpans", () => {
  const slots = [
    { t: "06:00", temp: 21 },
    { t: "16:30", preset: "eco" },
    { t: "22:00", preset: "unknown" },
  ];
  const plan: RoomPlan = {
    enabled: true,
    days: Array.from({ length: 7 }, () => slots),
    exceptions: {},
  };
  const day = new Date(2026, 11, 10);

  it("draws the rest of the day from the plan, presets at their temperature", () => {
    const spans = plannedSpans(plan, day, T0, NO_HOLIDAYS, { eco: 18 }, at(14.5), at(24));
    expect(spans).toEqual([
      { from: at(14.5), to: at(16.5), v: 21 },
      { from: at(16.5), to: at(22), v: 18 },
    ]);
  });
  it("has nothing without a plan", () => {
    expect(plannedSpans(null, day, T0, NO_HOLIDAYS, {}, at(1), at(24))).toEqual([]);
  });
});

describe("chartData, axis and lookups", () => {
  it("collects the value range of Soll, planned Soll and Ist", () => {
    const d = chartData(ROWS, T0, T0 + 24 * H, at(10), [{ from: at(10), to: at(12), v: 22 }]);
    expect([d.min, d.max]).toEqual([18, 22]);
  });
  it("pads the axis to whole degrees with at least 4 °C", () => {
    expect(yAxis(18, 18)).toEqual({ lo: 16, hi: 20, ticks: [16, 17, 18, 19, 20] });
    expect(yAxis(15.2, 24)).toEqual({ lo: 14, hi: 26, ticks: [14, 16, 18, 20, 22, 24, 26] });
  });
  it("looks up Soll and Ist at a time", () => {
    const d = mapHistory(ROWS, T0, T0 + 24 * H, at(10));
    expect(valueAt(d.soll, at(7))).toBe(21);
    expect(valueAt(d.soll, at(11))).toBeNull();
    expect(istAt(d.ist, at(7.5))).toBe(19.5);
    expect(istAt(d.ist, at(11))).toBeNull();
  });
});

describe("DST (Europe/Berlin)", () => {
  const iso = (ms: number): string => new Date(ms).toISOString();

  it("the day of the spring change (last Sunday of March) is 23 h long", () => {
    const now = Date.parse("2026-03-29T12:00:00+02:00");
    const { from, to } = chartWindow("today", now);
    expect(iso(from)).toBe("2026-03-28T23:00:00.000Z"); // 00:00 CET
    expect(iso(to)).toBe("2026-03-29T22:00:00.000Z"); // 00:00 CEST of Monday
    expect((to - from) / H).toBe(23);
  });

  it("the day of the autumn change (last Sunday of October) is 25 h long", () => {
    const now = Date.parse("2026-10-25T12:00:00+01:00");
    const { from, to } = chartWindow("today", now);
    expect(iso(from)).toBe("2026-10-24T22:00:00.000Z");
    expect(iso(to)).toBe("2026-10-25T23:00:00.000Z");
    expect((to - from) / H).toBe(25);
  });

  it("the 7-day window starts at local midnight even across the change", () => {
    const now = Date.parse("2026-03-31T12:00:00+02:00");
    expect(iso(chartWindow("7d", now).from)).toBe("2026-03-24T23:00:00.000Z");
    const autumn = Date.parse("2026-10-27T12:00:00+01:00");
    expect(iso(chartWindow("7d", autumn).from)).toBe("2026-10-20T22:00:00.000Z");
  });

  it("planned slots are placed by wall-clock time on a change day", () => {
    const plan: RoomPlan = {
      enabled: true,
      days: Array.from({ length: 7 }, () => [
        { t: "01:00", temp: 17 },
        { t: "06:00", temp: 21 },
      ]),
      exceptions: {},
    };
    const day = new Date(2026, 2, 29);
    const start = Date.parse("2026-03-28T23:00:00Z");
    const end = Date.parse("2026-03-29T22:00:00Z");
    const spans = plannedSpans(plan, day, start, NO_HOLIDAYS, {}, start, end);
    // 06:00 CEST = 04:00Z although only 5 h of the day have passed since 01:00 CET
    expect(iso(spans.find((s) => s.v === 21 && s.from > start)?.from ?? 0)).toBe(
      "2026-03-29T04:00:00.000Z",
    );
    expect(iso(spans[spans.length - 1]?.to ?? 0)).toBe("2026-03-29T22:00:00.000Z");
  });
});

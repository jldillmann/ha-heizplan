import { describe, expect, it } from "vitest";
import {
  burnerSegments,
  burnerStats,
  burnerStatsText,
  hourTicks,
  pipeGeometry,
  roomLine,
  waterFlows,
  withLiveState,
} from "../../src/overview-data";
import { setTimeZone } from "../../src/time";
import type { CardState, HeatSource, RoomHeat } from "../../src/types";

const min = (n: number): number => n * 60000;
const row = (s: string, minute: number): { s: string; lu: number } => ({ s, lu: minute * 60 });

describe("burner timeline", () => {
  it("covers the window: state at the start, merged, unavailable as unknown", () => {
    expect(
      burnerSegments(
        [row("off", 0), row("on", 10), row("on", 12), row("unavailable", 20), row("off", 30)],
        0,
        min(60),
      ),
    ).toEqual([
      { from: 0, to: min(10), on: false },
      { from: min(10), to: min(20), on: true },
      { from: min(20), to: min(30), on: null },
      { from: min(30), to: min(60), on: false },
    ]);
  });

  it("is unknown before the first row and clamps older rows to the start", () => {
    expect(burnerSegments([], 0, min(5))).toEqual([{ from: 0, to: min(5), on: null }]);
    expect(burnerSegments([row("on", 2)], 0, min(5))[0]).toEqual({
      from: 0,
      to: min(2),
      on: null,
    });
    expect(burnerSegments([row("on", -30)], 0, min(5))).toEqual([
      { from: 0, to: min(5), on: true },
    ]);
  });

  it("appends the live state while the recorder lags behind", () => {
    const rows = [row("off", 0), row("on", 10)];
    const live = (state: string, minute: number): { state: string; last_changed: string } => ({
      state,
      last_changed: new Date(min(minute)).toISOString(),
    });
    expect(withLiveState(rows, live("off", 20))).toEqual([...rows, row("off", 20)]);
    expect(burnerSegments(withLiveState(rows, live("off", 20)), 0, min(30)).at(-1)).toEqual({
      from: min(20),
      to: min(30),
      on: false,
    });
    // already recorded, older or unknown: the history stays as it is
    expect(withLiveState(rows, live("on", 10))).toBe(rows);
    expect(withLiveState(rows, live("off", 5))).toBe(rows);
    expect(withLiveState(rows, undefined)).toBe(rows);
  });

  it("counts starts from off and averages only finished runs", () => {
    const segments = burnerSegments(
      [
        row("on", 0), // already running at the start: no start
        row("off", 5),
        row("on", 10),
        row("off", 16),
        row("unavailable", 20),
        row("on", 25), // after a gap: not known to be a start
        row("off", 30),
        row("on", 40),
        row("off", 52),
        row("on", 55), // still running: a start, no duration yet
      ],
      0,
      min(60),
    );
    expect(burnerStats(segments)).toEqual({ starts: 3, averageMinutes: 9 });
    expect(burnerStatsText(segments)).toBe("3 Starts · Ø 9 min");
    expect(burnerStatsText(burnerSegments([row("off", 0), row("on", 5)], 0, min(9)))).toBe(
      "1 Start",
    );
    expect(burnerStatsText(burnerSegments([row("off", 0)], 0, min(9)))).toBe("0 Starts");
  });

  it("marks every third hour of the Home Assistant zone", () => {
    setTimeZone("Europe/Berlin");
    const to = Date.parse("2026-12-10T06:30:00+01:00");
    expect(hourTicks(to - 12 * 3600000, to).map((t) => t.label)).toEqual([
      "21:00",
      "00:00",
      "03:00",
      "06:00",
    ]);
  });
});

describe("status line of a room", () => {
  const heat = (extra: Partial<RoomHeat> = {}): RoomHeat => ({
    current_temperature: 19,
    target_temperature: 21,
    demand: 0,
    heating: false,
    blocked_by: null,
    preset_temperatures: {},
    ...extra,
  });
  const now = Date.parse("2026-12-10T10:30:00Z");
  const line = (h: RoomHeat, extra: Partial<CardState> = {}): unknown =>
    roomLine(
      {
        heat: { "climate.a": h },
        windows_open: {},
        doors_open: {},
        thermostats_offline: {},
        ...extra,
      } as unknown as CardState,
      "climate.a",
      now,
    );

  it("says what happens", () => {
    expect(line(heat({ heating: true, demand: 1.8 }))).toEqual({
      tone: "heat",
      text: "heizt · 1,8 K",
    });
    expect(line(heat({ heating: true }))).toEqual({ tone: "heat", text: "heizt" });
    expect(line(heat())).toEqual({ tone: "ok", text: "Soll erreicht" });
    expect(line(heat({ demand: 0.3 }))).toEqual({ tone: "idle", text: "ruht · 0,3 K unter Soll" });
    expect(line(heat({ target_temperature: null }))).toEqual({ tone: "idle", text: "ruht" });
    expect(line(heat({ blocked_by: "no_call_for_heat" }))).toEqual({
      tone: "idle",
      text: "Sommerbetrieb",
    });
    expect(line(heat({ blocked_by: "neu" }))).toEqual({ tone: "idle", text: "neu" });
  });

  it("puts offline before open windows and doors before the heat", () => {
    const since = { "climate.a": "2026-12-10T10:24:00Z" };
    const heating = heat({ heating: true });
    expect(line(heating, { windows_open: since })).toEqual({
      tone: "open",
      text: "Fenster offen · seit 6 min",
    });
    expect(line(heating, { doors_open: since })).toEqual({
      tone: "open",
      text: "Tür offen · seit 6 min",
    });
    setTimeZone("UTC");
    expect(line(heating, { windows_open: since, thermostats_offline: since })).toEqual({
      tone: "offline",
      text: "offline seit 10:24",
    });
  });
});

describe("durations of open windows and doors", () => {
  it.each([
    [59, "seit 59 min"],
    [486, "seit 8 h 6 min"],
    [600, "seit 10 h"],
    [47 * 60, "seit 47 h"],
    [50 * 60, "seit 2 Tagen"],
  ])("%i minutes: %s", (minutes, text) => {
    const now = Date.parse("2026-12-10T12:00:00Z");
    const data = {
      thermostats_offline: {},
      windows_open: { "climate.a": new Date(now - minutes * 60000).toISOString() },
      doors_open: {},
      heat: {},
    } as unknown as Parameters<typeof roomLine>[0];
    expect(roomLine(data, "climate.a", now).text).toBe(`Fenster offen · ${text}`);
  });
});

describe("pipes", () => {
  const source = (pump: boolean | null, flame: boolean | null): HeatSource =>
    ({ values: { pump, flame } }) as unknown as HeatSource;

  it("move only while a room heats and, with a boiler, water is pumped", () => {
    expect(waterFlows(false, null)).toBe(false);
    expect(waterFlows(true, null)).toBe(true);
    expect(waterFlows(true, source(false, false))).toBe(false);
    expect(waterFlows(true, source(false, true))).toBe(false);
    expect(waterFlows(true, source(true, false))).toBe(true);
    // pump unknown: the burner tells
    expect(waterFlows(true, source(null, true))).toBe(true);
    expect(waterFlows(true, source(null, false))).toBe(false);
    expect(waterFlows(true, source(null, null))).toBe(false);
    // the pump runs on (run-on, block time): water moves though no room heats
    expect(waterFlows(false, source(true, false))).toBe(true);
    expect(waterFlows(false, source(false, true))).toBe(false);
  });

  const tile = (
    left: number,
    top: number,
  ): { left: number; top: number; width: number; height: number } => ({
    left,
    top,
    width: 300,
    height: 100,
  });

  it("run right of the boiler to every room", () => {
    const boiler = { left: 0, top: 100, width: 200, height: 200 };
    const pipes = pipeGeometry(boiler, [tile(500, 0), tile(500, 300)]);
    expect(pipes?.stacked).toBe(false);
    expect(pipes?.main).toEqual({ supply: "M200 170H422", ret: "M200 270H458" });
    expect(pipes?.rooms).toEqual([
      {
        bus: { supply: "M422 170V38", ret: "M458 270V66", before: [222, 258] },
        branch: { supply: "M422 38H500", ret: "M458 66H500", before: [354, 462] },
      },
      {
        bus: { supply: "M422 170V338", ret: "M458 270V366", before: [222, 258] },
        branch: { supply: "M422 338H500", ret: "M458 366H500", before: [390, 354] },
      },
    ]);
  });

  it("run down the left side of a narrow card", () => {
    const boiler = { left: 10, top: 0, width: 350, height: 140 };
    const pipes = pipeGeometry(boiler, [tile(56, 166), tile(56, 276)]);
    expect(pipes?.stacked).toBe(true);
    expect(pipes?.labels).toBeNull();
    expect(pipes?.main).toEqual({ supply: "M24 140V204", ret: "M38 140V228" });
    expect(pipes?.rooms[1]).toEqual({
      // the dashes go on from the main pipe through the bus into the branch
      bus: { supply: "M24 204V314", ret: "M38 228V338", before: [64, 88] },
      branch: { supply: "M24 314H56", ret: "M38 338H56", before: [174, 198] },
    });
  });

  it("are left out without rooms", () => {
    expect(pipeGeometry(tile(0, 0), [])).toBeNull();
  });
});

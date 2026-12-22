/**
 * Data of the Soll/Ist chart, mapped from the history of a climate entity:
 * attribute `temperature` = Soll (step line), `current_temperature` = Ist
 * (line), heating `hvac_action` = heating phases (bar). The part of today
 * that is still to come is drawn from the plan (dashed Soll). Pure, no DOM.
 */

import { isPreset } from "./format";
import { segments, type HolidayRule } from "./plan";
import type { HistoryRow } from "./stats-calc";
import { dayEnd, dayStart, instantAtWall, windowStart, isHeating } from "./stats-calc";
import { UNAVAILABLE_STATES, type RoomPlan } from "./types";

export type ChartRange = "today" | "7d";

export interface TimedValue {
  t: number;
  v: number;
}

export interface Span {
  from: number;
  to: number;
  /** Soll in °C of the span */
  v: number;
}

export interface ChartData {
  from: number;
  to: number;
  now: number;
  /** Soll as held values until the next change (past) */
  soll: Span[];
  /** Soll still to come, from the plan */
  planned: Span[];
  /** Ist; a new line starts after a gap (thermostat unavailable) */
  ist: TimedValue[][];
  /** heating phases [from, to] */
  heating: [number, number][];
  /** value range of everything drawn (without padding) */
  min: number;
  max: number;
}

/** Time window of a range: today or the last 6 days plus today (7 days), midnight to midnight in the HA zone. */
export function chartWindow(range: ChartRange, nowMs: number): { from: number; to: number } {
  return { from: range === "today" ? dayStart(nowMs) : windowStart(nowMs), to: dayEnd(nowMs) };
}

const rowTime = (row: HistoryRow): number =>
  row.lu !== undefined ? row.lu * 1000 : Date.parse(row.last_updated ?? row.last_changed ?? "");

const num = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
};

/** Cuts the part of [a, b] that lies in [from, to]; null if empty. */
function clip(a: number, b: number, from: number, to: number): [number, number] | null {
  const start = Math.max(a, from);
  const end = Math.min(b, to);
  return end > start ? [start, end] : null;
}

/**
 * Map history rows to chart series between `from` and `to`; the history is
 * cut at `now` (nothing is drawn for the future).
 */
export function mapHistory(
  rows: readonly HistoryRow[],
  from: number,
  to: number,
  now: number,
): Omit<ChartData, "planned" | "min" | "max"> {
  const end = Math.min(to, now);
  const soll: Span[] = [];
  const ist: TimedValue[][] = [];
  const heating: [number, number][] = [];

  let sollValue: number | null = null;
  let sollSince = 0;
  let heatingSince: number | null = null;
  let line: TimedValue[] = [];
  let target: unknown = null;
  let current: unknown = null;
  let action: unknown = null;

  const closeSoll = (at: number): void => {
    if (sollValue === null) return;
    const part = clip(sollSince, at, from, end);
    if (part) soll.push({ from: part[0], to: part[1], v: sollValue });
  };
  const closeHeating = (at: number): void => {
    if (heatingSince === null) return;
    const part = clip(heatingSince, at, from, end);
    if (part) heating.push(part);
    heatingSince = null;
  };
  const closeLine = (at: number): void => {
    const last = line[line.length - 1];
    if (last) {
      if (last.t < at) line.push({ t: at, v: last.v });
      ist.push(line);
    }
    line = [];
  };

  for (const row of rows) {
    const t = rowTime(row);
    if (Number.isNaN(t) || t > end) continue;
    const attributes = row.a ?? row.attributes ?? {};
    if ("temperature" in attributes) target = attributes.temperature;
    if ("current_temperature" in attributes) current = attributes.current_temperature;
    if ("hvac_action" in attributes) action = attributes.hvac_action;
    const state = row.s ?? row.state ?? "";
    const unavailable = UNAVAILABLE_STATES.includes(state);

    const nextSoll = unavailable ? null : num(target);
    if (nextSoll !== sollValue) {
      closeSoll(t);
      sollValue = nextSoll;
      sollSince = t;
    }
    const heatingNow = !unavailable && state !== "off" && isHeating(action);
    if (heatingNow && heatingSince === null) heatingSince = t;
    else if (!heatingNow) closeHeating(t);

    const ist_ = unavailable ? null : num(current);
    if (ist_ === null) closeLine(t);
    else if (t >= from) {
      if (line[line.length - 1]?.v !== ist_) line.push({ t, v: ist_ });
    } else {
      // before the window: only the value in force at its start counts
      line = [{ t: from, v: ist_ }];
    }
  }
  closeSoll(end);
  closeHeating(end);
  closeLine(end);
  return { from, to, now, soll, ist, heating };
}

/** Soll of the rest of the day (today's plan after `now`), preset slots at their temperature. */
export function plannedSpans(
  plan: RoomPlan | null,
  day: Date,
  dayStartMs: number,
  holidays: HolidayRule,
  presetTemps: Record<string, number>,
  now: number,
  to: number,
): Span[] {
  if (!plan) return [];
  const out: Span[] = [];
  for (const seg of segments(plan, day, holidays)) {
    const slot = seg.slot;
    if (!slot) continue;
    const v = isPreset(slot) ? presetTemps[slot.preset] : slot.temp;
    if (v === undefined) continue;
    const part = clip(
      instantAtWall(dayStartMs, seg.from),
      instantAtWall(dayStartMs, seg.to),
      now,
      to,
    );
    if (part) out.push({ from: part[0], to: part[1], v });
  }
  return out;
}

export function chartData(
  rows: readonly HistoryRow[],
  from: number,
  to: number,
  now: number,
  planned: Span[] = [],
): ChartData {
  const base = mapHistory(rows, from, to, now);
  const values = [
    ...base.soll.map((s) => s.v),
    ...planned.map((s) => s.v),
    ...base.ist.flatMap((l) => l.map((p) => p.v)),
  ];
  return {
    ...base,
    planned,
    min: values.length ? Math.min(...values) : 18,
    max: values.length ? Math.max(...values) : 22,
  };
}

/** Axis: padded integer limits and the label step (1 or 2 °C). */
export function yAxis(min: number, max: number): { lo: number; hi: number; ticks: number[] } {
  let lo = Math.floor(min - 0.5);
  let hi = Math.ceil(max + 0.5);
  if (hi - lo < 4) {
    const grow = 4 - (hi - lo);
    lo -= Math.floor(grow / 2);
    hi += Math.ceil(grow / 2);
  }
  const step = hi - lo > 8 ? 2 : 1;
  lo = Math.floor(lo / step) * step;
  hi = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi; v += step) ticks.push(v);
  return { lo, hi, ticks };
}

/** Value of a held series at `t` (null outside of it). */
export function valueAt(spans: readonly Span[], t: number): number | null {
  return spans.find((s) => t >= s.from && t < s.to)?.v ?? null;
}

/** Ist at `t`: the value of the latest point before it (null before the first one). */
export function istAt(lines: readonly TimedValue[][], t: number): number | null {
  for (const line of lines) {
    const first = line[0];
    const last = line[line.length - 1];
    if (!first || !last || t < first.t || t > last.t) continue;
    let value = first.v;
    for (const p of line) {
      if (p.t > t) break;
      value = p.v;
    }
    return value;
  }
  return null;
}

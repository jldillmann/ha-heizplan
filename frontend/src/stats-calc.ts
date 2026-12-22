/**
 * Heating statistics: time spent heating (see `isHeating`) per day of the last
 * 7 days, from the history websocket API (`history/history_during_period`).
 */

import type { HomeAssistant } from "./hass";
import { UNAVAILABLE_STATES } from "./types";
import { addDays, isoDate, toHA } from "./time";

/** A history row, compressed (`s`, `a`, `lu`) or full form. */
export interface HistoryRow {
  s?: string;
  state?: string;
  a?: Record<string, unknown>;
  attributes?: Record<string, unknown>;
  lu?: number;
  last_updated?: string;
  last_changed?: string;
}

export interface Stats {
  /** ISO date -> milliseconds heating */
  days: Record<string, number>;
  rows: number;
}

export const DAY = 86400000;
const HOUR = 3600000;

const msSinceMidnight = (wall: Date): number =>
  ((wall.getHours() * 60 + wall.getMinutes()) * 60 + wall.getSeconds()) * 1000;

/** Local midnight of the day of `nowMs` (DST-safe: the day may be 23 or 25 h long). */
export function dayStart(nowMs: number): number {
  let t = nowMs - msSinceMidnight(toHA(nowMs));
  for (let i = 0; i < 2; i++) {
    const wall = toHA(t);
    let minutes = wall.getHours() * 60 + wall.getMinutes();
    if (minutes === 0 && wall.getSeconds() === 0) break;
    if (minutes > 720) minutes -= 1440;
    t -= minutes * 60000;
  }
  return t;
}

/** Start of the 7-day window: local midnight 6 days before `nowMs`. */
export function windowStart(nowMs: number): number {
  // 6 days back, then +2 h so that a 23/25 h day in between cannot land on the wrong date
  return dayStart(dayStart(nowMs) - 6 * DAY + 2 * HOUR);
}

/** Local midnight that ends the day of `nowMs` (the day is 23 or 25 h long when the clock changes). */
export const dayEnd = (nowMs: number): number => dayStart(dayStart(nowMs) + DAY + 2 * HOUR);

/**
 * The instant at which the wall clock of the day that starts at `dayStartMs`
 * shows `minutes` since midnight (DST-safe; 1440 = the next midnight).
 */
export function instantAtWall(dayStartMs: number, minutes: number): number {
  if (minutes >= 1440) return dayEnd(dayStartMs);
  let t = dayStartMs + minutes * 60000;
  for (let i = 0; i < 2; i++) {
    const wall = toHA(t);
    const diff = minutes - (wall.getHours() * 60 + wall.getMinutes());
    if (diff === 0) break;
    t += diff * 60000;
  }
  return t;
}

/** `hvac_action` values of a thermostat that heats now (`engine.HEATING_ACTIONS`). */
export const isHeating = (action: unknown): boolean =>
  action === "heating" || action === "preheating";

/** Heating milliseconds per local day between `startMs` and `endMs`. */
export function heatingPerDay(rows: readonly HistoryRow[], startMs: number, endMs: number): Stats {
  const days: Record<string, number> = {};
  const add = (from: number, to: number): void => {
    let a = Math.max(from, startMs);
    while (a < to) {
      // the real length of the day: 23 or 25 h when the clock changes
      const e = Math.min(to, Math.max(dayEnd(a), a + 1000));
      const key = isoDate(toHA(a));
      days[key] = (days[key] ?? 0) + (e - a);
      a = e;
    }
  };
  let previous: number | null = null;
  let previousHeating = false;
  let action: unknown = null;
  for (const row of rows) {
    const t =
      row.lu !== undefined ? row.lu * 1000 : Date.parse(row.last_updated ?? row.last_changed ?? "");
    const attributes = row.a ?? row.attributes;
    if (attributes && "hvac_action" in attributes) action = attributes.hvac_action;
    const state = row.s ?? row.state ?? "";
    const heating = isHeating(action) && !UNAVAILABLE_STATES.includes(state) && state !== "off";
    if (previous !== null && previousHeating) add(previous, t);
    previous = t;
    previousHeating = heating;
  }
  if (previous !== null && previousHeating) add(previous, endMs);
  return { days, rows: rows.length };
}

/** The last 7 local days (oldest first) and their heating time. */
export function lastSevenDays(stats: Stats, today: Date): { date: Date; ms: number }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    return { date, ms: stats.days[isoDate(date)] ?? 0 };
  });
}

const KEPT_ATTRIBUTES = ["temperature", "current_temperature", "hvac_action"] as const;

/**
 * Keep what the statistics and the chart read: time, state and the three
 * attributes (the raw rows carry every attribute of the thermostat).
 */
function slimRows(raw: readonly HistoryRow[]): HistoryRow[] {
  return raw.map((row) => {
    const source = row.a ?? row.attributes ?? {};
    const a: Record<string, unknown> = {};
    for (const key of KEPT_ATTRIBUTES) if (key in source) a[key] = source[key];
    const lu = row.lu ?? Date.parse(row.last_updated ?? row.last_changed ?? "") / 1000;
    return { lu, s: row.s ?? row.state ?? "", a };
  });
}

/** The history of one climate entity: today ("today") or the last 7 days, slimmed. */
export async function loadHistory(
  hass: HomeAssistant,
  entityId: string,
  nowMs: number,
  range: "today" | "7d",
): Promise<{ rows: HistoryRow[]; start: number }> {
  const start = range === "7d" ? windowStart(nowMs) : dayStart(nowMs);
  const result = await hass.callWS<Record<string, HistoryRow[] | undefined>>({
    type: "history/history_during_period",
    start_time: new Date(start).toISOString(),
    end_time: new Date(nowMs).toISOString(),
    entity_ids: [entityId],
    minimal_response: false,
    no_attributes: false,
    significant_changes_only: false,
  });
  return { rows: slimRows(result[entityId] ?? []), start };
}

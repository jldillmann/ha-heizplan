/**
 * Heating statistics: time with `hvac_action = heating` per day of the last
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
  /** the history rows the numbers come from (the chart draws them) */
  history: HistoryRow[];
}

export const DAY = 86400000;

const msSinceMidnight = (wall: Date): number =>
  ((wall.getHours() * 60 + wall.getMinutes()) * 60 + wall.getSeconds()) * 1000;

/** Local midnight of the day of `nowMs`. */
export const dayStart = (nowMs: number): number => nowMs - msSinceMidnight(toHA(nowMs));

/** Start of the 7-day window: local midnight 6 days before `nowMs`. */
export function windowStart(nowMs: number): number {
  return dayStart(nowMs) - 6 * DAY;
}

/** Heating milliseconds per local day between `startMs` and `endMs`. */
export function heatingPerDay(rows: readonly HistoryRow[], startMs: number, endMs: number): Stats {
  const days: Record<string, number> = {};
  const add = (from: number, to: number): void => {
    let a = Math.max(from, startMs);
    while (a < to) {
      const wall = toHA(a);
      const untilMidnight = DAY - msSinceMidnight(wall);
      const e = Math.min(to, a + Math.max(untilMidnight, 1000));
      const key = isoDate(wall);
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
    const heating = action === "heating" && !UNAVAILABLE_STATES.includes(state) && state !== "off";
    if (previous !== null && previousHeating) add(previous, t);
    previous = t;
    previousHeating = heating;
  }
  if (previous !== null && previousHeating) add(previous, endMs);
  return { days, rows: rows.length, history: [...rows] };
}

/** The last 7 local days (oldest first) and their heating time. */
export function lastSevenDays(stats: Stats, today: Date): { date: Date; ms: number }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    return { date, ms: stats.days[isoDate(date)] ?? 0 };
  });
}

export async function loadStats(
  hass: HomeAssistant,
  entityId: string,
  nowMs: number,
): Promise<Stats> {
  const start = windowStart(nowMs);
  const result = await hass.callWS<Record<string, HistoryRow[] | undefined>>({
    type: "history/history_during_period",
    start_time: new Date(start).toISOString(),
    end_time: new Date(nowMs).toISOString(),
    entity_ids: [entityId],
    minimal_response: false,
    no_attributes: false,
    significant_changes_only: false,
  });
  return heatingPerDay(result[entityId] ?? [], start, nowMs);
}

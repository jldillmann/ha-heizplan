/**
 * Plan logic of the card: which slots apply on a date, timeline segments,
 * current and next slot, absences. Pure functions (dates are wall-clock
 * dates in the Home Assistant time zone, see time.ts).
 *
 * The integration decides what is actually set (engine.py); the card uses
 * the same rules to draw the plan: exception > holiday (plan of the
 * configured weekday) > weekday; the last slot of an earlier day carries over.
 */

import { addDays, isoDate, localStamp, toMin } from "./time";
import { weekday } from "./time";
import type { Absence, RoomPlan, Slot } from "./types";

export interface HolidayRule {
  /** ISO date -> name */
  dates: ReadonlyMap<string, string>;
  /** plan used on holidays (0 = Monday); null = holidays switched off */
  weekday: number | null;
}

export const NO_HOLIDAYS: HolidayRule = { dates: new Map(), weekday: null };

interface Segment {
  from: number; // minutes since midnight
  to: number;
  slot: Slot | null;
}

export const clone = <T>(value: T): T => structuredClone(value);

export function defaultPlan(): RoomPlan {
  return {
    enabled: true,
    days: Array.from({ length: 7 }, (_, i) =>
      i < 5
        ? [
            { t: "06:00", temp: 21 },
            { t: "08:30", temp: 18 },
            { t: "16:30", temp: 21 },
            { t: "22:00", temp: 17 },
          ]
        : [
            { t: "08:00", temp: 21 },
            { t: "23:00", temp: 17 },
          ],
    ),
    exceptions: {},
  };
}

export const sortSlots = (slots: Slot[]): Slot[] => slots.sort((a, b) => a.t.localeCompare(b.t));

/** Valid slots only, "HH:MM", sorted. */
export function normSlots(raw: unknown): Slot[] {
  if (!Array.isArray(raw)) return [];
  const out: Slot[] = [];
  for (const item of raw as Record<string, unknown>[]) {
    const t = typeof item.t === "string" ? item.t.slice(0, 5) : "";
    if (!/^\d\d:\d\d$/.test(t)) continue;
    if (typeof item.preset === "string" && item.preset) out.push({ t, preset: item.preset });
    else if (item.temp !== null && item.temp !== undefined && !Number.isNaN(Number(item.temp)))
      out.push({ t, temp: Number(item.temp) });
  }
  return sortSlots(out);
}

/** Plan for editing and saving: 7 valid days, exceptions from `today` on. */
export function normPlan(plan: RoomPlan | null | undefined, today: Date): RoomPlan {
  const base = plan ?? defaultPlan();
  const days = Array.isArray(base.days) && base.days.length === 7 ? base.days : defaultPlan().days;
  const first = isoDate(today);
  const exceptions: Record<string, Slot[]> = {};
  for (const [key, slots] of Object.entries(base.exceptions).sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    if (key >= first) exceptions[key] = normSlots(slots);
  }
  return { enabled: base.enabled, days: days.map(normSlots), exceptions };
}

/** The plan a draft started from; `stored`: the room had a plan then. */
export interface PlanBase {
  plan: RoomPlan;
  stored: boolean;
}

/**
 * Three-way merge of a draft (`mine`) with the plan stored now (`theirs`), per part (enabled,
 * each weekday, each date exception): a part not changed in the draft takes the stored value.
 * `conflict`: a part was changed on both sides (or the plan was deleted); the draft wins then.
 */
export function mergePlan(
  base: PlanBase,
  mine: RoomPlan,
  theirs: RoomPlan | null,
  today: Date,
): { plan: RoomPlan; conflict: boolean } {
  const m = normPlan(mine, today);
  if (!theirs && base.stored) return { plan: m, conflict: true };
  const b = normPlan(base.plan, today);
  const t = theirs ? normPlan(theirs, today) : b;
  let conflict = false;
  const same = (x: unknown, y: unknown): boolean => JSON.stringify(x) === JSON.stringify(y);
  const part = <T>(before: T, draft: T, stored: T): T => {
    if (same(draft, before)) return stored;
    if (!same(stored, before) && !same(stored, draft)) conflict = true;
    return draft;
  };
  const enabled = part(b.enabled, m.enabled, t.enabled);
  const days = m.days.map((day, i) => part(b.days[i], day, t.days[i]) ?? day);
  const exceptions: Record<string, Slot[]> = {};
  const dates = Object.keys({ ...b.exceptions, ...m.exceptions, ...t.exceptions }).sort();
  for (const date of dates) {
    const slots = part(b.exceptions[date], m.exceptions[date], t.exceptions[date]);
    if (slots) exceptions[date] = slots;
  }
  return { plan: { enabled, days, exceptions }, conflict };
}

export function isHoliday(date: Date, holidays: HolidayRule): boolean {
  return holidays.weekday !== null && holidays.dates.has(isoDate(date));
}

/** Name of the holiday on `date` (only while holidays are switched on). */
export function holidayName(date: Date, holidays: HolidayRule): string | null {
  return isHoliday(date, holidays) ? (holidays.dates.get(isoDate(date)) ?? null) : null;
}

/** Slots of the weekday (or the holiday plan) of `date`, ignoring exceptions. */
export function baseSlots(plan: RoomPlan, date: Date, holidays: HolidayRule): Slot[] {
  const day = isHoliday(date, holidays) ? (holidays.weekday as number) : weekday(date);
  return plan.days[day] ?? [];
}

export function slotsOn(plan: RoomPlan, date: Date, holidays: HolidayRule): Slot[] {
  return plan.exceptions[isoDate(date)] ?? baseSlots(plan, date, holidays);
}

/** Last slot before `date` (look back up to 7 days). */
function carryOver(plan: RoomPlan, date: Date, holidays: HolidayRule): Slot | null {
  for (let i = 1; i <= 7; i++) {
    const slots = slotsOn(plan, addDays(date, -i), holidays);
    const last = slots[slots.length - 1];
    if (last) return last;
  }
  return null;
}

/** Segments of a day for the timeline. */
export function segments(plan: RoomPlan, date: Date, holidays: HolidayRule): Segment[] {
  const out: Segment[] = [];
  let start = 0;
  let current = carryOver(plan, date, holidays);
  for (const slot of slotsOn(plan, date, holidays)) {
    const m = toMin(slot.t);
    if (m > start) out.push({ from: start, to: m, slot: current });
    start = Math.max(start, m);
    current = slot;
  }
  out.push({ from: start, to: 1440, slot: current });
  return out.filter((s) => s.to > s.from);
}

/* ---------- planned absences ---------- */

/** Absences not over yet, by start. */
export function upcomingAbsences(absences: readonly Absence[], now: Date): Absence[] {
  const stamp = localStamp(now);
  return absences.filter((a) => a.end > stamp).sort((a, b) => a.start.localeCompare(b.start));
}

export function runningAbsence(absences: readonly Absence[], now: Date): Absence | null {
  const stamp = localStamp(now);
  return absences.find((a) => a.start <= stamp && stamp < a.end) ?? null;
}

export const absenceTemp = (absence: Absence, entityId: string): number =>
  absence.temps[entityId] ?? absence.temp;

/** Part of `date` covered by the absence, in minutes; null if none. */
export function absenceOnDay(absence: Absence, date: Date): { from: number; to: number } | null {
  const dayStart = `${isoDate(date)}T00:00`;
  const dayEnd = `${isoDate(addDays(date, 1))}T00:00`;
  if (!(absence.start < dayEnd && absence.end > dayStart)) return null;
  const from = absence.start > dayStart ? toMin(absence.start.slice(11)) : 0;
  const to = absence.end < dayEnd ? toMin(absence.end.slice(11)) : 1440;
  return to > from ? { from, to } : null;
}

/** Entities of a room order: `order` first, the rest by name. */
export function sortByOrder(
  entityIds: string[],
  order: readonly string[],
  name: (entityId: string) => string,
): string[] {
  const rank = (e: string): number => {
    const i = order.indexOf(e);
    return i < 0 ? Number.MAX_SAFE_INTEGER : i;
  };
  return [...entityIds].sort((a, b) => rank(a) - rank(b) || name(a).localeCompare(name(b), "de"));
}

/** Move `entityId` by `delta` places, or to the top with "top". */
export function moveInOrder(
  list: readonly string[],
  entityId: string,
  delta: number | "top",
): string[] {
  const out = [...list];
  const i = out.indexOf(entityId);
  const j = delta === "top" ? 0 : i + delta;
  if (i < 0 || j < 0 || j >= out.length || i === j) return out;
  out.splice(i, 1);
  out.splice(j, 0, entityId);
  return out;
}

/** Move `entityId` to position `index` (e.g. by dragging). */
export function moveToIndex(list: readonly string[], entityId: string, index: number): string[] {
  const out = [...list];
  const i = out.indexOf(entityId);
  const j = Math.max(0, Math.min(out.length - 1, index));
  if (i < 0 || i === j) return out;
  out.splice(i, 1);
  out.splice(j, 0, entityId);
  return out;
}

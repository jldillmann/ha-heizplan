/**
 * Rows of the read-only week view: always Monday to Sunday; each row shows
 * the NEXT occurrence of its weekday (today for today's weekday, otherwise
 * the date within the next 6 days, so past weekdays show next week's date
 * with its holiday or exception). Pure, no DOM.
 */

import { fmt, slotLabel } from "./format";
import { absenceTemp, holidayName, segments, type HolidayRule } from "./plan";
import { DAYS, DAYS_LONG, dShort, dateForWeekday, fromMin, isoDate, weekday } from "./time";
import type { Absence, RoomPlan } from "./types";

export interface WeekRow {
  /** weekday, 0 = Monday */
  day: number;
  /** next occurrence of the weekday (today included) */
  date: Date;
  key: string;
  isToday: boolean;
  holiday: string | null;
  /** a one-off exception exists for this date */
  exception: boolean;
}

export function weekRows(today: Date, plan: RoomPlan, holidays: HolidayRule): WeekRow[] {
  const current = weekday(today);
  return DAYS.map((_, day) => {
    const date = dateForWeekday(day, today);
    const key = isoDate(date);
    return {
      day,
      date,
      key,
      isToday: day === current,
      holiday: holidayName(date, holidays),
      exception: plan.exceptions[key] !== undefined,
    };
  });
}

/** Details shown on hover or tap: "Fr 25.12. · 1. Weihnachtstag · gilt Plan wie Sonntag". */
export function rowTooltip(row: WeekRow, holidays: HolidayRule): string {
  const parts = [`${DAYS[row.day]} ${dShort(row.date)}`];
  if (row.holiday) {
    parts.push(row.holiday);
    if (!row.exception && holidays.weekday !== null)
      parts.push(`gilt Plan wie ${DAYS_LONG[holidays.weekday]}`);
  }
  if (row.exception) parts.push("einmalig angepasst");
  return parts.join(" · ");
}

/**
 * What is planned at `minute` of the row's day: "06:00–08:30 · 21,0°" or, under
 * a planned absence, "Skiurlaub · 16,0 °C (geplante Abwesenheit)". `absences`:
 * the absences that really apply on the day (see `effectiveAbsences`).
 */
export function segmentInfo(
  row: WeekRow,
  plan: RoomPlan,
  holidays: HolidayRule,
  presetTemps: Record<string, number>,
  absences: readonly { absence: Absence; part: { from: number; to: number } }[],
  entityId: string,
  minute: number,
): string | null {
  for (const { absence, part } of absences) {
    if (minute >= part.from && minute < part.to) {
      const temp = `${fmt(absenceTemp(absence, entityId))} °C`;
      return absence.name
        ? `${absence.name} · ${temp} (geplante Abwesenheit)`
        : `Geplante Abwesenheit · ${temp}`;
    }
  }
  const seg = segments(plan, row.date, holidays).find((s) => minute >= s.from && minute < s.to);
  if (!seg) return null;
  const end = seg.to === 1440 ? "24:00" : fromMin(seg.to);
  return `${fromMin(seg.from)}–${end} · ${slotLabel(seg.slot, presetTemps)}`;
}

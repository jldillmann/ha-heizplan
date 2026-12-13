import { describe, expect, it } from "vitest";
import type { HolidayRule } from "../../src/plan";
import { rowTooltip, segmentInfo, weekRows } from "../../src/week-rows";
import type { RoomPlan } from "../../src/types";

const HOLIDAYS: HolidayRule = {
  dates: new Map([
    ["2026-12-25", "1. Weihnachtstag"],
    ["2026-12-26", "2. Weihnachtstag"],
  ]),
  weekday: 6,
};
const PLAN: RoomPlan = {
  enabled: true,
  days: Array.from({ length: 7 }, () => []),
  exceptions: {
    "2026-12-15": [{ t: "07:00", temp: 22 }],
    "2026-12-25": [{ t: "09:00", temp: 20 }],
  },
};
// Thursday 10 Dec 2026
const THURSDAY = new Date(2026, 11, 10, 10, 30);

describe("weekRows", () => {
  const rows = weekRows(THURSDAY, PLAN, HOLIDAYS);

  it("always lists Monday to Sunday", () => {
    expect(rows.map((r) => r.day)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it("shows the next occurrence of each weekday: today for today, next week for past days", () => {
    expect(rows.map((r) => r.key)).toEqual([
      "2026-12-14", // Mo: already past this week -> next Monday
      "2026-12-15",
      "2026-12-16",
      "2026-12-10", // Do: today
      "2026-12-11",
      "2026-12-12",
      "2026-12-13",
    ]);
    expect(rows.filter((r) => r.isToday).map((r) => r.day)).toEqual([3]);
  });

  it("takes exceptions and holidays of that date, also in next week", () => {
    expect(rows[1]?.exception).toBe(true);
    expect(rows[0]?.exception).toBe(false);
    const christmasWeek = weekRows(new Date(2026, 11, 23), PLAN, HOLIDAYS);
    const friday = christmasWeek[4];
    expect(friday?.key).toBe("2026-12-25");
    expect(friday?.holiday).toBe("1. Weihnachtstag");
    expect(friday?.exception).toBe(true);
    expect(christmasWeek[5]?.holiday).toBe("2. Weihnachtstag");
  });

  it("ignores holidays when they are switched off", () => {
    const off = weekRows(new Date(2026, 11, 23), PLAN, { dates: HOLIDAYS.dates, weekday: null });
    expect(off[4]?.holiday).toBeNull();
  });

  it("starts on the same day on a Monday and on a Sunday", () => {
    expect(weekRows(new Date(2026, 11, 14), PLAN, HOLIDAYS)[0]?.key).toBe("2026-12-14");
    const sunday = weekRows(new Date(2026, 11, 13), PLAN, HOLIDAYS);
    expect(sunday[6]?.isToday).toBe(true);
    expect(sunday[0]?.key).toBe("2026-12-14");
  });
});

describe("rowTooltip", () => {
  const christmas = weekRows(new Date(2026, 11, 23), { ...PLAN, exceptions: {} }, HOLIDAYS);
  it("names the holiday and the plan that applies", () => {
    expect(rowTooltip(christmas[4] as never, HOLIDAYS)).toBe(
      "Fr 25.12. · 1. Weihnachtstag · gilt Plan wie Sonntag",
    );
  });
  it("marks a one-off exception", () => {
    const rows = weekRows(THURSDAY, PLAN, HOLIDAYS);
    expect(rowTooltip(rows[1] as never, HOLIDAYS)).toBe("Di 15.12. · einmalig angepasst");
  });
  it("shows only the date for a normal day", () => {
    expect(rowTooltip(weekRows(THURSDAY, PLAN, HOLIDAYS)[3] as never, HOLIDAYS)).toBe("Do 10.12.");
  });
});

describe("segmentInfo", () => {
  const plan: RoomPlan = {
    enabled: true,
    days: Array.from({ length: 7 }, () => [
      { t: "06:00", temp: 21 },
      { t: "22:00", preset: "sleep" },
    ]),
    exceptions: {},
  };
  const absence = {
    id: "a",
    name: "Skiurlaub",
    start: "2026-12-14T08:00",
    end: "2026-12-14T18:00",
    temp: 16,
    temps: {},
  };
  const monday = weekRows(THURSDAY, plan, HOLIDAYS)[0];
  if (!monday) throw new Error("no row");
  const parts = [{ absence, part: { from: 8 * 60, to: 18 * 60 } }];
  const info = (minute: number, absences = parts): string | null =>
    segmentInfo(monday, plan, HOLIDAYS, { sleep: 17 }, absences, "climate.a", minute);

  it("names the segment under the pointer", () => {
    expect(info(60 * 6 + 30, [])).toBe("06:00–22:00 · 21,0°");
    expect(info(60 * 23, [])).toBe("22:00–24:00 · Schlafen 17,0°");
    expect(info(60 * 3, [])).toBe("00:00–06:00 · Schlafen 17,0°");
  });

  it("names the planned absence where it covers the plan", () => {
    expect(info(60 * 10)).toBe("Skiurlaub · 16,0 °C (geplante Abwesenheit)");
    // after 18:00 the plan applies again
    expect(info(60 * 20)).toBe("06:00–22:00 · 21,0°");
  });
});

import { describe, expect, it } from "vitest";
import {
  absenceOnDay,
  absenceTemp,
  defaultPlan,
  holidayName,
  moveInOrder,
  normPlan,
  normSlots,
  nowAndNext,
  NO_HOLIDAYS,
  runningAbsence,
  segments,
  slotsOn,
  sortByOrder,
  upcomingAbsences,
  type HolidayRule,
} from "../../src/plan";
import type { Absence, RoomPlan } from "../../src/types";

const THURSDAY = new Date(2026, 11, 10);

function plan(): RoomPlan {
  const p = defaultPlan();
  p.exceptions["2026-12-24"] = [{ t: "07:00", temp: 22 }];
  return p;
}

describe("slots of a day", () => {
  it("uses exception > holiday > weekday", () => {
    const holidays: HolidayRule = {
      dates: new Map([
        ["2026-12-25", "1. Weihnachtstag"],
        ["2026-12-24", "Heiligabend"],
      ]),
      weekday: 6,
    };
    const p = plan();
    expect(slotsOn(p, new Date(2026, 11, 24), holidays)).toEqual([{ t: "07:00", temp: 22 }]);
    expect(slotsOn(p, new Date(2026, 11, 25), holidays)).toEqual(p.days[6]);
    expect(slotsOn(p, new Date(2026, 11, 25), NO_HOLIDAYS)).toEqual(p.days[4]);
    expect(slotsOn(p, new Date(2026, 11, 25), { ...holidays, weekday: null })).toEqual(p.days[4]);
    expect(holidayName(new Date(2026, 11, 25), holidays)).toBe("1. Weihnachtstag");
    expect(holidayName(new Date(2026, 11, 25), { ...holidays, weekday: null })).toBeNull();
    expect(holidayName(new Date(2026, 11, 27), holidays)).toBeNull();
  });

  it("builds segments carrying the last slot of the previous day", () => {
    const segs = segments(plan(), THURSDAY, NO_HOLIDAYS);
    expect(segs.map((s) => [s.from, s.to])).toEqual([
      [0, 360],
      [360, 510],
      [510, 990],
      [990, 1320],
      [1320, 1440],
    ]);
    expect(segs[0]?.slot).toEqual({ t: "22:00", temp: 17 });
  });

  it("carries over an empty exception and handles a plan without slots", () => {
    const p = plan();
    p.exceptions["2026-12-10"] = [];
    expect(segments(p, THURSDAY, NO_HOLIDAYS)).toEqual([
      { from: 0, to: 1440, slot: { t: "22:00", temp: 17 } },
    ]);
    const empty: RoomPlan = {
      enabled: true,
      days: Array.from({ length: 7 }, () => []),
      exceptions: {},
    };
    expect(segments(empty, THURSDAY, NO_HOLIDAYS)).toEqual([{ from: 0, to: 1440, slot: null }]);
    expect(nowAndNext(empty, THURSDAY, NO_HOLIDAYS)).toEqual({
      current: null,
      next: null,
      nextDay: 0,
    });
  });

  it("finds the current and next slot, also on a later day", () => {
    const now = new Date(2026, 11, 10, 7, 0);
    expect(nowAndNext(plan(), now, NO_HOLIDAYS)).toEqual({
      current: { t: "06:00", temp: 21 },
      next: { t: "08:30", temp: 18 },
      nextDay: 0,
    });
    const late = new Date(2026, 11, 11, 23, 0); // Friday 23:00
    expect(nowAndNext(plan(), late, NO_HOLIDAYS)).toMatchObject({
      next: { t: "08:00" },
      nextDay: 1,
    });
  });
});

describe("normalising", () => {
  it("drops invalid slots, sorts and removes past exceptions", () => {
    expect(
      normSlots([
        { t: "22:00:00", temp: "17" },
        { t: "6:00", temp: 1 },
        { t: "06:00", preset: "eco" },
        { t: "07:00" },
      ]),
    ).toEqual([
      { t: "06:00", preset: "eco" },
      { t: "22:00", temp: 17 },
    ]);
    expect(normSlots("x")).toEqual([]);
    const p = plan();
    p.exceptions["2026-12-01"] = [];
    const n = normPlan(p, THURSDAY);
    expect(Object.keys(n.exceptions)).toEqual(["2026-12-24"]);
    expect(normPlan(null, THURSDAY).days).toHaveLength(7);
    expect(normPlan({ ...p, days: [] }, THURSDAY).days).toHaveLength(7);
  });
});

describe("absences", () => {
  const absence: Absence = {
    id: "a",
    name: "",
    start: "2026-12-10T08:00",
    end: "2026-12-12T18:00",
    temp: 16,
    temps: { "climate.bad": 19 },
  };

  it("finds running and upcoming absences", () => {
    const old = { ...absence, id: "old", end: "2026-12-01T00:00" };
    const later = { ...absence, id: "b", start: "2027-01-01T00:00", end: "2027-01-02T00:00" };
    expect(
      upcomingAbsences([later, old, absence], new Date(2026, 11, 10, 7)).map((a) => a.id),
    ).toEqual(["a", "b"]);
    expect(runningAbsence([absence], new Date(2026, 11, 10, 7))).toBeNull();
    expect(runningAbsence([absence], new Date(2026, 11, 10, 8))?.id).toBe("a");
    expect(absenceTemp(absence, "climate.bad")).toBe(19);
    expect(absenceTemp(absence, "climate.wohnzimmer")).toBe(16);
  });

  it("covers parts of days", () => {
    expect(absenceOnDay(absence, THURSDAY)).toEqual({ from: 480, to: 1440 });
    expect(absenceOnDay(absence, new Date(2026, 11, 11))).toEqual({ from: 0, to: 1440 });
    expect(absenceOnDay(absence, new Date(2026, 11, 12))).toEqual({ from: 0, to: 1080 });
    expect(absenceOnDay(absence, new Date(2026, 11, 13))).toBeNull();
    expect(absenceOnDay({ ...absence, end: "2026-12-10T08:00" }, THURSDAY)).toBeNull();
  });
});

describe("room order", () => {
  it("sorts by order, then by name", () => {
    const names: Record<string, string> = { a: "Bad", b: "Arbeitszimmer", c: "Wohnzimmer" };
    expect(sortByOrder(["a", "b", "c"], ["c"], (e) => names[e] ?? e)).toEqual(["c", "b", "a"]);
  });

  it("moves entries", () => {
    expect(moveInOrder(["a", "b", "c"], "c", "top")).toEqual(["c", "a", "b"]);
    expect(moveInOrder(["a", "b", "c"], "a", 1)).toEqual(["b", "a", "c"]);
    expect(moveInOrder(["a", "b", "c"], "a", -1)).toEqual(["a", "b", "c"]);
    expect(moveInOrder(["a"], "x", 1)).toEqual(["a"]);
  });
});

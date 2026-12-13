/**
 * The card's slot rules (plan.ts) answer like the engine: test/fixtures/plan-vectors.json
 * is written by tests/engine/test_plan_vectors.py with the engine's active slot at local
 * times (holiday, exceptions, carry-over across midnight, both DST days, slot starts and
 * one second before them).
 */
import { describe, expect, it } from "vitest";
import vectors from "../fixtures/plan-vectors.json";
import { segments, type HolidayRule } from "../../src/plan";
import { fromIso, toMin } from "../../src/time";
import type { RoomPlan, Slot } from "../../src/types";

const plan = vectors.plan as unknown as RoomPlan;
const holidays: HolidayRule = {
  dates: new Map(Object.entries(vectors.holidays)),
  weekday: vectors.holiday_weekday,
};

const target = (slot: Slot | null): { preset: string } | { temp: number } | null => {
  if (!slot) return null;
  return "temp" in slot ? { temp: slot.temp } : { preset: slot.preset };
};

describe("segments() match the engine's active slot", () => {
  it.each(vectors.probes.map((p) => [p.date, p.time, p] as const))("%s %s", (_d, _t, probe) => {
    const minute = toMin(probe.time.slice(0, 5)); // the card draws whole minutes
    const seg = segments(plan, fromIso(probe.date), holidays).find(
      (s) => s.from <= minute && minute < s.to,
    );
    expect(target(seg?.slot ?? null)).toEqual(probe.slot);
  });
});

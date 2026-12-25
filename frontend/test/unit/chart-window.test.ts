import { describe, expect, it } from "vitest";
import {
  bucketSize,
  clampWindow,
  panWindow,
  pinchWindow,
  selectWindow,
  tickStep,
  timeTicks,
  valueRange,
  zoomWindow,
} from "../../src/chart-window";

const MIN = 60000;
const HOUR = 60 * MIN;
const at = (from: number, to: number) => ({ from: from * MIN, to: to * MIN });
const day = at(0, 240);

describe("time window of the curve", () => {
  it("stays inside the loaded range and at least 10 minutes long", () => {
    expect(clampWindow(at(-30, 30), day)).toEqual(at(0, 60));
    expect(clampWindow(at(230, 290), day)).toEqual(at(180, 240));
    expect(clampWindow(at(100, 101), day)).toEqual(at(100, 110));
    expect(clampWindow(at(-100, 500), day)).toEqual(day);
  });

  it("zooms around the middle, but keeps the end at now", () => {
    expect(zoomWindow(day, 0.5, day)).toEqual(at(120, 240));
    expect(zoomWindow(at(60, 180), 0.5, day)).toEqual(at(90, 150));
    expect(zoomWindow(at(60, 180), 2, day)).toEqual(day);
    // now has moved on by a few seconds since
    expect(zoomWindow(at(180, 239.5), 0.5, day)).toEqual(at(210.25, 240));
    expect(zoomWindow(at(0, 12), 0.5, day)).toEqual(at(1, 11));
  });

  it("zooms around a time, which keeps its place", () => {
    const win = zoomWindow(at(0, 200), 0.5, day, 50 * MIN);
    expect(win).toEqual(at(25, 125));
  });

  it("pans and selects", () => {
    expect(panWindow(at(60, 120), -30 * MIN, day)).toEqual(at(30, 90));
    expect(panWindow(at(60, 120), 500 * MIN, day)).toEqual(at(180, 240));
    expect(selectWindow(150 * MIN, 90 * MIN, day)).toEqual(at(90, 150));
    expect(selectWindow(100 * MIN, 102 * MIN, day)).toEqual(at(96, 106));
    expect(selectWindow(239 * MIN, 240 * MIN, day)).toEqual(at(230, 240));
  });

  it("follows two fingers: spreading zooms, moving both pans", () => {
    const win = at(60, 180);
    expect(pinchWindow(win, [0.25, 0.75], [0, 1], day)).toEqual(at(90, 150));
    expect(pinchWindow(win, [0.25, 0.75], [0.5, 1], day)).toEqual(at(30, 150));
    expect(pinchWindow(win, [0.25, 0.75], [0.45, 0.55], day)).toEqual(day);
    // fingers above each other do not blow the factor up
    expect(pinchWindow(win, [0.5, 0.5], [0.5, 0.5], day)).toEqual(win);
  });

  it("averages in finer buckets when zoomed in", () => {
    expect([1, 2, 4, 8, 12, 24].map((h) => bucketSize(h * HOUR) / MIN)).toEqual([
      1, 1, 2, 5, 5, 10,
    ]);
  });

  it("spaces the labels by the visible span and the room there is", () => {
    const step = (hours: number): number => tickStep(hours * HOUR, 230);
    expect([1 / 6, 1, 2, 4, 8, 12, 24].map(step)).toEqual([2, 10, 30, 60, 120, 120, 240]);
    expect(tickStep(20 * MIN, 230)).toBe(5);
    expect(tickStep(HOUR, 150)).toBe(15);
  });

  it("puts the labels on round times of the clock", () => {
    // a zone 5:45 ahead of UTC
    const wall = (t: number): Date => {
      const d = new Date(t + 345 * MIN);
      return new Date(2026, 0, 1, d.getUTCHours(), d.getUTCMinutes());
    };
    expect(timeTicks(at(0, 240), 230, wall)).toEqual([15, 75, 135, 195].map((m) => m * MIN));
    expect(timeTicks(at(1, 11), 230, wall)).toEqual([1, 3, 5, 7, 9, 11].map((m) => m * MIN));
  });

  it("keeps the labels apart when an hour comes twice", () => {
    // DST ends: the clock goes back an hour after 3 hours
    const wall = (t: number): Date =>
      new Date(2026, 0, 1, 0, (t >= 180 * MIN ? t - HOUR : t) / MIN);
    const ticks = timeTicks(at(0, 720), 278, wall);
    ticks.slice(1).forEach((t, i) => {
      expect(((t - (ticks[i] ?? 0)) / (12 * HOUR)) * 278).toBeGreaterThan(35);
    });
  });

  it("finds the values that are held within the window", () => {
    const steps = [
      [
        { t: 0, v: 10 },
        { t: 60 * MIN, v: 10 },
        { t: 60 * MIN, v: 20 },
        { t: 120 * MIN, v: 20 },
      ],
    ];
    expect(valueRange(steps, at(0, 30))).toEqual([10, 10]);
    expect(valueRange(steps, at(60, 90))).toEqual([20, 20]);
    expect(valueRange(steps, at(30, 90))).toEqual([10, 20]);
    expect(valueRange(steps, at(130, 150))).toBeNull();
    expect(valueRange([], day)).toBeNull();
  });
});

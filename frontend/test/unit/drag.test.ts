import { describe, expect, it } from "vitest";
import {
  boundaryLimits,
  dragBoundary,
  minutesAt,
  nudgeBoundary,
  rowIndexAt,
  snap,
} from "../../src/drag";

describe("snap", () => {
  it("rounds to the nearest quarter of an hour", () => {
    expect(snap(367)).toBe(360);
    expect(snap(368)).toBe(375);
    expect(snap(375)).toBe(375);
  });
});

describe("minutesAt", () => {
  it("maps the pointer position on the bar to minutes of the day", () => {
    expect(minutesAt(150, 50, 200)).toBe(720);
    expect(minutesAt(0, 50, 200)).toBe(0);
    expect(minutesAt(900, 50, 200)).toBe(1440);
    expect(minutesAt(10, 0, 0)).toBe(0);
  });
});

describe("boundaryLimits", () => {
  const times = [360, 510, 990, 1350];
  it("keeps 15 minutes to the neighbours and to the day edges", () => {
    expect(boundaryLimits(times, 1)).toEqual({ min: 375, max: 975 });
    expect(boundaryLimits(times, 0)).toEqual({ min: 15, max: 495 });
    expect(boundaryLimits(times, 3)).toEqual({ min: 1005, max: 1425 });
  });
});

describe("limits off the grid or without room", () => {
  it("rounds the limits inwards to the 15-minute grid", () => {
    // neighbours at 06:10 and 08:20: 06:25 -> 06:30 and 08:05 -> 08:00
    expect(boundaryLimits([370, 400, 500], 1)).toEqual({ min: 390, max: 480 });
  });
  it("does not move a boundary that has no room", () => {
    // 06:00, 06:10, 06:20: nothing fits between the neighbours
    const times = [360, 370, 380];
    expect(boundaryLimits(times, 1).min).toBeGreaterThan(boundaryLimits(times, 1).max);
    expect(dragBoundary(times, 1, 600)).toBe(370);
    expect(nudgeBoundary(times, 1, 15)).toBe(370);
  });
});

describe("dragBoundary", () => {
  const times = [360, 510, 990];
  it("snaps to 15 minutes", () => {
    expect(dragBoundary(times, 0, 368)).toBe(375);
    expect(dragBoundary(times, 0, 361)).toBe(360);
  });
  it("cannot cross its neighbours or leave the day", () => {
    expect(dragBoundary(times, 0, 700)).toBe(495);
    expect(dragBoundary(times, 1, 100)).toBe(375);
    expect(dragBoundary(times, 2, 1440)).toBe(1425);
    expect(dragBoundary(times, 0, -50)).toBe(15);
  });
});

describe("nudgeBoundary", () => {
  it("moves by arrow keys in 15-minute steps and stops at the neighbour", () => {
    expect(nudgeBoundary([360, 510], 0, 15)).toBe(375);
    expect(nudgeBoundary([360, 510], 0, -15)).toBe(345);
    expect(nudgeBoundary([360, 375], 0, 15)).toBe(360);
    expect(nudgeBoundary([360, 510], 1, 60)).toBe(570);
  });
});

describe("rowIndexAt", () => {
  const centers = [20, 70, 120, 170];
  it("is the row whose centre the pointer has passed", () => {
    expect(rowIndexAt(0, centers)).toBe(0);
    expect(rowIndexAt(60, centers)).toBe(1);
    expect(rowIndexAt(125, centers)).toBe(3);
    expect(rowIndexAt(900, centers)).toBe(3);
    expect(rowIndexAt(10, [])).toBe(0);
  });
});

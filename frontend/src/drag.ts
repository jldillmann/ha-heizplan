/** Snapping and limits of the draggable slot boundaries (minutes since midnight). */

export const SNAP_MINUTES = 15;
const DAY_MINUTES = 1440;

export const snap = (minutes: number, step = SNAP_MINUTES): number =>
  Math.round(minutes / step) * step;

/** Minutes at horizontal position `x` of a bar that starts at `left` and is `width` px wide. */
export function minutesAt(x: number, left: number, width: number): number {
  if (width <= 0) return 0;
  return Math.max(0, Math.min(1, (x - left) / width)) * DAY_MINUTES;
}

/**
 * Lowest and highest time boundary `i` may take: one step away from its
 * neighbours, rounded inwards to the grid (so a neighbour at 06:10 gives 06:30
 * as the lowest, not 06:25). `min > max` means there is no room to move.
 */
export function boundaryLimits(
  times: readonly number[],
  i: number,
  step = SNAP_MINUTES,
): { min: number; max: number } {
  const before = times[i - 1];
  const after = times[i + 1];
  const min = before === undefined ? step : Math.ceil((before + step) / step) * step;
  const max = after === undefined ? DAY_MINUTES - step : Math.floor((after - step) / step) * step;
  return { min, max };
}

/** The snapped, limited time for boundary `i` when it is dragged to `raw` minutes; unchanged without room. */
export function dragBoundary(times: readonly number[], i: number, raw: number): number {
  const { min, max } = boundaryLimits(times, i);
  if (min > max) return times[i] ?? 0;
  return Math.max(min, Math.min(max, snap(raw)));
}

/** Keyboard: move boundary `i` by `delta` minutes (snapped to the grid, limited). */
export const nudgeBoundary = (times: readonly number[], i: number, delta: number): number =>
  dragBoundary(times, i, (times[i] ?? 0) + delta);

/** Row index a pointer at `y` is over, given the vertical centres of the rows. */
export function rowIndexAt(y: number, centers: readonly number[]): number {
  let index = 0;
  for (const c of centers) if (y > c) index += 1;
  return Math.min(index, Math.max(0, centers.length - 1));
}

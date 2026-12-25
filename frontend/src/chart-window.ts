/** The visible time window of a chart: zoom, pan, ticks and averaging. Pure, no DOM. */

const MINUTE = 60000;
const HOUR = 60 * MINUTE;

export interface TimeWindow {
  from: number;
  to: number;
}

/** The smallest window that can be zoomed to. */
export const MIN_SPAN = 10 * MINUTE;

/** `win` moved (and, if needed, resized) into `bounds`. */
export function clampWindow(win: TimeWindow, bounds: TimeWindow): TimeWindow {
  const span = Math.min(bounds.to - bounds.from, Math.max(MIN_SPAN, win.to - win.from));
  const from = Math.max(bounds.from, Math.min(bounds.to - span, win.from));
  return { from, to: from + span };
}

/**
 * The span times `factor`, keeping the time `center` in its place. Without one around
 * the middle; a window that reaches the end of `bounds` then stays there.
 */
export function zoomWindow(
  win: TimeWindow,
  factor: number,
  bounds: TimeWindow,
  center?: number,
): TimeWindow {
  const old = win.to - win.from;
  const span = Math.min(bounds.to - bounds.from, Math.max(MIN_SPAN, old * factor));
  // a window that ended "now" a moment ago still does
  const atEnd = center === undefined && win.to >= bounds.to - MINUTE;
  const at = atEnd ? bounds.to : (center ?? win.from + old / 2);
  const share = atEnd ? 1 : (at - win.from) / old;
  return clampWindow({ from: at - share * span, to: at + (1 - share) * span }, bounds);
}

export const panWindow = (win: TimeWindow, by: number, bounds: TimeWindow): TimeWindow =>
  clampWindow({ from: win.from + by, to: win.to + by }, bounds);

/** The section between two times, at least `MIN_SPAN` around its middle. */
export function selectWindow(a: number, b: number, bounds: TimeWindow): TimeWindow {
  const span = Math.max(MIN_SPAN, Math.abs(b - a));
  const middle = (a + b) / 2;
  return clampWindow({ from: middle - span / 2, to: middle + span / 2 }, bounds);
}

/**
 * Two fingers from the positions `start` to `now` (shares of the plot's width), on the
 * window they started with: the time between them stays between them.
 */
export function pinchWindow(
  win: TimeWindow,
  start: readonly [number, number],
  now: readonly [number, number],
  bounds: TimeWindow,
): TimeWindow {
  // fingers above each other have no horizontal distance to compare
  const apart = ([a, b]: readonly [number, number]): number => Math.max(0.1, Math.abs(b - a));
  const old = win.to - win.from;
  const span = Math.min(
    bounds.to - bounds.from,
    Math.max(MIN_SPAN, (old * apart(start)) / apart(now)),
  );
  const at = win.from + ((start[0] + start[1]) / 2) * old;
  const from = at - ((now[0] + now[1]) / 2) * span;
  return clampWindow({ from, to: from + span }, bounds);
}

/** Width of the time buckets the curve is averaged over, in ms. */
export function bucketSize(span: number): number {
  const minutes = span <= 2 * HOUR ? 1 : span <= 4 * HOUR ? 2 : span <= 12 * HOUR ? 5 : 10;
  return minutes * MINUTE;
}

const STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 240, 360];
/** [longest window, distance of its labels], in minutes */
const WANTED = [
  [12, 2],
  [30, 5],
  [75, 10],
  [150, 30],
  [300, 60],
  [900, 120],
] as const;
/** room a label "HH:MM" needs, in px */
const LABEL_WIDTH = 36;

/** Minutes between the time labels of a window of `span` ms drawn `width` px wide. */
export function tickStep(span: number, width: number): number {
  const minutes = span / MINUTE;
  const wanted = WANTED.find(([most]) => minutes <= most)?.[1] ?? 240;
  const fits = (step: number): boolean => (step / minutes) * width >= LABEL_WIDTH;
  return STEPS.find((step) => step >= wanted && fits(step)) ?? 360;
}

/** The times of the labels, on round times of the clock `wall` shows. */
export function timeTicks(
  { from, to }: TimeWindow,
  width: number,
  wall: (t: number) => Date,
): number[] {
  const step = tickStep(to - from, width);
  // every zone is a multiple of 15 minutes off UTC
  const advance = (step < 15 ? 1 : 15) * MINUTE;
  // when DST ends an hour comes twice
  const apart = 0.99 * (LABEL_WIDTH / width) * (to - from);
  const ticks: number[] = [];
  for (let t = Math.ceil(from / advance) * advance; t <= to; t += advance) {
    const d = wall(t);
    if (
      (d.getHours() * 60 + d.getMinutes()) % step === 0 &&
      t - (ticks.at(-1) ?? -Infinity) >= apart
    )
      ticks.push(t);
  }
  return ticks;
}

/** [min, max] of the values that step lines have within the window; null: none. */
export function valueRange(
  lines: readonly (readonly { t: number; v: number }[])[],
  { from, to }: TimeWindow,
): [number, number] | null {
  let min = Infinity;
  let max = -Infinity;
  for (const line of lines)
    line.forEach((point, i) => {
      // the value holds until the next point
      const end = line[i + 1]?.t ?? point.t;
      if (point.t > to || end < from || (end === from && i + 1 < line.length)) return;
      min = Math.min(min, point.v);
      max = Math.max(max, point.v);
    });
  return min <= max ? [min, max] : null;
}

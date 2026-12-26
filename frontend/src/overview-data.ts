/** What the overview card shows: burner runs, room status lines and pipe paths. Pure, no DOM. */

import { fmt } from "./format";
import type { HistoryRow } from "./stats-calc";
import { sinceLabel, toHA } from "./time";
import type { CardState, HeatSource, RoomHeat } from "./types";

const HOUR = 3600000;
export const BURNER_WINDOW_MS = 12 * HOUR;

/* ---------- burner timeline ---------- */

export interface Segment {
  from: number;
  to: number;
  /** null: unavailable or not recorded */
  on: boolean | null;
}

/**
 * Segments covering `from`..`to`, from the history rows of the burner sensor
 * (compressed: `s` state, `lu` seconds; the first row is the state at the start).
 */
export function burnerSegments(rows: readonly HistoryRow[], from: number, to: number): Segment[] {
  const segments: Segment[] = [];
  const add = (a: number, b: number, on: boolean | null): void => {
    if (b <= a) return;
    const last = segments[segments.length - 1];
    if (last?.on === on) last.to = b;
    else segments.push({ from: a, to: b, on });
  };
  let at = from;
  let on: boolean | null = null;
  for (const row of rows) {
    const t = Math.min(to, Math.max(from, (row.lu ?? 0) * 1000));
    add(at, t, on);
    at = Math.max(at, t);
    on = row.s === "on" ? true : row.s === "off" ? false : null;
  }
  add(at, to, on);
  return segments;
}

/**
 * The history rows completed by the live state of the sensor: the recorder writes
 * with a delay, so its last change may still be missing in the answer.
 */
export function withLiveState(
  rows: readonly HistoryRow[],
  live: { state: string; last_changed: string } | undefined,
): readonly HistoryRow[] {
  if (!live) return rows;
  const lu = Date.parse(live.last_changed) / 1000;
  return lu > (rows[rows.length - 1]?.lu ?? 0) ? [...rows, { s: live.state, lu }] : rows;
}

/**
 * Starts (off -> on) within the segments and the mean length of those runs that
 * have also ended with off; null while none has.
 */
export function burnerStats(segments: readonly Segment[]): {
  starts: number;
  averageMinutes: number | null;
} {
  let starts = 0;
  const runs: number[] = [];
  segments.forEach((s, i) => {
    if (!s.on || segments[i - 1]?.on !== false) return;
    starts += 1;
    if (segments[i + 1]?.on === false) runs.push(s.to - s.from);
  });
  const total = runs.reduce((sum, run) => sum + run, 0);
  return { starts, averageMinutes: runs.length ? total / runs.length / 60000 : null };
}

export function burnerStatsText(segments: readonly Segment[]): string {
  const { starts, averageMinutes } = burnerStats(segments);
  const average = averageMinutes === null ? "" : ` · Ø ${Math.round(averageMinutes)} min`;
  return `${starts} ${starts === 1 ? "Start" : "Starts"}${average}`;
}

/** Full hours of the Home Assistant zone divisible by 3 between `from` and `to`. */
export function hourTicks(from: number, to: number): { at: number; label: string }[] {
  const ticks: { at: number; label: string }[] = [];
  for (let t = Math.ceil(from / HOUR) * HOUR; t <= to; t += HOUR) {
    const hour = toHA(t).getHours();
    if (hour % 3 === 0) ticks.push({ at: t, label: `${String(hour).padStart(2, "0")}:00` });
  }
  return ticks;
}

/* ---------- rooms ---------- */

export type RoomTone = "heat" | "ok" | "open" | "offline" | "idle";

export interface RoomLine {
  tone: RoomTone;
  text: string;
}

const BLOCKED: Record<string, string> = {
  hvac_off: "Ausgeschaltet",
  window: "Fenster offen",
  door: "Tür offen",
  no_call_for_heat: "Sommerbetrieb",
  devices_released: "Geräte freigegeben",
  valve_maintenance: "Ventilwartung",
  startup: "Startet",
};

/** "seit 6 min", "seit 8 h 6 min", from 48 h on "seit 2 Tagen". */
function sinceDuration(iso: string, now: number): string {
  const min = Math.max(0, Math.floor((now - Date.parse(iso)) / 60000));
  if (min < 60) return `seit ${min} min`;
  if (min >= 48 * 60) return `seit ${Math.floor(min / 1440)} Tagen`;
  const rest = min % 60;
  return `seit ${Math.floor(min / 60)} h${rest ? ` ${rest} min` : ""}`;
}

/** The one status line of a room. */
export function roomLine(data: CardState, entityId: string, now: number): RoomLine {
  const offline = data.thermostats_offline[entityId];
  if (offline) return { tone: "offline", text: `offline seit ${sinceLabel(offline, toHA(now))}` };
  const window = data.windows_open[entityId];
  if (window) return { tone: "open", text: `Fenster offen · ${sinceDuration(window, now)}` };
  const door = data.doors_open[entityId];
  if (door) return { tone: "open", text: `Tür offen · ${sinceDuration(door, now)}` };
  const heat: RoomHeat | undefined = data.heat[entityId];
  if (!heat) return { tone: "idle", text: "–" };
  if (heat.heating)
    return { tone: "heat", text: heat.demand > 0 ? `heizt · ${fmt(heat.demand)} K` : "heizt" };
  if (heat.blocked_by) return { tone: "idle", text: BLOCKED[heat.blocked_by] ?? heat.blocked_by };
  if (heat.demand > 0) return { tone: "idle", text: `ruht · ${fmt(heat.demand)} K unter Soll` };
  return heat.target_temperature === null
    ? { tone: "idle", text: "ruht" }
    : { tone: "ok", text: "Soll erreicht" };
}

/* ---------- pipes ---------- */

/**
 * Whether water moves in a pipe. With a heat source: whenever its pump runs (also in
 * the pump's run-on and during the burner's block time, when the colour is gone);
 * while the pump is unknown, the burner tells. Without one: while the room heats
 * (`heating`; main pipes: any room).
 */
export function waterFlows(heating: boolean, source: HeatSource | null): boolean {
  if (!source) return heating;
  return source.values.pump ?? source.values.flame === true;
}

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Pipe {
  supply: string;
  ret: string;
  /** px of the pipes before this one on the way from the boiler: [supply, return] */
  before?: [number, number];
}

export interface Pipes {
  /** rooms below the boiler (narrow card), else right of it */
  stacked: boolean;
  main: Pipe;
  /**
   * One per room: the way along the bus to its height, and the branch from there to its
   * tile. All start at the boiler's end, the return too (its dashes run backwards): so
   * the dashes of rooms that share a part of the bus lie on each other.
   */
  rooms: { bus: Pipe; branch: Pipe }[];
  pump: { x: number; y: number };
  /** where the temperatures are written (side by side layout only) */
  labels: { x: number; supplyY: number; returnY: number } | null;
}

/** Bus and branch to a room, from where the pipes of the boiler (`main` px long) meet the bus. */
const busTo =
  (
    from: { supplyX: number; supplyY: number; returnX: number; returnY: number },
    main: [number, number],
  ) =>
  (room: Rect, supplyY: number, returnY: number): Pipes["rooms"][number] => ({
    bus: {
      supply: `M${from.supplyX} ${from.supplyY}V${supplyY}`,
      ret: `M${from.returnX} ${from.returnY}V${returnY}`,
      before: main,
    },
    branch: {
      supply: `M${from.supplyX} ${supplyY}H${room.left}`,
      ret: `M${from.returnX} ${returnY}H${room.left}`,
      before: [
        main[0] + Math.abs(supplyY - from.supplyY),
        main[1] + Math.abs(returnY - from.returnY),
      ],
    },
  });

/** Paths of supply and return between the boiler and the room tiles, from their positions. */
export function pipeGeometry(boiler: Rect, rooms: readonly Rect[]): Pipes | null {
  const first = rooms[0];
  if (!first) return null;
  const bottom = boiler.top + boiler.height;
  const stacked = first.top >= bottom;
  const at = (room: Rect, share: number): number => Math.round(room.top + room.height * share);
  if (stacked) {
    const [supplyX, returnX] = [boiler.left + 14, boiler.left + 28];
    const supplyY = at(first, 0.38);
    const returnY = at(first, 0.62);
    const pipesTo = busTo({ supplyX, supplyY, returnX, returnY }, [
      supplyY - bottom,
      returnY - bottom,
    ]);
    return {
      stacked,
      main: {
        supply: `M${supplyX} ${bottom}V${supplyY}`,
        ret: `M${returnX} ${bottom}V${returnY}`,
      },
      rooms: rooms.map((r) => pipesTo(r, at(r, 0.38), at(r, 0.62))),
      pump: { x: supplyX, y: bottom + 16 },
      labels: null,
    };
  }
  const start = boiler.left + boiler.width;
  const gap = first.left - start;
  const supplyX = Math.round(start + gap * 0.74);
  const returnX = Math.round(start + gap * 0.86);
  const supplyY = Math.round(boiler.top + boiler.height * 0.35);
  const returnY = Math.round(boiler.top + boiler.height - 30);
  const pipesTo = busTo({ supplyX, supplyY, returnX, returnY }, [supplyX - start, returnX - start]);
  return {
    stacked,
    main: {
      supply: `M${start} ${supplyY}H${supplyX}`,
      ret: `M${start} ${returnY}H${returnX}`,
    },
    rooms: rooms.map((r) => pipesTo(r, at(r, 0.38), at(r, 0.66))),
    pump: { x: Math.round(start + gap * 0.4), y: supplyY },
    labels: { x: start + 10, supplyY: supplyY - 22, returnY: returnY + 10 },
  };
}

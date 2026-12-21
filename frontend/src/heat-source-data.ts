/** German texts and chart data of the heat source card. Pure, no DOM. */

import { fmt } from "./format";
import type {
  HeatSource,
  HeatSourceForeign,
  HeatSourceProposal,
  HeatSourceSample,
  Recommendation,
} from "./types";

export const HISTORY_MS = 4 * 3600000;
const SAMPLE_MS = 2 * 60000;

/** "50,0 °C", or "–" for an unknown value. */
export function withUnit(value: number | null | undefined, unit: string): string {
  return value === null || value === undefined ? "–" : `${fmt(value)} ${unit}`;
}

export function proposalText(proposal: HeatSourceProposal | null): string {
  if (!proposal) return "Noch kein Vorschlag";
  if (proposal.reason === "inactive") return "Heizplan ist aus";
  if (proposal.flow === null) return "Vorschlag: Therme sperren (kein Bedarf)";
  const why = proposal.reason === "rise" ? " (vor geplantem Anstieg)" : "";
  return `Vorschlag: Vorlauf ${withUnit(proposal.flow, "°C")}${why}`;
}

/** What the other controller on the bus asks for. */
export function foreignText(foreign: HeatSourceForeign | null): string {
  if (!foreign) return "Kein Raumregler am Bus";
  return `Raumregler: ${foreign.blocked ? "gesperrt" : withUnit(foreign.flow, "°C")}`;
}

export function recommendationText(
  recommendation: Recommendation,
  source: Pick<HeatSource, "device" | "spread">,
): string {
  switch (recommendation) {
    case "short_cycling": {
      const kw = source.device.partload_kw;
      const current = kw === undefined ? "" : `, aktuell ${kw.toLocaleString("de-DE")} kW`;
      return `Der Brenner taktet: viele kurze Läufe. Die Teillast (d.00${current}) zu senken kann helfen – von Hand oder durch den Heizungsbauer.`;
    }
    case "low_spread":
      return `Vor- und Rücklauf liegen nah beieinander (${fmt(source.spread)} K): ein niedrigerer Vorlauf reicht wahrscheinlich.`;
  }
}

export type Series = "flow" | "return" | "proposal" | "foreign";

export interface Point {
  t: number;
  v: number;
}

export interface HeatChartData {
  from: number;
  to: number;
  /** per series: lines, interrupted where there is no value */
  lines: Record<Series, Point[][]>;
  /** times the burner ran */
  flame: [number, number][];
  min: number;
  max: number;
}

/** The last 4 hours of the history. A blocking controller sends flow 0: drawn as a gap. */
export function heatChartData(history: readonly HeatSourceSample[], now: number): HeatChartData {
  const from = now - HISTORY_MS;
  const samples = history
    .map((s) => ({ ...s, t: Date.parse(s.at), foreign: s.foreign === 0 ? null : s.foreign }))
    .filter((s) => s.t >= from && s.t <= now);
  const values: number[] = [];
  const linesOf = (key: Series): Point[][] => {
    const lines: Point[][] = [];
    let open: Point[] | null = null;
    for (const s of samples) {
      const v = s[key];
      if (v === null) {
        open = null;
        continue;
      }
      values.push(v);
      if (!open) lines.push((open = []));
      open.push({ t: s.t, v });
    }
    return lines;
  };
  const lines = {
    flow: linesOf("flow"),
    return: linesOf("return"),
    proposal: linesOf("proposal"),
    foreign: linesOf("foreign"),
  };
  const flame: [number, number][] = [];
  for (const s of samples) {
    if (!s.flame) continue;
    const end = Math.min(now, s.t + SAMPLE_MS);
    const last = flame[flame.length - 1];
    // samples are not exactly 2 minutes apart
    if (last && s.t - last[1] < SAMPLE_MS / 2) last[1] = end;
    else flame.push([s.t, end]);
  }
  return {
    from,
    to: now,
    lines,
    flame,
    min: values.length ? Math.min(...values) : 30,
    max: values.length ? Math.max(...values) : 50,
  };
}

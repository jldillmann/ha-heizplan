/** German texts and chart data of the heat source card. Pure, no DOM. */

import { fmt } from "./format";
import {
  HEAT_SOURCE_PARAM_BOUNDS,
  HEAT_SOURCE_PARAMS_KEYS,
  type HeatSource,
  type HeatSourceForeign,
  type HeatSourceMode,
  type HeatSourceParams,
  type HeatSourceProposal,
  type HeatSourceSample,
  type Recommendation,
} from "./types";

export const HISTORY_MS = 4 * 3600000;
const SAMPLE_MS = 2 * 60000;

export const MODE_LABELS: Record<HeatSourceMode, string> = {
  off: "Aus",
  observe: "Beobachten",
};

/** The flow parameters as the form shows them. */
export const PARAM_FIELDS: Record<
  keyof HeatSourceParams,
  { label: string; unit: string; step: number }
> = {
  flow_min: { label: "Vorlauf mindestens", unit: "°C", step: 0.5 },
  flow_max: { label: "Vorlauf höchstens", unit: "°C", step: 0.5 },
  flow_base: { label: "Grundwert des Vorlaufs (ohne Außentemperatur)", unit: "°C", step: 0.5 },
  curve_slope: { label: "Steigung der Heizkurve (mit Außentemperatur)", unit: "K/K", step: 0.1 },
  gain: { label: "Zuschlag je Kelvin Raumbedarf", unit: "K / K", step: 0.5 },
  rise_lead: { label: "Vorlaufzeit vor geplantem Anstieg", unit: "min", step: 5 },
};

export type ParamDraft = Record<keyof HeatSourceParams, string>;

export const paramDraft = (params: HeatSourceParams): ParamDraft =>
  Object.fromEntries(
    HEAT_SOURCE_PARAMS_KEYS.map((key) => [key, String(params[key])]),
  ) as ParamDraft;

/**
 * What the form changes compared to `initial` (the values it was opened with),
 * or the first reason why it cannot be saved. `current` are the values now.
 */
export function paramChanges(
  initial: HeatSourceParams,
  current: HeatSourceParams,
  draft: ParamDraft,
): { values: Partial<HeatSourceParams> } | { error: string } {
  const values: Partial<HeatSourceParams> = {};
  for (const key of HEAT_SOURCE_PARAMS_KEYS) {
    const text = draft[key].trim().replace(",", ".");
    const value = Number(text);
    // untouched values are not checked: they are not sent
    if (text !== "" && value === initial[key]) continue;
    const { label } = PARAM_FIELDS[key];
    if (text === "" || !Number.isFinite(value))
      return { error: `„${label}“: Bitte eine Zahl eingeben.` };
    const [, low, high] = HEAT_SOURCE_PARAM_BOUNDS[key];
    if (value < low || value > high)
      return {
        error: `„${label}“ muss zwischen ${low.toLocaleString("de-DE")} und ${high.toLocaleString("de-DE")} liegen.`,
      };
    values[key] = value;
  }
  const merged = { ...current, ...values };
  if (merged.flow_min > merged.flow_max)
    return { error: "„Vorlauf mindestens“ darf nicht über „Vorlauf höchstens“ liegen." };
  return { values };
}

/** Short explanations behind the ⓘ buttons: [term, text]. */
export const INFO = {
  proposal: [
    "Vorschlag",
    "Der Vorlauf, den Heizplan aus dem Wärmebedarf der Räume berechnet. Er wird nur angezeigt, nicht an die Therme geschickt.",
  ],
  foreign: [
    "Raumregler",
    "Lila Linie im Verlauf: der Vorlauf-Sollwert, den der Raumregler am eBUS (z. B. calorMATIC/VRT 350) per SetMode an die Therme schickt. Lücken bedeuten: der Raumregler sperrt das Heizen.",
  ],
  modulation: [
    "Modulation",
    "Angeforderte Brennerleistung in Prozent; 100 % ist die volle Heizleistung bis d.00. Bei ausgeschalteter Flamme ohne Bedeutung.",
  ],
  spread: [
    "Spreizung",
    "Vorlauf minus Rücklauf. Ist sie klein, nehmen die Heizkörper wenig Wärme ab: ein niedrigerer Vorlauf reicht.",
  ],
  block_time: [
    "Sperrzeit d.02",
    "Nach dem Abschalten wartet die Therme bis zu dieser Zeit, bevor der Brenner wieder zünden darf – ein Schutz gegen Takten. Die tatsächliche Dauer hängt vom Vorlauf-Sollwert ab.",
  ],
  postrun: [
    "Pumpennachlauf",
    "Nach Ende der Wärmeanforderung läuft die Pumpe so lange weiter und verteilt die Restwärme.",
  ],
  pump_mode: [
    "Betriebsart der Pumpe",
    "Bei „post_run“ läuft die Pumpe nur, wenn Wärme angefordert wird, und danach noch den Nachlauf.",
  ],
  knob: [
    "Drehknopf",
    "Vorlauf am Drehknopf der Therme. Wirksam ist der kleinere Wert aus Drehknopf und eBUS-Vorgabe.",
  ],
  flowset_max: [
    "Max. Vorlauf d.71",
    "Der höchste Vorlauf, der sich für den Heizbetrieb einstellen lässt.",
  ],
  partload: ["Teillast d.00", "Die maximale Leistung der Therme im Heizbetrieb."],
  starts: [
    "Brennerstarts und kurze Läufe",
    "Zündet der Brenner oft und läuft jeweils nur wenige Minuten, nennt man das Takten. Es kostet Gas und belastet die Therme.",
  ],
} as const satisfies Record<string, readonly [string, string]>;

export type InfoKey = keyof typeof INFO;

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

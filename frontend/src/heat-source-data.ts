/** German texts and chart data of the heat source card. Pure, no DOM. */

import { fmt } from "./format";
import type { HassEntity } from "./hass";
import { burnerSegments, withLiveState } from "./overview-data";
import type { HistoryRow } from "./stats-calc";
import {
  HEAT_SOURCE_PARAMS_KEYS,
  HEAT_SOURCE_PARAMS_META,
  type HeatSource,
  type HeatSourceForeign,
  type HeatSourceMode,
  type HeatSourceParams,
  type HeatSourceProposal,
  type Recommendation,
} from "./types";

/** Ranges of the curve in hours, with the distance of the hour labels. */
export const RANGES = { 4: 1, 12: 2, 24: 4 } as const;
export type Range = keyof typeof RANGES;

export const MODE_LABELS: Record<HeatSourceMode, string> = {
  off: "Aus",
  observe: "Beobachten",
};

/** Labels of the flow parameters; bounds, step and unit are in HEAT_SOURCE_PARAMS_META. */
export const PARAM_LABELS: Record<keyof HeatSourceParams, string> = {
  flow_min: "Vorlauf mindestens",
  flow_max: "Vorlauf höchstens",
  flow_base: "Grundwert des Vorlaufs (ohne Außentemperatur)",
  curve_slope: "Steigung der Heizkurve (mit Außentemperatur)",
  gain: "Zuschlag je Kelvin Raumbedarf",
  rise_lead: "Vorlaufzeit vor geplantem Anstieg",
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
    const label = PARAM_LABELS[key];
    if (text === "" || !Number.isFinite(value))
      return { error: `„${label}“: Bitte eine Zahl eingeben.` };
    const { minimum: low, maximum: high } = HEAT_SOURCE_PARAMS_META[key];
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

/** The entities of the curve: translation key on the device "Therme". */
export const CURVE_ENTITIES = {
  flow: ["sensor", "boiler_flow"],
  return: ["sensor", "boiler_return"],
  proposal: ["sensor", "flow_proposal"],
  foreign: ["sensor", "controller_flow"],
  flame: ["binary_sensor", "burner"],
} as const satisfies Record<Series | "flame", readonly [string, string]>;

/** Entity ids of the curve; a disabled or missing entity is left out. */
export type CurveEntities = Partial<Record<Series | "flame", string>>;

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

/** The temperature units of Home Assistant the curve understands. */
const TO_CELSIUS: Record<string, (value: number) => number> = {
  "°C": (value) => value,
  "°F": (value) => ((value - 32) * 5) / 9,
};

/**
 * The curve between `from` and `to` from the history rows of the entities, completed
 * by their live states. A value holds until the next change. "unknown" (a blocking
 * proposal) and the flow 0 of a blocking room controller are gaps. The recorder has the
 * states in the unit of the entity: converted to °C, a line in another unit is left out.
 */
export function heatChartData(
  entities: CurveEntities,
  history: Record<string, readonly HistoryRow[] | undefined>,
  states: Record<string, HassEntity | undefined>,
  from: number,
  to: number,
): HeatChartData {
  const rowsOf = (entity: string): readonly HistoryRow[] =>
    withLiveState(history[entity] ?? [], states[entity]);
  const values: number[] = [];
  const linesOf = (key: Series): Point[][] => {
    const entity = entities[key];
    const unit = entity ? states[entity]?.attributes.unit_of_measurement : undefined;
    // an unavailable entity has no unit: as the integration sends it
    const toCelsius = TO_CELSIUS[unit ?? "°C"];
    const lines: Point[][] = [];
    let open: Point[] | null = null;
    let held = 0;
    for (const row of entity && toCelsius ? rowsOf(entity) : []) {
      const t = Math.min(to, Math.max(from, (row.lu ?? 0) * 1000));
      open?.push({ t, v: held });
      // parseFloat: "unknown", "unavailable" and "" are all no number
      const v = toCelsius?.(Number.parseFloat(row.s ?? "")) ?? NaN;
      if (!Number.isFinite(v) || (key === "foreign" && v === 0)) {
        open = null;
        continue;
      }
      values.push(v);
      if (!open) lines.push((open = []));
      open.push({ t, v });
      held = v;
    }
    open?.push({ t: to, v: held });
    return lines;
  };
  const lines = {
    flow: linesOf("flow"),
    return: linesOf("return"),
    proposal: linesOf("proposal"),
    foreign: linesOf("foreign"),
  };
  const flame = entities.flame
    ? burnerSegments(rowsOf(entities.flame), from, to)
        .filter((s) => s.on)
        .map((s): [number, number] => [s.from, s.to])
    : [];
  return {
    from,
    to,
    lines,
    flame,
    min: values.length ? Math.min(...values) : 30,
    max: values.length ? Math.max(...values) : 50,
  };
}

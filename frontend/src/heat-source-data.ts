/** German texts and chart data of the heat source card. Pure, no DOM. */

import { fmt } from "./format";
import type { HassEntity } from "./hass";
import { burnerSegments, withLiveState, type Segment } from "./overview-data";
import type { HistoryRow } from "./stats-calc";
import {
  HEAT_SOURCE_PARAMS_KEYS,
  HEAT_SOURCE_PARAMS_META,
  type ControlWhy,
  type HeatSource,
  type HeatSourceControl,
  type HeatSourceForeign,
  type HeatSourceMode,
  type HeatSourceParams,
  type HeatSourceProposal,
  type Recommendation,
} from "./types";

/** Ranges of the curve in hours, with the distance of the hour labels. */
export const RANGES = { 4: 1, 12: 2, 24: 4 } as const;
export type Range = keyof typeof RANGES;

/** Width of the time buckets the curve is averaged over, in minutes. */
export const BUCKET_MINUTES: Record<Range, number> = { 4: 2, 12: 5, 24: 10 };

export const MODE_LABELS: Record<HeatSourceMode, string> = {
  off: "Aus",
  observe: "Beobachten",
  active: "Aktiv",
};

/** Asked before switching to the mode active. */
export const ACTIVE_CONFIRM = [
  "Heizplan sendet dann Vorgaben an die Therme.",
  "",
  "Voraussetzungen:",
  "• Der Raumregler (VRT) ist vom Bus abgeklemmt.",
  "• ebusd läuft mit „--accesslevel=*“.",
  "",
  "Fällt Heizplan aus, folgt die Therme nach 9–16 Minuten ihrem Drehknopf.",
].join("\n");

/** What the active control does, in one line. */
export function controlText({ status, why, flow }: HeatSourceControl): string {
  const degrees = withUnit(flow, "°C");
  switch (status) {
    case "heating":
      if (why === "min_burn") return `Heizt – Mindest-Brenndauer (${degrees})`;
      if (why === "ending") return `Heizt weiter – Bedarf endet gerade (${degrees})`;
      if (why === "wait_rooms") return `Heizt weiter – Raum kurz nicht erreichbar (${degrees})`;
      if (why === "lowered") return `Abgesenkt – wenig Bedarf (${degrees})`;
      if (why === "dwell") return `Heizt mit ${degrees} – gerade erst umgeschaltet`;
      return `Heizt mit ${degrees}`;
    case "blocked":
      return "Gesperrt – kein Bedarf";
    case "waiting":
      if (why === "collect") return "Wartet – Bedarf wird gesammelt";
      if (why === "block_min") return "Wartet – Mindest-Sperrzeit";
      return "Wartet – gerade erst umgeschaltet";
    case "silent":
      // the boiler's own frost protection: nothing to say about the knob
      if (why === "frost") return "Sendet nichts – Frostschutz der Therme läuft";
      return `Sendet nichts – Therme folgt dem Drehknopf (${SILENT_REASONS[why] ?? why})`;
    case "fault":
      return "Störung der Therme – keine Freigabe";
  }
}

const SILENT_REASONS: Partial<Record<ControlWhy, string>> = {
  disconnected: "keine Verbindung zur Therme",
  stale: "Werte veraltet",
  no_rooms: "keine Raumdaten",
  room_offline: "Raum nicht erreichbar",
  wait_rooms: "Raum nicht erreichbar",
  starting: "Home Assistant startet",
};

/** Labels of the flow parameters; bounds, step and unit are in HEAT_SOURCE_PARAMS_META. */
export const PARAM_LABELS: Record<keyof HeatSourceParams, string> = {
  flow_min: "Vorlauf mindestens",
  flow_max: "Vorlauf höchstens",
  flow_base: "Grundwert des Vorlaufs (ohne Außentemperatur)",
  curve_slope: "Steigung der Heizkurve (mit Außentemperatur)",
  gain: "Zuschlag je Kelvin Raumbedarf",
  rise_lead: "Vorheizen vor geplantem Anstieg",
  demand_min: "Mindestbedarf",
  collect_time: "Sammelzeit",
  block_min: "Mindest-Sperrzeit nach dem Heizen",
  min_burn: "Mindest-Brenndauer",
  hold_flow: "Vorlauf halten nach Brennerstart",
  lower_below: "Absenken unter Gesamtbedarf",
  lower_max: "Absenken höchstens",
  ramp_step: "Anstieg höchstens",
  ramp_every: "Anstieg höchstens alle",
};

/** The parameters of the active control, with a short help text each. */
export const CONTROL_HELP: Partial<Record<keyof HeatSourceParams, string>> = {
  demand_min:
    "Summe der Kelvin aller heizenden Räume, ab der die Therme freigegeben wird. 0: Better Thermostat entscheidet allein.",
  collect_time: "Fordert ein Raum so lange Wärme an, wird auch unter dem Mindestbedarf geheizt.",
  block_min: "So lange bleibt die Therme nach dem Heizen mindestens gesperrt (gegen Takten).",
  min_burn: "So lange darf ein Brennerlauf mindestens dauern, bevor gesperrt wird. 0 = aus.",
  hold_flow:
    "So lange nach dem Brennerstart wird der Vorlauf nicht gesenkt, damit ein Sprung nach unten den Lauf nicht beendet. 0 = aus.",
  lower_below:
    "Ist der Bedarf aller Räume zusammen höchstens so groß, wird nur der Mindest-Vorlauf geschickt. 0 = aus.",
  lower_max: "Danach gilt wieder der normale Vorlauf, damit die Räume ihr Ziel erreichen.",
  ramp_step:
    "Um so viel wird der gesendete Vorlauf auf einmal höchstens angehoben. 0 = unbegrenzt.",
  ramp_every: "So viel Zeit liegt mindestens zwischen zwei Anhebungen.",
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
    "Der Vorlauf, den Heizplan aus dem Wärmebedarf der Räume berechnet. Nur im Modus „Aktiv“ wird er an die Therme geschickt, dort mit sanftem Anheben und Absenken.",
  ],
  curve: [
    "Heizkurve",
    "Je kälter es draußen ist, desto höher ist der Ausgangswert des Vorlaufs; die Steigung legt fest, wie stark.",
  ],
  base: ["Grundwert", "Ohne Außentemperatur beginnt die Rechnung mit diesem festen Vorlauf."],
  bonus: [
    "Zuschlag",
    "Je weiter der Raum mit dem größten Bedarf unter seinem Ziel liegt, desto mehr wird aufgeschlagen.",
  ],
  limits: [
    "Grenzen",
    "Der Vorlauf bleibt zwischen Mindest- und Höchstwert und nie über dem Maximum der Therme (d.71).",
  ],
  adjust: [
    "Anpassung der Steuerung",
    "Im Modus „Aktiv“ weicht der gesendete Vorlauf hier vom berechneten ab, um die Therme zu schonen.",
  ],
  result: [
    "Ergebnis",
    "Der Vorlauf, den Heizplan im Modus „Aktiv“ sendet, beim Beobachten nur vorschlägt.",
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
    "Bei „Nachlauf“ läuft die Pumpe nur, wenn Wärme angefordert wird, und danach noch den Nachlauf.",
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
    case "short_cycling":
      return "Der Brenner taktet: viele kurze Läufe. Meist braucht das Haus gerade weniger, als die Therme mindestens liefert. Helfen können die Pumpe auf „durchlaufend“ (d.18) und im Modus „Aktiv“ Mindest-Sperrzeit und Mindest-Brenndauer. Eine kleinere Teillast (d.00) begrenzt nur die Höchstleistung und hilft dagegen nicht.";
    case "low_spread":
      return `Vor- und Rücklauf liegen nah beieinander (${fmt(source.spread)} K): ein niedrigerer Vorlauf reicht wahrscheinlich.`;
    case "pump_postrun":
      return "Die Pumpe läuft nur mit dem Brenner (d.18 = Nachlauf). Auf „durchlaufend“ (d.18 = 1) gestellt, läuft sie, solange Heizplan freigibt – das hält Läufe länger und verteilt die Wärme. Umstellen von Hand oder durch den Heizungsbauer.";
  }
}

export type Series = "flow" | "return" | "proposal" | "foreign";

/** The lines of the curve; `smooth`: a measurement, not a setpoint. */
export const SERIES: readonly { id: Series; label: string; smooth: boolean }[] = [
  { id: "flow", label: "Vorlauf", smooth: true },
  { id: "return", label: "Rücklauf", smooth: true },
  { id: "proposal", label: "Vorschlag", smooth: false },
  { id: "foreign", label: "Raumregler", smooth: false },
];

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
  /** times with a known state of the burner */
  burner: Segment[];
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
  const burner = entities.flame
    ? burnerSegments(rowsOf(entities.flame), from, to).filter((s) => s.on !== null)
    : [];
  const flame = burner.filter((s) => s.on).map((s): [number, number] => [s.from, s.to]);
  return {
    from,
    to,
    lines,
    flame,
    burner,
    min: values.length ? Math.min(...values) : 30,
    max: values.length ? Math.max(...values) : 50,
  };
}

/** Mean of one time bucket: `b` is the start of the bucket, `t` where it is drawn. */
export interface BucketPoint extends Point {
  b: number;
}

/**
 * The step lines of a series averaged (weighted by time) over buckets of `size` ms,
 * aligned to the clock so that they do not move while time passes. A bucket with a
 * value for less than half of its part of the window is a gap. The first and last
 * bucket of the window are drawn at its edges.
 */
export function bucketLines(
  lines: readonly (readonly Point[])[],
  from: number,
  to: number,
  size: number,
): BucketPoint[][] {
  const sums = new Map<number, { area: number; time: number }>();
  for (const line of lines) {
    line.forEach((point, i) => {
      const end = line[i + 1]?.t ?? point.t;
      for (let b = Math.floor(point.t / size) * size; b < end; b += size) {
        const time = Math.min(end, b + size) - Math.max(point.t, b);
        const sum = sums.get(b) ?? { area: 0, time: 0 };
        sums.set(b, { area: sum.area + point.v * time, time: sum.time + time });
      }
    });
  }
  const result: BucketPoint[][] = [];
  let open: BucketPoint[] | null = null;
  for (let b = Math.floor(from / size) * size; b < to; b += size) {
    const lo = Math.max(b, from);
    const hi = Math.min(b + size, to);
    const sum = sums.get(b);
    if (!sum || sum.time < (hi - lo) / 2) {
      open = null;
      continue;
    }
    if (!open) result.push((open = []));
    const t = lo === from ? from : hi === to ? to : (lo + hi) / 2;
    open.push({ b, t, v: sum.area / sum.time });
  }
  return result;
}

/** The mean of the bucket that contains `t`; undefined in a gap. */
export function bucketValue(
  lines: readonly (readonly BucketPoint[])[],
  t: number,
  size: number,
): number | undefined {
  const b = Math.floor(t / size) * size;
  for (const line of lines) {
    const point = line.find((p) => p.b === b);
    if (point) return point.v;
  }
  return undefined;
}

/** Whether the burner ran at `t`; null if unknown. */
export function burnerAt(burner: readonly Segment[], t: number): boolean | null {
  // the later segment wins at a change
  for (let i = burner.length - 1; i >= 0; i--) {
    const s = burner[i];
    if (s && s.from <= t && t <= s.to) return s.on;
  }
  return null;
}

/**
 * SVG path through the points as a monotone cubic curve (Fritsch–Carlson): smooth,
 * but never beyond the values it connects. `points` have ascending x.
 */
export function smoothPath(points: readonly { x: number; y: number }[]): string {
  const slopes = points.slice(1).map((p, i) => {
    const q = points[i] ?? p;
    return { h: p.x - q.x, s: p.x === q.x ? 0 : (p.y - q.y) / (p.x - q.x) };
  });
  const inner = points.map((_, i) => {
    const a = slopes[i - 1];
    const b = slopes[i];
    if (!a || !b || a.s * b.s <= 0) return 0;
    const mean = (a.s * b.h + b.s * a.h) / (a.h + b.h);
    return Math.sign(a.s) * Math.min(2 * Math.abs(a.s), 2 * Math.abs(b.s), Math.abs(mean));
  });
  const tangent = (i: number): number => {
    const only = i === 0 ? slopes[0] : i === points.length - 1 ? slopes[i - 1] : undefined;
    if (!only) return inner[i] ?? 0;
    if (points.length === 2) return only.s;
    return (3 * only.s - (inner[i === 0 ? 1 : i - 1] ?? 0)) / 2;
  };
  const n = (v: number): string => v.toFixed(1);
  return points
    .map((p, i) => {
      const q = points[i - 1];
      if (!q) return `M${n(p.x)},${n(p.y)}`;
      const d = (p.x - q.x) / 3;
      return `C${n(q.x + d)},${n(q.y + d * tangent(i - 1))} ${n(p.x - d)},${n(p.y - d * tangent(i))} ${n(p.x)},${n(p.y)}`;
    })
    .join(" ");
}

const PUMP_MODES: Record<string, string> = {
  post_run: "Nachlauf",
  permanent: "Dauerbetrieb",
  continuous: "Dauerbetrieb",
  winter: "Winterbetrieb",
  intermittent: "Intervall",
  interval: "Intervall",
};

/** The pump mode of ebusd in German; unknown values as they are. */
export const pumpModeLabel = (mode: string): string =>
  Object.hasOwn(PUMP_MODES, mode) ? (PUMP_MODES[mode] ?? mode) : mode;

/** What the boiler's start counter saw beyond the runs of Heizplan; null: nothing. */
export const missedText = (missed: number | null): string | null =>
  missed !== null && missed > 0
    ? `Die Therme hat ${missed.toLocaleString("de-DE")} ${missed === 1 ? "Brennerstart" : "Brennerstarts"} mehr gezählt, als Heizplan gesehen hat.`
    : null;

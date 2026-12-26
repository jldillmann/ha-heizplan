/** German texts and chart data of the heat source card. Pure, no DOM. */

import { yAxis } from "./chart-data";
import { valueRange, type TimeWindow } from "./chart-window";
import { fmt } from "./format";
import type { HassEntity } from "./hass";
import { burnerSegments, withLiveState, type Segment } from "./overview-data";
import type { HistoryRow } from "./stats-calc";
import {
  HEAT_SOURCE_ENUMS,
  HEAT_SOURCE_NUMBER_KEYS,
  HEAT_SOURCE_PARAMS_KEYS,
  HEAT_SOURCE_PARAMS_META,
  type ControlStatus,
  type ControlWhy,
  type CurveReference,
  type HeatSource,
  type HeatSourceControl,
  type HeatSourceForeign,
  type HeatSourceMode,
  type HeatSourceParams,
  type HeatSourceProposal,
  type HeatSourceSlopeAdvice,
  type NumberParam,
  type Recommendation,
} from "./types";

/** Ranges of the curve in hours. */
export const RANGES = [1, 2, 4, 8, 12, 24] as const;
export type Range = (typeof RANGES)[number];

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
  "Fällt Heizplan aus, folgt die Therme nach 9–16 Minuten ihrem Drehknopf. Stelle ihn so ein, dass das Haus dann warm bleibt (z. B. auf den normalen Vorlauf).",
  "Der Drehknopf begrenzt auch, solange Heizplan sendet: Die Therme nimmt den kleineren Wert.",
].join("\n");

export interface StatusText {
  /** what happens, in a few words */
  what: string;
  /** why, in one sentence */
  why: string;
}

/** "A", "A und B", "A, B und C" */
const names = (list: readonly string[]): string =>
  list.length < 2 ? (list[0] ?? "") : `${list.slice(0, -1).join(", ")} und ${list.at(-1) ?? ""}`;

/** Which rooms need heat, the deciding one first. */
export function demandText(
  rooms: readonly string[],
  kelvin: number | undefined,
  /** only a planned rise is coming: nobody needs heat yet */
  rise = false,
): string {
  const [first] = rooms;
  if (rise && first !== undefined)
    return `Vorheizen für den nächsten geplanten Anstieg: ${names(rooms)}.`;
  if (first === undefined) return "Die Räume brauchen Wärme.";
  const lack = kelvin === undefined ? "" : ` (${fmt(kelvin)} K)`;
  return rooms.length === 1
    ? `${first} braucht Wärme${lack}.`
    : `${names(rooms)} brauchen Wärme. ${first} bestimmt den Vorlauf${lack}.`;
}

function whyText(
  { status, why }: HeatSourceControl,
  rooms: readonly string[],
  kelvin: number | undefined,
  offline: readonly string[],
  rise: boolean,
): string {
  const lost = offline.length ? `: ${names(offline)}` : "";
  const unreachable = `${offline.length > 1 ? "Räume" : "Raum"} nicht erreichbar${lost}`;
  if (status === "fault")
    return "Nach einer Störung oder einem Fühlertest gibt Heizplan die Therme noch nicht frei.";
  if (status === "silent") {
    if (why === "frost") return "Der Frostschutz der Therme läuft.";
    if (why === "room_offline" || why === "wait_rooms") return `${unreachable}.`;
    return `${SILENT_REASONS[why] ?? why}.`;
  }
  switch (why) {
    case "min_burn":
      return "Kein Bedarf mehr, der Brenner läuft noch seine Mindest-Brenndauer.";
    case "ending":
      return "Der Bedarf ist eben erst zu Ende und kann gleich wiederkommen.";
    case "wait_rooms":
      return `${unreachable} – so lange wird weiter geheizt.`;
    case "dwell":
      return "Gerade erst umgeschaltet, ein paar Minuten bleibt es dabei.";
    case "run_pause":
      return `Die Heizkörper sind noch warm. ${demandText(rooms, kelvin, rise)}`;
    case "collect":
      return "Der Bedarf ist noch klein und wird erst gesammelt.";
    case "block_min":
      return "Nach dem Heizen bleibt die Therme eine Mindestzeit gesperrt.";
    case "no_demand":
      return "Kein Raum braucht Wärme.";
    default:
      return demandText(rooms, kelvin, rise);
  }
}

const WAITING = "Wartet";

/**
 * What the control does (`dry`: would do) and why. `rooms`: names of the rooms that need
 * heat, `offline`: of those that are not reachable.
 */
export function statusText(
  control: HeatSourceControl,
  dry: boolean,
  rooms: readonly string[] = [],
  kelvin?: number,
  offline: readonly string[] = [],
  rise = false,
): StatusText {
  const { status, why, flow } = control;
  const degrees = withUnit(flow, "°C");
  const pause = why === "run_pause";
  const [active, would]: [string, string] = {
    heating: [`Heizt mit ${degrees}`, `mit ${degrees} heizen`],
    waiting: pause ? ["Brennerpause", "eine Brennerpause machen"] : [WAITING, "warten"],
    blocked: ["Gesperrt", "die Therme sperren"],
    silent: ["Sendet nichts", "nichts senden"],
    fault: ["Störung", "nicht freigeben"],
  }[status] as [string, string];
  return {
    what: dry ? `Heizplan würde ${would}` : active,
    why: whyText(control, rooms, kelvin, offline, rise),
  };
}

/** What follows from sending nothing; null while something is sent or for frost. */
export const silentNote = ({ status, why }: HeatSourceControl): string | null =>
  status === "silent" && why !== "frost"
    ? "Therme folgt erst nach 9–16 Minuten wieder ihrem Drehknopf"
    : null;

const SILENT_REASONS: Partial<Record<ControlWhy, string>> = {
  disconnected: "Keine Verbindung zur Therme",
  stale: "Die Werte der Therme sind veraltet",
  no_rooms: "Keine Raumdaten",
  starting: "Home Assistant startet",
};

/** bar; below this the card asks to refill water. */
export const LOW_PRESSURE = 0.8;

export interface BoilerAlert {
  level: "error" | "warn";
  text: string;
  /** for the overview */
  short: string;
  /** the status block of the card says it too */
  inStatus?: boolean;
}

/** Vaillant status codes in which the boiler waits or tests (command.FAULT_STATES). */
const STATE_ALERTS: Partial<Record<number, BoilerAlert>> = {
  53: {
    level: "error",
    text: "S.53 Wartezeit wegen Wassermangel (Vorlauf-Rücklauf-Differenz zu groß)",
    short: "Wassermangel (S.53)",
  },
  54: {
    level: "error",
    text: "S.54 Wartezeit wegen Wassermangel (Temperatur steigt zu schnell)",
    short: "Wassermangel (S.54)",
  },
  96: { level: "warn", text: "S.96 Test des Rücklauffühlers läuft", short: "Fühlertest (S.96)" },
  98: {
    level: "warn",
    text: "S.98 Test von Vorlauf- und Rücklauffühler läuft",
    short: "Fühlertest (S.98)",
  },
};

/** What needs attention at the boiler, errors first; nothing while it is not read. */
export function boilerAlerts({
  mode,
  connected,
  values,
  control,
}: Pick<HeatSource, "mode" | "connected" | "values" | "control">): BoilerAlert[] {
  if (mode === "off" || !connected) return [];
  const alerts: BoilerAlert[] = [];
  const state = values.state_number === null ? undefined : STATE_ALERTS[values.state_number];
  // the control holds back after a fault (a dry run is not what happens at the boiler)
  const held = mode === "active" && control?.status === "fault";
  if (state) {
    const hold = held ? ". Heizplan gibt frühestens 30 Minuten nach Ende wieder frei." : "";
    alerts.push({ ...state, text: state.text + hold });
  } else if (held) {
    // no code any more: it may have been a sensor test only
    alerts.push({
      level: "warn",
      text: "Wartezeit nach Störung oder Fühlertest – Heizplan gibt noch nicht frei",
      short: "Wartezeit, noch keine Freigabe",
      inStatus: true,
    });
  }
  const { pressure, error } = values;
  if (error) {
    const fault = `Störung F.${String(error).padStart(2, "0")}`;
    alerts.push({
      level: "error",
      text: `${fault} – die Therme meldet einen Fehler. Sieh in ihrer Anleitung nach oder frag den Heizungsbauer.`,
      short: fault,
    });
  }
  if (pressure !== null && pressure < LOW_PRESSURE) {
    const low = `Wasserdruck niedrig (${withUnit(pressure, "bar")})`;
    alerts.push({ level: "warn", text: `${low} – Wasser nachfüllen`, short: low });
  }
  return alerts.sort((a, b) => Number(a.level === "warn") - Number(b.level === "warn"));
}

/** Labels of the flow parameters; bounds, step and unit are in HEAT_SOURCE_PARAMS_META. */
export const PARAM_LABELS: Record<keyof HeatSourceParams, string> = {
  flow_min: "Vorlauf mindestens",
  flow_max: "Vorlauf höchstens",
  flow_base: "Grundwert des Vorlaufs (ohne Außentemperatur)",
  curve_reference: "Raumtemperatur der Heizkurve",
  curve_room: "Feste Raumtemperatur der Heizkurve",
  curve_slope: "Steigung der Heizkurve (mit Außentemperatur)",
  curve_exponent: "Krümmung der Heizkurve",
  gain: "Zuschlag je Kelvin Raumbedarf",
  rise_lead: "Vorheizen vor geplantem Anstieg",
  demand_min: "Mindestbedarf",
  collect_time: "Sammelzeit",
  block_min: "Mindest-Sperrzeit nach dem Heizen",
  min_burn: "Mindest-Brenndauer",
  soft_start: "Sanfter Start: Vorgabe über dem Wasser",
  run_pause: "Brennerpause nach einem Lauf",
  pause_below: "Keine Brennerpause ab Bedarf",
};

/** The choices of the room temperature, in the order offered. */
export const REFERENCE_LABELS: Record<CurveReference, string> = {
  highest: "Solltemperatur jedes Raums für sich",
  average: "Mittlere Solltemperatur der heizenden Räume",
  fixed: "Feste Raumtemperatur",
};

/**
 * What the choice of the room temperature gives at the moment. `target`: of the rooms
 * that need heat (null: fixed, or unknown); `room`: what is calculated with.
 */
export function referenceHelp(
  reference: CurveReference,
  target: number | null,
  room: number,
  heats: boolean,
): string {
  const degrees = withUnit(room, "°C");
  if (reference !== "fixed" && target === null)
    return `Zurzeit ${heats ? "keine Solltemperatur bekannt" : "heizt kein Raum"} – die Vorschau rechnet mit ${degrees}.`;
  if (target === null || target === room) return `Zurzeit ${degrees}.`;
  const bound = target > room ? "höchstens" : "mindestens";
  return `Zurzeit ${withUnit(target, "°C")}, gerechnet wird mit ${bound} ${degrees}.`;
}

/** Help texts of the parameters of the formula. */
export const FORMULA_HELP: Partial<Record<keyof HeatSourceParams, string>> = {
  curve_slope:
    "Richtwerte zum Start: gut gedämmt 0,8 bis 1,0, teilsaniert 1,2, unsaniert 1,4 bis 1,5.",
  curve_exponent: "1,3 für Heizkörper, 1,1 für Fußbodenheizung, 1,0 = Gerade.",
};

/** Said at a parameter of the formula that does nothing at the moment. */
export function inactiveHelp(key: keyof HeatSourceParams, outdoor: number | null): string | null {
  if (key === "flow_base" && outdoor !== null)
    return "Wirkt nur ohne Außentemperatur – zurzeit zählt die Heizkurve.";
  if (key.startsWith("curve_") && outdoor === null)
    return "Wirkt nur mit Außentemperatur – zurzeit zählt der Grundwert.";
  return null;
}

/** The parameters of the active control, with a short help text each. */
export const CONTROL_HELP: Partial<Record<keyof HeatSourceParams, string>> = {
  rise_lead:
    "So viele Minuten vor einem geplanten Temperaturanstieg gibt Heizplan die Therme schon frei; auch der Vorschlag rechnet den Anstieg dann schon ein. 0 = aus.",
  demand_min:
    "Summe der Kelvin aller heizenden Räume, ab der die Therme freigegeben wird. 0: Better Thermostat entscheidet allein.",
  collect_time: "Fordert ein Raum so lange Wärme an, wird auch unter dem Mindestbedarf geheizt.",
  block_min: "So lange bleibt die Therme nach dem Heizen mindestens gesperrt (gegen Takten).",
  min_burn: "So lange darf ein Brennerlauf mindestens dauern, bevor gesperrt wird. 0 = aus.",
  soft_start:
    "Ein Lauf beginnt so viel über dem Wasser, danach steigt die Vorgabe mit dem Wasser. So heizt die Therme mit kleiner Leistung und länger am Stück. Unter 12 K kann sie zu früh abschalten. 0 = aus.",
  run_pause:
    "So lange bleibt der Brenner nach einem Lauf aus, auch wenn ein Raum noch Wärme anfordert (gegen Takten): höchstens viermal so lang wie der Lauf. Sinnvoll nur mit warmem Vorlauf, z. B. 45 min bei „Vorlauf mindestens“ 50 °C. 0 = aus.",
  pause_below:
    "Liegt ein Raum mindestens so weit unter seinem Soll, entfällt die Brennerpause. Ein geplanter Anstieg beendet sie auch.",
};

/** The inputs: the numbers as typed, and the chosen room temperature. */
export type ParamDraft = Record<NumberParam, string> & {
  /** empty: a backend before 1.3.1 */
  curve_reference: CurveReference | "";
};

export const paramDraft = (params: HeatSourceParams): ParamDraft => ({
  ...(Object.fromEntries(
    // empty: a parameter a 1.3.0 backend does not send
    HEAT_SOURCE_NUMBER_KEYS.map((key) => [
      key,
      String((params as Partial<HeatSourceParams>)[key] ?? ""),
    ]),
  ) as Record<NumberParam, string>),
  curve_reference: (params as Partial<HeatSourceParams>).curve_reference ?? "",
});

/**
 * The parameters changed while the form is open: the inputs the user has not touched
 * follow them, and they are what the form's changes are compared to from now on.
 */
export function followParams(
  form: { initial: HeatSourceParams; draft: ParamDraft },
  params: HeatSourceParams,
): void {
  const before = paramDraft(form.initial);
  const after = paramDraft(params);
  for (const key of HEAT_SOURCE_PARAMS_KEYS)
    if (form.draft[key] === before[key]) Object.assign(form.draft, { [key]: after[key] });
  form.initial = params;
}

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
  const reference = draft.curve_reference;
  if (reference !== "" && reference !== initial.curve_reference) values.curve_reference = reference;
  for (const key of HEAT_SOURCE_NUMBER_KEYS) {
    const text = draft[key].trim().replace(",", ".");
    const value = Number(text);
    // a 1.3.0 backend does not know every parameter; untouched values are not sent
    if ((initial[key] as number | undefined) === undefined && text === "") continue;
    if (text !== "" && value === initial[key]) continue;
    const error = valueError(key, text === "" ? NaN : value);
    if (error !== null) return { error };
    values[key] = value;
  }
  const merged = { ...current, ...values };
  if (merged.flow_min > merged.flow_max) return { error: CROSSED_LIMITS };
  return { values };
}

const CROSSED_LIMITS = "„Vorlauf mindestens“ darf nicht über „Vorlauf höchstens“ liegen.";

/** Why `value` cannot be saved; null if it can. */
function valueError(key: NumberParam, value: number): string | null {
  const label = PARAM_LABELS[key];
  if (!Number.isFinite(value)) return `„${label}“: Bitte eine Zahl eingeben.`;
  const { minimum: low, maximum: high } = HEAT_SOURCE_PARAMS_META[key];
  return value < low || value > high
    ? `„${label}“ muss zwischen ${low.toLocaleString("de-DE")} und ${high.toLocaleString("de-DE")} liegen.`
    : null;
}

/** What is wrong while typing; an empty field is not wrong yet. */
export function draftProblem(
  initial: HeatSourceParams,
  current: HeatSourceParams,
  draft: ParamDraft,
): { invalid: NumberParam[]; message: string | null; crossed: boolean } {
  const invalid: NumberParam[] = [];
  let message: string | null = null;
  const typed: Partial<Record<NumberParam, number>> = {};
  for (const key of HEAT_SOURCE_NUMBER_KEYS) {
    const text = draft[key].trim().replace(",", ".");
    const value = Number(text);
    if (text === "" || value === initial[key]) continue;
    const error = valueError(key, value);
    if (error === null) typed[key] = value;
    else {
      invalid.push(key);
      message ??= error;
    }
  }
  const merged = { ...current, ...typed };
  const crossed = merged.flow_min > merged.flow_max;
  if (crossed) {
    invalid.push("flow_min", "flow_max");
    message ??= CROSSED_LIMITS;
  }
  return { invalid, message, crossed };
}

/** Short explanations behind the ⓘ buttons: [term, text]. */
export const INFO = {
  gas: [
    "Geschätzter Gasverbrauch",
    "Die Therme zählt, wie viel Energie ihr Brenner umsetzt. Aus deinen Ablesungen des Gaszählers errechnet Heizplan, wie viel Gas dazu gehört; weitere Ablesungen machen die Schätzung genauer. Hängt noch ein anderes Gasgerät am selben Zähler (z. B. Herd oder Durchlauferhitzer), verfälscht es das Ergebnis. Im Energie-Dashboard von Home Assistant lässt sich der Sensor „Gasverbrauch (geschätzt)“ oder der in kWh als Gasquelle auswählen, nur einer von beiden.",
  ],
  proposal: [
    "Vorschlag",
    "Der Vorlauf, den Heizplan aus dem Wärmebedarf der Räume berechnet. Nur im Modus „Aktiv“ wird er an die Therme geschickt, dort mit sanftem Start; solange der Brenner läuft, wird nicht gesenkt.",
  ],
  curve: [
    "Heizkurve",
    "Je kälter es draußen ist, desto höher ist der Ausgangswert des Vorlaufs; die Steigung legt fest, wie stark. Gerechnet wird ab der Raumtemperatur: der Solltemperatur des Raums, der den höchsten Vorlauf braucht, der mittleren aller heizenden Räume oder einer festen (wählbar in den Vorlauf-Parametern). Heizkörper brauchen bei mildem Wetter etwas mehr, als eine Gerade ergibt; dafür sorgt die Krümmung.",
  ],
  base: ["Grundwert", "Ohne Außentemperatur beginnt die Rechnung mit diesem festen Vorlauf."],
  bonus: [
    "Zuschlag",
    "Je weiter der maßgebliche Raum unter seinem Ziel liegt, desto mehr wird aufgeschlagen.",
  ],
  limits: [
    "Grenzen",
    "Der Vorlauf bleibt zwischen Mindest- und Höchstwert und nie über dem Maximum der Therme (d.71).",
  ],
  adjust: [
    "Anpassung der Steuerung",
    "Die Steuerung weicht hier vom berechneten Vorlauf ab, um die Therme zu schonen. „Sanfter Start“: Die Vorgabe steigt mit dem Wasser, so bleibt die Leistung klein und der Lauf wird länger. „Vorlauf bleibt“: Bei brennendem Brenner wird nicht gesenkt, sonst ginge er aus. „Anheben wartet“: Nach einem Lauf macht die Therme von selbst eine Pause. Ein höherer Vorlauf könnte sie abbrechen und einen weiteren kurzen Lauf auslösen, deshalb gilt so lange der bisherige Wert, höchstens 30 Minuten. Beim Beobachten nur im Probelauf.",
  ],
  result: [
    "Ergebnis",
    "Der Vorlauf, den Heizplan im Modus „Aktiv“ sendet, beim Beobachten senden würde.",
  ],
  foreign: [
    "Raumregler",
    "Lila Linie im Verlauf: der Vorlauf-Sollwert, den der Raumregler am eBUS (z. B. calorMATIC/VRT 350) per SetMode an die Therme schickt. Lücken bedeuten: der Raumregler sperrt das Heizen.",
  ],
  modulation: [
    "Modulation",
    "Angeforderte Brennerleistung in Prozent; 100 % ist die volle Heizleistung bis d.00. Unbekannt (–) bei ausgeschaltetem Brenner und bis zum ersten sicheren Wert kurz nach dem Start.",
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
      return "Der Brenner taktet: viele kurze Läufe. Meist braucht das Haus gerade weniger, als die Therme mindestens liefert. Im Modus „Aktiv“ helfen ein höherer Mindest-Vorlauf (z. B. 50 °C bei Heizkörpern) und eine Brennerpause nach jedem Lauf. Eine kleinere Teillast (d.00) begrenzt nur die Höchstleistung und hilft dagegen nicht.";
    case "low_spread":
      return `Vor- und Rücklauf liegen nah beieinander (${fmt(source.spread)} K): Vielleicht fließt warmes Wasser über ein Überströmventil gleich zurück, oder die Heizkörper nehmen gerade wenig Wärme ab. Beim nächsten Termin den Heizungsbauer fragen.`;
    case "pump_postrun":
      return "Die Pumpe läuft nach dem Brenner nur kurz nach. Mit einem längeren Nachlauf (d.01, 15 bis 20 Minuten) kommt mehr Restwärme aus Therme und Rohren in die Heizkörper. Umstellen von Hand oder durch den Heizungsbauer.";
  }
}

export type Series = "flow" | "return" | "proposal" | "foreign" | "control" | "outdoor";
/** What the legend shows and hides. */
export type LineId = Series | "flame" | "state";

/**
 * The lines of the curve in drawing order; `smooth`: a measurement, not a setpoint.
 * "control" is drawn as steps, not averaged, and below the proposal so that the dashed
 * proposal stays visible where both are equal. Its label fits both modes: the history
 * spans what was sent and what the dry run would have sent.
 */
export const SERIES: readonly { id: Series; label: string; smooth: boolean }[] = [
  { id: "flow", label: "Vorlauf", smooth: true },
  { id: "return", label: "Rücklauf", smooth: true },
  { id: "control", label: "Vorlauf der Steuerung", smooth: false },
  { id: "proposal", label: "Vorschlag", smooth: false },
  { id: "foreign", label: "Raumregler", smooth: false },
  // on its own scale, at the right side
  { id: "outdoor", label: "Außen", smooth: true },
];

/** The entities of the curve: translation key on the device "Therme". */
export const CURVE_ENTITIES = {
  flow: ["sensor", "boiler_flow"],
  return: ["sensor", "boiler_return"],
  proposal: ["sensor", "flow_proposal"],
  foreign: ["sensor", "controller_flow"],
  control: ["sensor", "control_flow"],
  outdoor: ["sensor", "outdoor_temperature"],
  flame: ["binary_sensor", "burner"],
  state: ["sensor", "heat_source_control"],
  // not drawn: tells whether a state was sent or only tried
  mode: ["select", "heat_source_mode"],
} as const satisfies Record<LineId | "mode", readonly [string, string]>;

/** Entity ids of the curve; a disabled or missing entity is left out. */
export type CurveEntities = Partial<Record<LineId | "mode", string>>;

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
  /** what the control did (or tried) */
  states: StateSegment<ControlStatus>[];
  modes: StateSegment<HeatSourceMode>[];
}

export interface StateSegment<T> {
  from: number;
  to: number;
  state: T;
}

/** The statuses of the sensor "Steuerung", in the order of the key: [active, dry, unknown]. */
export const STATE_NAMES: Record<ControlStatus, readonly [string, string, string]> = {
  heating: ["heizt", "würde heizen", "Heizen"],
  waiting: ["wartet", "würde warten", "Warten"],
  blocked: ["gesperrt", "würde sperren", "Gesperrt"],
  silent: ["sendet nichts", "würde nichts senden", "Sendet nichts"],
  fault: ["Wartezeit nach Störung", "würde nicht freigeben", "Störung"],
};

/** The times of the history in which a sensor had one of `known`; a state holds until the next. */
export function stateSegments<T extends string>(
  rows: readonly HistoryRow[],
  from: number,
  to: number,
  known: readonly T[],
): StateSegment<T>[] {
  const segments: StateSegment<T>[] = [];
  rows.forEach((row, i) => {
    const a = Math.max(from, (row.lu ?? 0) * 1000);
    const b = Math.min(to, (rows[i + 1]?.lu ?? to / 1000) * 1000);
    const state = known.find((s) => s === row.s);
    if (state === undefined || b <= a) return;
    const last = segments.at(-1);
    if (last?.state === state && last.to >= a) last.to = b;
    else segments.push({ from: a, to: b, state });
  });
  return segments;
}

/** "Steuerung: wartet" at the time `t`; null where nothing is recorded. */
export function stateAt(data: Pick<HeatChartData, "states" | "modes">, t: number): string | null {
  const at = <T>(list: readonly StateSegment<T>[]): T | undefined =>
    [...list].reverse().find((s) => s.from <= t && t <= s.to)?.state;
  const state = at(data.states);
  if (state === undefined) return null;
  const mode = at(data.modes);
  const [active, dry, neutral] = STATE_NAMES[state];
  return `Steuerung: ${mode === "active" ? active : mode === "observe" ? dry : neutral}`;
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
    control: linesOf("control"),
    outdoor: linesOf("outdoor"),
  };
  const burner = entities.flame
    ? burnerSegments(rowsOf(entities.flame), from, to).filter((s) => s.on !== null)
    : [];
  const flame = burner.filter((s) => s.on).map((s): [number, number] => [s.from, s.to]);
  const statesOf = <T extends string>(
    entity: string | undefined,
    known: readonly T[],
  ): StateSegment<T>[] => (entity ? stateSegments(rowsOf(entity), from, to, known) : []);
  return {
    from,
    to,
    lines,
    flame,
    burner,
    states: statesOf(entities.state, Object.keys(STATE_NAMES) as ControlStatus[]),
    modes: statesOf(entities.mode, HEAT_SOURCE_ENUMS.mode),
  };
}

export interface Axis {
  lo: number;
  hi: number;
  /** the values that get a label */
  ticks: number[];
}

/** yAxis labels every 1-2 K, too dense for the range of a boiler. */
function sparseAxis([min, max]: readonly [number, number]): Axis {
  const { lo, hi, ticks } = yAxis(min, max);
  const step = hi - lo > 24 ? 10 : hi - lo > 8 ? 4 : 2;
  return { lo, hi, ticks: ticks.filter((v) => v % step === 0) };
}

/**
 * The scales of the lines `visible` within the window: the boiler's temperatures at
 * the left, the outdoor temperature (at least 4 K) at the right; null: no scale.
 */
export function chartAxes(
  data: HeatChartData,
  visible: readonly Series[],
  window: TimeWindow,
): { left: Axis | null; right: Axis | null } {
  const temperatures = visible.filter((id) => id !== "outdoor");
  const left = valueRange(
    temperatures.flatMap((id) => data.lines[id]),
    window,
  );
  const right = visible.includes("outdoor") ? valueRange(data.lines.outdoor, window) : null;
  return {
    left: temperatures.length ? sparseAxis(left ?? [30, 50]) : null,
    right: right && sparseAxis(right),
  };
}

const HIDDEN_KEY = "heizplan-heat-chart-hidden";

/** The lines hidden in this browser; nothing without storage or with unknown content. */
export function readHidden(): Set<LineId> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? "[]");
    const ids = Object.keys(CURVE_ENTITIES).filter((id) => id !== "mode") as LineId[];
    return new Set(Array.isArray(stored) ? ids.filter((id) => stored.includes(id)) : []);
  } catch {
    return new Set();
  }
}

export function writeHidden(hidden: ReadonlySet<LineId>): void {
  try {
    localStorage.setItem(HIDDEN_KEY, JSON.stringify([...hidden]));
  } catch {
    // private mode or full: the selection lasts as long as the card
  }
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

/** The value of a step line at `t`; undefined in a gap. */
export function stepValue(lines: readonly (readonly Point[])[], t: number): number | undefined {
  for (const line of lines) {
    const first = line[0];
    const last = line[line.length - 1];
    if (!first || !last || t < first.t || t > last.t) continue;
    // at a step the later point wins
    for (let i = line.length - 1; i >= 0; i--) {
      const point = line[i];
      if (point && point.t <= t) return point.v;
    }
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
  permanent: "Dauerlauf",
  continuous: "Dauerlauf",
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

/** The advice for the slope of the heating curve; null: none, or set already. */
export function slopeAdviceText(
  advice: HeatSourceSlopeAdvice | null | undefined,
  slope: number,
): { title: string; reason: string } | null {
  if (!advice || advice.slope === slope) return null;
  const n = (v: number): string => v.toLocaleString("de-DE", { maximumFractionDigits: 1 });
  const steeper = advice.slope > slope;
  return {
    title: `Heizkurve etwas ${steeper ? "steiler" : "flacher"}: ${n(advice.slope)} statt ${n(slope)}`,
    reason: steeper
      ? `Der maßgebende Raum lag an ${advice.days} Tagen im Mittel ${n(advice.lack ?? 0)} K unter dem Soll, obwohl er schon lange geheizt wurde.`
      : `Obwohl es draußen kalt war, brauchten die Räume an ${advice.days} Tagen nur ${Math.round(advice.duty * 100)} % der Zeit Wärme. Weniger warmes Wasser dürfte reichen.`,
  };
}

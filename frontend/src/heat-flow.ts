/**
 * How the flow of the boiler comes about: the formula of the integration
 * (`logic.flow_parts`), the steps shown in the card and the curves of the preview in
 * the parameter form. Pure, no DOM.
 */

import { fmt } from "./format";
import {
  HEAT_SOURCE_PARAMS_KEYS,
  HEAT_SOURCE_PARAMS_META,
  type HeatSource,
  type HeatSourceFlowParts,
  type HeatSourceParams,
} from "./types";

/** Python's `round`: ties go to the even number. */
function roundEven(x: number): number {
  const r = Math.round(x);
  return r - x === 0.5 && r % 2 !== 0 ? r - 1 : r;
}

/** The limits of the flow: d.71 of the boiler wins over `flow_min`. */
function limits(params: HeatSourceParams, flowsetMax?: number | null): [number, number] {
  const high = Math.min(params.flow_max, flowsetMax ?? params.flow_max);
  return [Math.min(params.flow_min, high), high];
}

/** `logic.base_flow`: a radiator exponent of 1 (or none, before 1.3.1) is a straight line. */
function baseFlow(params: HeatSourceParams, outdoor: number | null): number {
  if (outdoor === null) return params.flow_base;
  const exponent = (params.curve_exponent as number | undefined) ?? 1;
  return 20 + params.curve_slope * 30 * (Math.max(0, 20 - outdoor) / 30) ** (1 / exponent);
}

/** Base or heating curve plus gain x demand of the neediest room, before the limits. */
function rawFlow(params: HeatSourceParams, outdoor: number | null, kelvin: number): number {
  return baseFlow(params, outdoor) + params.gain * Math.max(0, kelvin);
}

/**
 * The formula at one point, the only one the previews draw and compute with: `y` within
 * the limits (not yet rounded), `capped` when a limit holds it.
 */
export function flowAt(
  params: HeatSourceParams,
  outdoor: number | null,
  kelvin: number,
  flowsetMax?: number | null,
): { y: number; capped: boolean } {
  const [low, high] = limits(params, flowsetMax);
  const raw = rawFlow(params, outdoor, kelvin);
  // a rounding error of the formula is no cap
  return {
    y: Math.min(high, Math.max(low, raw)),
    capped: raw > high + 1e-9 || raw < low - 1e-9,
  };
}

export function flowParts(
  params: HeatSourceParams,
  outdoor: number | null,
  kelvin: number,
  flowsetMax?: number | null,
): HeatSourceFlowParts {
  const [low, high] = limits(params, flowsetMax);
  const bonus = params.gain * Math.max(0, kelvin);
  const { y } = flowAt(params, outdoor, kelvin, flowsetMax);
  const flow = roundEven(y * 2) / 2;
  return { base: rawFlow(params, outdoor, 0), outdoor, bonus, low, high, flow };
}

/* ---------- steps ---------- */

export type StepId = "curve" | "base" | "bonus" | "limits" | "adjust" | "result";

export interface Step {
  id: StepId;
  name: string;
  formula: string;
  value: string;
  /** the bar in °C */
  from: number;
  to: number;
  /** limits only: the value within the band */
  mark?: number;
}

export interface Steps {
  rows: Step[];
  /** ends of the temperature axis in °C */
  lo: number;
  hi: number;
}

const degrees = (value: number): string => `${fmt(value)} °C`;
/** "10", "7,5" */
const short = (value: number): string =>
  value.toLocaleString("de-DE", { maximumFractionDigits: 1 });
/** "3,0", "(−5,0)" */
const operand = (value: number): string => (value < 0 ? `(−${fmt(-value)})` : fmt(value));

/** What the control (in observe: its dry run) made of the proposed flow; null: nothing. */
function adjustStep(source: HeatSource, proposed: number): Step | null {
  const { control, params } = source;
  if (control?.flow == null) return null;
  const { flow, why, adjusted, basis } = control;
  const step = (name: string, formula: string): Step => ({
    id: "adjust",
    name,
    formula,
    value: `→ ${degrees(flow)}`,
    from: Math.min(proposed, flow),
    to: Math.max(proposed, flow),
  });
  if (why === "lowered") return step("Abgesenkt – wenig Bedarf", "Mindest-Vorlauf");
  switch (adjusted) {
    case "ramp":
      return step(
        "Anstieg begrenzt",
        flow === basis
          ? `hält ${fmt(basis)} °C · höchstens alle ${short(params.ramp_every)} min`
          : `zuletzt ${fmt(basis)} + ${short(params.ramp_step)} K`,
      );
    case "start":
      return step("Startvorlauf", "gemessen + 10 K");
    case "lockout":
      return step("Sperrzeit der Therme", `hält ${degrees(flow)}`);
    case "burn":
      return step("Junger Brennerlauf", `hält ${degrees(flow)}`);
    case "limit":
      return step("Grenze der Therme", "halbe Grad unter der Grenze");
    default:
      return null;
  }
}

function curveFormula({ curve_slope, curve_exponent }: HeatSourceParams, outdoor: number): string {
  if (((curve_exponent as number | undefined) ?? 1) === 1)
    return `20 + ${fmt(curve_slope)} × (20 − ${operand(outdoor)})`;
  return `außen ${fmt(outdoor)} °C · Steigung ${short(curve_slope)} · Krümmung ${curve_exponent.toLocaleString("de-DE")}`;
}

/** The steps from the heating curve to the flow; null without demand. */
export function flowSteps(source: HeatSource, room: string | undefined): Steps | null {
  const { proposal, params, device, control } = source;
  const parts = proposal?.parts;
  if (!proposal || !parts) return null;
  const { base, outdoor, bonus, low, high, flow } = parts;
  const sum = base + bonus;
  const active = source.mode === "active";
  // the control also runs (dry) while observing
  const result = control ? control.flow : active ? null : flow;
  const adjust = adjustStep(source, flow);
  const flowset = device.flowset_max;
  const limit =
    sum > high
      ? `begrenzt auf ${degrees(flow)}`
      : sum < low
        ? `angehoben auf ${degrees(flow)}`
        : `innerhalb – ${Math.abs(sum - flow) < 0.05 ? "bleibt" : "gerundet"} ${degrees(flow)}`;
  const values = [base, sum, low, high, result ?? flow, adjust?.from ?? flow, adjust?.to ?? flow];
  const lo = Math.min(20, Math.floor(Math.min(...values) / 10) * 10);
  const hi = Math.max(70, Math.ceil(Math.max(...values) / 10) * 10);
  const rows: Step[] = [
    {
      ...(outdoor === null
        ? { id: "base", name: "Grundwert", formula: "ohne Außentemperatur" }
        : {
            id: "curve",
            name: "Heizkurve",
            formula: curveFormula(params, outdoor),
          }),
      value: degrees(base),
      from: lo,
      to: base,
    },
    {
      id: "bonus",
      name: "+ Zuschlag",
      formula: `${short(params.gain)} K/K × ${fmt(proposal.kelvin)} K${room ? ` · ${room}` : ""}`,
      value: `+${fmt(bonus)} K → ${degrees(sum)}`,
      from: base,
      to: sum,
    },
    {
      id: "limits",
      name: "Grenzen",
      formula: `${short(params.flow_min)}–${short(params.flow_max)} °C${
        flowset === undefined ? "" : ` · d.71 ${short(flowset)} °C`
      }`,
      value: limit,
      from: low,
      to: high,
      mark: flow,
    },
    ...(adjust ? [adjust] : []),
    {
      id: "result",
      name: active ? "Gesendet" : control ? "Würde senden" : "Vorschlag",
      formula: "",
      value: result === null ? "nichts" : degrees(result),
      from: lo,
      to: result ?? lo,
    },
  ];
  return { rows, lo, hi };
}

/** Instead of the steps: only the active control really blocks the boiler. */
export function noDemandText({ mode, control }: HeatSource): string {
  const blocked = mode === "active" && control?.status === "blocked";
  return `Kein Bedarf${blocked ? " – Therme gesperrt" : ""}`;
}

/* ---------- preview ---------- */

/** The flow parameters that change the formula. */
export const FORMULA_KEYS = [
  "flow_min",
  "flow_max",
  "flow_base",
  "curve_slope",
  "curve_exponent",
  "gain",
] as const;

/** `saved` with what is typed into the form, as far as it can be saved. */
export function draftParams(
  initial: HeatSourceParams,
  saved: HeatSourceParams,
  draft: Record<keyof HeatSourceParams, string>,
): { params: HeatSourceParams; changed: (keyof HeatSourceParams)[] } {
  const params = { ...saved };
  const changed: (keyof HeatSourceParams)[] = [];
  for (const key of HEAT_SOURCE_PARAMS_KEYS) {
    const text = draft[key].trim().replace(",", ".");
    const value = Number(text);
    const { minimum, maximum } = HEAT_SOURCE_PARAMS_META[key];
    // untouched values are not sent; unfinished input keeps the saved one
    if (text === "" || value === initial[key] || !(value >= minimum && value <= maximum)) continue;
    params[key] = value;
    if (value !== saved[key]) changed.push(key);
  }
  return { params, changed };
}

export interface CurvePoint {
  x: number;
  y: number;
}

/** The room demands in K of the curves over the outdoor temperature. */
export const PREVIEW_DEMANDS = [0, 1, 2];

/** Points per curve: close enough for a curved formula and for the bends at the limits. */
const SAMPLES = 120;

/**
 * The flow over `from`..`to` of the outdoor temperature (at the demand `fixed`) or of
 * the demand (without outdoor temperature).
 */
export function flowCurve(
  params: HeatSourceParams,
  axis: "outdoor" | "kelvin",
  fixed: number,
  [from, to]: readonly [number, number],
  flowsetMax?: number | null,
): CurvePoint[] {
  return Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / SAMPLES;
    const { y } =
      axis === "outdoor"
        ? flowAt(params, x, fixed, flowsetMax)
        : flowAt(params, null, x, flowsetMax);
    return { x, y };
  });
}

export interface PreviewValue {
  kelvin: number;
  /** on the curve */
  y: number;
  /** as the boiler gets it (half degrees) */
  flow: number;
  capped: boolean;
}

/** What the curves show at `x`: the outdoor temperature, or without one the demand. */
export function previewValues(
  params: HeatSourceParams,
  axis: "outdoor" | "kelvin",
  x: number,
  flowsetMax?: number | null,
): PreviewValue[] {
  const outdoor = axis === "outdoor" ? x : null;
  return (axis === "outdoor" ? PREVIEW_DEMANDS : [x]).map((kelvin) => ({
    kelvin,
    ...flowAt(params, outdoor, kelvin, flowsetMax),
    flow: flowParts(params, outdoor, kelvin, flowsetMax).flow,
  }));
}

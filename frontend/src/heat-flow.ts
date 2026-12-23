/**
 * How the flow of the boiler comes about: the formula of the integration
 * (`logic.flow_parts`), the steps shown in the card and the curves of the preview in
 * the parameter form. Pure, no DOM.
 */

import { fmt } from "./format";
import {
  HEAT_SOURCE_NUMBER_KEYS,
  HEAT_SOURCE_PARAMS_META,
  type CurveReference,
  type HeatSource,
  type HeatSourceFlowParts,
  type HeatSourceParams,
} from "./types";
import type { ParamDraft } from "./heat-source-data";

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

/** Room temperature of the heating curve before 1.3.1. */
const OLD_ROOM = 20;

/** Target of the rooms that need heat; null: unknown. */
export interface RoomTargets {
  highest: number | null;
  average: number | null;
}

/** What the formula takes from the boiler and the rooms, besides the parameters. */
export interface FlowContext {
  flowsetMax?: number | null;
  targets?: RoomTargets;
}

/** The context at the moment, with the demand of the room that decides (null: none). */
export interface FlowNow extends FlowContext {
  demand: number | null;
}

/**
 * What `params` would compute with now. As `logic.proposal`: with each room's own target the
 * one with the highest flow decides, else the neediest; so it depends on the parameters.
 */
export function flowNow(
  source: Pick<HeatSource, "device" | "proposal" | "outdoor">,
  params: HeatSourceParams,
): FlowNow {
  const { device, proposal } = source;
  const average = proposal?.parts?.average ?? null;
  const saved = { target: proposal?.parts?.highest ?? null, kelvin: proposal?.kelvin ?? 0 };
  const needs = proposal?.needs ?? []; // missing before 1.3.3
  const flow = ({ target, kelvin }: typeof saved): number =>
    params.curve_reference === "highest"
      ? rawFlow(params, source.outdoor, kelvin, { targets: { highest: target, average } })
      : kelvin;
  const first =
    needs
      .map(([target, kelvin]) => ({ target, kelvin }))
      .sort((a, b) => flow(b) - flow(a) || b.kelvin - a.kelvin)[0] ?? saved;
  return {
    flowsetMax: device.flowset_max,
    targets: { highest: first.target, average },
    demand: proposal && proposal.flow !== null ? first.kelvin : null,
  };
}

/** `logic.room_reference`: the room temperature the heating curve starts from. */
export function roomReference(params: HeatSourceParams, { targets }: FlowContext = {}): number {
  const reference = params.curve_reference as CurveReference | undefined;
  if (reference === undefined) return OLD_ROOM;
  const target = reference === "fixed" ? null : (targets?.[reference] ?? null);
  if (target === null) return params.curve_room;
  const { minimum, maximum } = HEAT_SOURCE_PARAMS_META.curve_room;
  return Math.min(maximum, Math.max(minimum, target));
}

/** `logic.base_flow`: a radiator exponent of 1 (or none, before 1.3.1) is a straight line. */
function baseFlow(params: HeatSourceParams, outdoor: number | null, context: FlowContext): number {
  if (outdoor === null) return params.flow_base;
  const exponent = (params.curve_exponent as number | undefined) ?? 1;
  const room = roomReference(params, context);
  return room + params.curve_slope * 30 * (Math.max(0, room - outdoor) / 30) ** (1 / exponent);
}

/** Base or heating curve plus gain x demand of the deciding room, before the limits. */
function rawFlow(
  params: HeatSourceParams,
  outdoor: number | null,
  kelvin: number,
  context: FlowContext,
): number {
  return baseFlow(params, outdoor, context) + params.gain * Math.max(0, kelvin);
}

/**
 * The formula at one point, the only one the previews draw and compute with: `y` within
 * the limits (not yet rounded), `capped` when a limit holds it.
 */
export function flowAt(
  params: HeatSourceParams,
  outdoor: number | null,
  kelvin: number,
  context: FlowContext = {},
): { y: number; capped: boolean } {
  const [low, high] = limits(params, context.flowsetMax);
  const raw = rawFlow(params, outdoor, kelvin, context);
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
  context: FlowContext = {},
): HeatSourceFlowParts {
  const [low, high] = limits(params, context.flowsetMax);
  const bonus = params.gain * Math.max(0, kelvin);
  const { y } = flowAt(params, outdoor, kelvin, context);
  return {
    base: rawFlow(params, outdoor, 0, context),
    outdoor,
    bonus,
    low,
    high,
    flow: roundEven(y * 2) / 2,
    room: roomReference(params, context),
    highest: context.targets?.highest ?? null,
    average: context.targets?.average ?? null,
  };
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
      return step("Anheben wartet", `Brennerpause · bleibt bei ${degrees(flow)}`);
    case "fall":
      return step(
        "Absenkung begrenzt",
        flow === basis
          ? `hält ${fmt(basis)} °C · höchstens alle ${short(params.fall_every)} min`
          : (basis ?? flow) - flow > Math.max(0.5, params.fall_step)
            ? "bis zur Wassertemperatur, dann langsam"
            : `zuletzt ${fmt(basis)} − ${short(params.fall_step)} K`,
      );
    case "limit":
      return step("Grenze der Therme", "halbe Grad unter der Grenze");
    default:
      return null;
  }
}

function curveFormula(
  { curve_slope, curve_exponent }: HeatSourceParams,
  outdoor: number,
  room: number,
): string {
  if (((curve_exponent as number | undefined) ?? 1) === 1)
    return `${short(room)} + ${fmt(curve_slope)} × (${short(room)} − ${operand(outdoor)})`;
  // lines break between the terms only
  return [
    `Raum ${short(room)} °C`,
    `außen ${fmt(outdoor)} °C`,
    `Steigung ${short(curve_slope)}`,
    `Krümmung ${curve_exponent.toLocaleString("de-DE")}`,
  ]
    .map((term) => term.replaceAll(" ", "\u00a0"))
    .join(" · ");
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
            formula: curveFormula(
              params,
              outdoor,
              (parts as Partial<HeatSourceFlowParts>).room ?? OLD_ROOM,
            ),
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
  "curve_reference",
  "curve_room",
  "curve_slope",
  "curve_exponent",
  "gain",
] as const satisfies readonly (keyof HeatSourceParams)[];

/** `saved` with what is typed into the form, as far as it can be saved. */
export function draftParams(
  initial: HeatSourceParams,
  saved: HeatSourceParams,
  draft: ParamDraft,
): { params: HeatSourceParams; changed: (keyof HeatSourceParams)[] } {
  const params = { ...saved };
  const changed: (keyof HeatSourceParams)[] = [];
  const reference = draft.curve_reference;
  if (reference !== "" && reference !== initial.curve_reference) {
    params.curve_reference = reference;
    if (reference !== saved.curve_reference) changed.push("curve_reference");
  }
  for (const key of HEAT_SOURCE_NUMBER_KEYS) {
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

/** The room demands in K the preview compares over the outdoor temperature. */
export const PREVIEW_DEMANDS = [0, 1, 2, 3];
/** Without demand: the curve highlighted as an example. */
export const EXAMPLE_DEMAND = 1;

/** The grey curves: those too close to the highlighted one would only hide it. */
export const comparisonDemands = (highlighted: number): number[] =>
  PREVIEW_DEMANDS.filter((k) => Math.abs(k - highlighted) >= 0.5);

/** The demands the tooltip lists: the fixed ones and the current one. */
export const listedDemands = (current: number | null): number[] =>
  [...new Set([...PREVIEW_DEMANDS, ...(current === null ? [] : [current])])].sort((a, b) => a - b);

/** "0", "1,9" */
const kelvinNumber = (value: number): string =>
  value.toLocaleString("de-DE", { maximumFractionDigits: 1 });

export interface CurveName {
  text: string;
  /** height in px */
  y: number;
  highlighted: boolean;
}

/**
 * The names at the right ends of the curves, at their real height: names that would
 * overlap (closer than `gap` px) become one ("0–1 K").
 */
export function curveNames(
  ends: readonly { kelvin: number; y: number; highlighted: boolean }[],
  gap = 13,
): CurveName[] {
  const groups: (typeof ends)[number][][] = [];
  for (const end of [...ends].sort((a, b) => a.y - b.y)) {
    const group = groups[groups.length - 1];
    const last = group?.[group.length - 1];
    if (group && last && end.y - last.y < gap) group.push(end);
    else groups.push([end]);
  }
  return groups.map((group) => {
    const kelvins = group.map((e) => e.kelvin);
    const [low, high] = [Math.min(...kelvins), Math.max(...kelvins)];
    return {
      text: `${low === high ? "" : `${kelvinNumber(low)}–`}${kelvinNumber(high)} K`,
      y: group.reduce((sum, e) => sum + e.y, 0) / group.length,
      highlighted: group.some((e) => e.highlighted),
    };
  });
}

/**
 * The line under the preview: what the edited parameters change now, and if nothing,
 * which limit holds it.
 */
export function previewStatus(
  source: Pick<HeatSource, "proposal" | "params" | "outdoor" | "device">,
  edited: HeatSourceParams,
  changed: boolean,
): string {
  const context = flowNow(source, edited);
  const kelvin = context.demand;
  if (kelvin === null) return "Zurzeit kein Bedarf";
  if (!changed) return "";
  const { outdoor } = source;
  const flowset = context.flowsetMax;
  const was = flowNow(source, source.params);
  const before = flowParts(source.params, outdoor, was.demand ?? 0, was).flow;
  const after = flowParts(edited, outdoor, kelvin, context);
  if (before !== after.flow) return `Jetzt: ${fmt(before)} → ${fmt(after.flow)} °C`;
  const { y, capped } = flowAt(edited, outdoor, kelvin, context);
  let why = "";
  if (capped && y >= after.high)
    why =
      flowset != null && flowset < edited.flow_max
        ? " – begrenzt durch die Therme (d.71)"
        : " – begrenzt durch „Vorlauf höchstens“";
  else if (capped) why = " – begrenzt durch „Vorlauf mindestens“";
  return `Jetzt unverändert ${fmt(after.flow)} °C${why}`;
}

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
  context: FlowContext = {},
): CurvePoint[] {
  return Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / SAMPLES;
    const { y } =
      axis === "outdoor" ? flowAt(params, x, fixed, context) : flowAt(params, null, x, context);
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

/**
 * What the curves show at `x`: the outdoor temperature (for each of `demands`), or
 * without one the demand.
 */
export function previewValues(
  params: HeatSourceParams,
  axis: "outdoor" | "kelvin",
  x: number,
  context: FlowContext = {},
  demands: readonly number[] = PREVIEW_DEMANDS,
): PreviewValue[] {
  const outdoor = axis === "outdoor" ? x : null;
  return (axis === "outdoor" ? demands : [x]).map((kelvin) => ({
    kelvin,
    ...flowAt(params, outdoor, kelvin, context),
    flow: flowParts(params, outdoor, kelvin, context).flow,
  }));
}

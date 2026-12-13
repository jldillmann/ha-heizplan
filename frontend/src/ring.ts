/** Heat-demand ring around the flame icon of a room. */

import { html, type TemplateResult } from "lit";
import { icon } from "./components";
import type { HassEntityAttributes } from "./hass";
import type { RoomHeat } from "./types";

const RADIUS = 17;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/** a gap of this many °C fills the whole ring */
export const FULL_RING_GAP = 3;

/** Missing heat as a fraction of the ring (0 = target reached, 1 = full). */
export function heatDemand(current: unknown, target: unknown): number {
  const c = Number(current);
  const t = Number(target);
  if (current == null || target == null || Number.isNaN(c) || Number.isNaN(t)) return 0;
  return Math.max(0, Math.min(1, (t - c) / FULL_RING_GAP));
}

/** `blocked_by` of Better Thermostat in summer mode (outdoor temperature above its cut-off) */
export const SUMMER_MODE = "no_call_for_heat";
/** `hvac_action` values of a thermostat that heats now (`engine.HEATING_ACTIONS`) */
const HEATING_ACTIONS: readonly unknown[] = ["heating", "preheating"];

export interface HeatView {
  /** ring fill, 0 = target reached, 1 = full */
  demand: number;
  /** the flame is lit: the thermostat heats now */
  flame: boolean;
  /** planned target in °C (colour of the ring), if known */
  target: number | null;
  /** Better Thermostat does not heat because it is warm outside */
  summer: boolean;
}

/**
 * What the ring and the flame show. Rooms with a plan and all Better Thermostats
 * come from the integration (`data.heat`: demand, heating, blocked by); for other
 * climate entities the card falls back to the climate attributes of the thermostat, by the same rule
 * as `engine.heat_demand`: the flame only by `hvac_action` (`call_for_heat` is
 * shared by all rooms and only the summer-mode flag); neither flame nor demand in
 * summer mode, with an open window, switched off (`hvacOff`) or whenever Better
 * Thermostat reports `heating_blocked_by`.
 */
export function heatView(
  heat: RoomHeat | undefined,
  attributes: HassEntityAttributes,
  hvacOff = false,
): HeatView {
  if (heat) {
    return {
      demand: Math.max(0, Math.min(1, heat.demand / FULL_RING_GAP)),
      flame: heat.heating,
      target: heat.target_temperature ?? attributes.temperature ?? null,
      summer: heat.blocked_by === SUMMER_MODE,
    };
  }
  const target = attributes.temperature ?? null;
  const blocked = attributes.heating_blocked_by;
  const summer = attributes.call_for_heat === false || blocked === SUMMER_MODE;
  const mayHeat = !summer && !attributes.window_open && !hvacOff && !blocked;
  return {
    demand: mayHeat ? heatDemand(attributes.current_temperature, target) : 0,
    flame: mayHeat && HEATING_ACTIONS.includes(attributes.hvac_action),
    target,
    summer,
  };
}

/** `offline`: grey ring without the target colour, the symbol of a missing connection instead of the flame. */
export function renderRing(
  demand: number,
  color: string,
  flame: boolean,
  offline = false,
): TemplateResult {
  return html`<span
    class="ring ${flame ? "heating" : ""} ${offline ? "off" : ""}"
    aria-hidden="true"
  >
    <svg viewBox="0 0 40 40">
      <circle class="track" cx="20" cy="20" r=${RADIUS} />
      <circle
        class="arc"
        cx="20"
        cy="20"
        r=${RADIUS}
        stroke=${color}
        opacity=${demand > 0 && !offline ? 1 : 0}
        stroke-dasharray="${CIRCUMFERENCE * demand} ${CIRCUMFERENCE}"
        transform="rotate(-90 20 20)"
      />
    </svg>
    <span class="flame" style=${flame ? `color:${color}` : ""}
      >${icon(offline ? "wifi-off" : "fire")}</span
    >
  </span>`;
}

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

export interface HeatView {
  /** ring fill, 0 = target reached, 1 = full */
  demand: number;
  /** the flame is lit: Better Thermostat calls for heat */
  flame: boolean;
  /** planned target in °C (colour of the ring), if known */
  target: number | null;
}

/**
 * What the ring and the flame show. A room with a plan comes from the
 * integration (`data.heat`: demand and call for heat); for other rooms the
 * card falls back to the climate attributes of the thermostat.
 */
export function heatView(heat: RoomHeat | undefined, attributes: HassEntityAttributes): HeatView {
  if (heat) {
    return {
      demand: Math.max(0, Math.min(1, heat.demand / FULL_RING_GAP)),
      flame: heat.call_for_heat,
      target: heat.target_temperature ?? attributes.temperature ?? null,
    };
  }
  const target = attributes.temperature ?? null;
  const call = attributes.call_for_heat;
  return {
    demand: heatDemand(attributes.current_temperature, target),
    flame: typeof call === "boolean" ? call : attributes.hvac_action === "heating",
    target,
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

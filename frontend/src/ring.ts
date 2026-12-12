/** Heat-demand ring around the flame icon of a room. */

import { html, type TemplateResult } from "lit";
import { icon } from "./components";

const RADIUS = 17;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/** a gap of this many °C fills the whole ring */
export const FULL_RING_GAP = 3;
/** below this gap the target counts as reached (flame shown inactive) */
export const REACHED_GAP = 0.2;

/** Missing heat as a fraction of the ring (0 = target reached, 1 = full). */
export function heatDemand(current: unknown, target: unknown): number {
  const c = Number(current);
  const t = Number(target);
  if (current == null || target == null || Number.isNaN(c) || Number.isNaN(t)) return 0;
  return Math.max(0, Math.min(1, (t - c) / FULL_RING_GAP));
}

export function renderRing(demand: number, color: string, heating: boolean): TemplateResult {
  const active = heating || demand * FULL_RING_GAP > REACHED_GAP;
  return html`<span class="ring ${heating ? "heating" : ""}" aria-hidden="true">
    <svg viewBox="0 0 40 40">
      <circle class="track" cx="20" cy="20" r=${RADIUS} />
      <circle
        class="arc"
        cx="20"
        cy="20"
        r=${RADIUS}
        stroke=${color}
        opacity=${demand > 0 ? 1 : 0}
        stroke-dasharray="${CIRCUMFERENCE * demand} ${CIRCUMFERENCE}"
        transform="rotate(-90 20 20)"
      />
    </svg>
    <span class="flame" style=${active ? `color:${color}` : ""}>${icon("fire")}</span>
  </span>`;
}

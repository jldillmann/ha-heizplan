/**
 * Manual control of a room right now: −/+ for the thermostat's target
 * (in the room head, or on top of the opened room where the head has no
 * room for it) and the preset selection.
 *
 * The target goes straight to the thermostat (`climate.set_temperature`);
 * Heizplan's override watch takes it as a manual change with the configured
 * duration, as if it had been set on the device.
 */

import { html, nothing, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { presetModes } from "./entities";
import { fmt, presetName, slotLabel } from "./format";
import { icon } from "./components";
import type { HassEntityAttributes } from "./hass";
import type { ResolvedConfig } from "./types";

/** quiet time after the last press before the one call goes out */
export const DEBOUNCE_MS = 600;
const timers = new Map<string, ReturnType<typeof setTimeout>>();

export const canBoost = (card: HeizplanCard, entityId: string): boolean =>
  card.data?.decisions[entityId]?.can_boost ?? false;

export interface Limits {
  min: number;
  max: number;
}

const finite = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isFinite(v) ? v : undefined;

/** Range of the target: the thermostat's own min_temp/max_temp, else the card's. */
export function targetLimits(attributes: HassEntityAttributes, config: ResolvedConfig): Limits {
  return {
    min: finite(attributes.min_temp) ?? config.min_temp,
    max: finite(attributes.max_temp) ?? config.max_temp,
  };
}

/** `current` moved by `delta`, rounded to 0.1 and kept inside the limits. */
export function nextTarget(current: number, delta: number, limits: Limits): number {
  const v = Math.round((current + delta) * 10) / 10;
  return Math.max(limits.min, Math.min(limits.max, v));
}

/** The target shown for a room: the pending one of −/+ or the thermostat's. */
export function shownTarget(card: HeizplanCard, entityId: string): number | undefined {
  const pending = card.manualPending[entityId];
  if (pending !== undefined) return pending;
  return finite(card.hass?.states[entityId]?.attributes.temperature);
}

/** Press −/+: move the pending target; one call goes out when the presses stop. */
export function stepTarget(card: HeizplanCard, entityId: string, delta: number): void {
  const attributes = card.hass?.states[entityId]?.attributes;
  const shown = shownTarget(card, entityId);
  if (!attributes || shown === undefined) return;
  const v = nextTarget(shown, delta, targetLimits(attributes, card.config));
  card.manualPending[entityId] = v;
  card.requestUpdate();
  clearTimeout(timers.get(entityId));
  timers.set(
    entityId,
    setTimeout(() => {
      timers.delete(entityId);
      void card
        .run(() => card.api.setTemperature(entityId, v))
        .finally(() => {
          // the target may have been pressed again meanwhile
          if (card.manualPending[entityId] === v) delete card.manualPending[entityId];
          card.requestUpdate();
        });
    }, DEBOUNCE_MS),
  );
}

/**
 * −/+ for the target of a room. `place` "head": two small buttons beside the
 * temperatures (wide cards); "top": with the value, on top of the opened room
 * (narrow cards). CSS shows the one that fits.
 */
export function renderQuickStep(
  card: HeizplanCard,
  entityId: string,
  place: "head" | "top",
): TemplateResult {
  const name = card.name(entityId);
  const shown = shownTarget(card, entityId);
  const attributes = card.hass?.states[entityId]?.attributes ?? {};
  const limits = targetLimits(attributes, card.config);
  const step = card.config.step;
  const button = (delta: number, label: string, symbol: string): TemplateResult =>
    html`<button
      class="qbtn"
      aria-label="${name} ${label}"
      title="Soll ${label}"
      ?disabled=${shown === undefined || (delta < 0 ? shown <= limits.min : shown >= limits.max)}
      @click=${(e: Event) => {
        e.stopPropagation();
        stepTarget(card, entityId, delta);
      }}
    >
      ${icon(symbol)}
    </button>`;
  return html`<div class="qstep ${place}" role="group" aria-label="Soll ${name} jetzt">
    ${place === "top" ? html`<span class="qlbl">Soll jetzt</span>` : nothing}
    ${button(-step, "kälter", "minus")}
    ${
      place === "top"
        ? html`<span class="tnow"><span class="live-tgt">${fmt(shown)}</span> °C</span>`
        : nothing
    }
    ${button(step, "wärmer", "plus")}
  </div>`;
}

/** Preset of the thermostat right now. */
export function renderPreset(card: HeizplanCard, entityId: string): TemplateResult {
  const state = card.hass?.states[entityId];
  const presets = presetModes(card.hass as NonNullable<HeizplanCard["hass"]>, entityId);
  const temps = card.presetTemps(entityId);
  const current = state?.attributes.preset_mode ?? "none";
  if (!presets.length)
    return html`<div class="nowctl"><span class="sub">Keine Presets</span></div>`;
  return html`<div class="nowctl">
    <select
      aria-label="Preset"
      @change=${(e: Event) => {
        const el = e.target as HTMLSelectElement;
        el.blur();
        void card.run(() => card.api.setPreset(entityId, el.value));
      }}
    >
      ${["none", ...presets].map(
        (p) =>
          html`<option value=${p} ?selected=${current === p}>
            ${p === "none" ? presetName(p) : slotLabel({ t: "", preset: p }, temps)}
          </option>`,
      )}
    </select>
  </div>`;
}

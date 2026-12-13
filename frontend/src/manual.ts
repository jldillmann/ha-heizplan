/** "Jetzt manuell": set the temperature or preset of a room right now. */

import { html, nothing, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { presetModes } from "./entities";
import { fmt, presetName, slotLabel } from "./format";
import { icon } from "./components";

const DEBOUNCE_MS = 400;
const timers = new Map<string, ReturnType<typeof setTimeout>>();

export const canBoost = (card: HeizplanCard, entityId: string): boolean =>
  card.data?.decisions[entityId]?.can_boost ?? false;

export function renderManual(card: HeizplanCard, entityId: string): TemplateResult {
  const state = card.hass?.states[entityId];
  const presets = presetModes(card.hass as NonNullable<HeizplanCard["hass"]>, entityId);
  const temps = card.presetTemps(entityId);
  const current = state?.attributes.preset_mode ?? "none";
  const shown = card.manualPending[entityId] ?? Number(state?.attributes.temperature);
  // each press moves the pending target; one call goes out when the presses stop
  const step = (delta: number): void => {
    if (Number.isNaN(shown)) return;
    const v = Math.max(
      card.config.min_temp,
      Math.min(card.config.max_temp, Math.round((shown + delta) * 10) / 10),
    );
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
  };
  return html`<div class="nowctl">
    <div class="stepper">
      <button
        aria-label="kälter"
        @click=${() => {
          step(-card.config.step);
        }}
      >
        ${icon("minus")}
      </button>
      <span class="tnow"
        ><span class="live-tgt">${fmt(Number.isNaN(shown) ? undefined : shown)}</span> °C</span
      >
      <button
        aria-label="wärmer"
        @click=${() => {
          step(card.config.step);
        }}
      >
        ${icon("plus")}
      </button>
    </div>
    ${
      presets.length
        ? html`<select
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
          </select>`
        : nothing
    }
  </div>`;
}

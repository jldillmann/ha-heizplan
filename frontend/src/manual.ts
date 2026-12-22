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
import { live } from "lit/directives/live.js";
import type { HeizplanCard } from "./card";
import { presetModes } from "./entities";
import { fmt, presetName, slotLabel } from "./format";
import { icon } from "./components";
import type { HassEntityAttributes } from "./hass";
import type { ResolvedConfig } from "./types";

/** quiet time after the last press before the one call goes out */
export const DEBOUNCE_MS = 600;
/** how long a sent target is shown while the thermostat has not reported it yet */
export const HOLD_MS = 10_000;

export const canBoost = (card: HeizplanCard, entityId: string): boolean =>
  card.data?.decisions[entityId]?.can_boost ?? false;

interface Limits {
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

/** Step of −/+: the thermostat's target_temp_step, else the card's `step`. */
export function targetStep(attributes: HassEntityAttributes, config: ResolvedConfig): number {
  const step = finite(attributes.target_temp_step);
  return step !== undefined && step > 0 ? step : config.step;
}

/** One step up (+1) or down (−1) from `current`, snapped to the step grid and kept inside the limits. */
export function nextTarget(
  current: number,
  direction: 1 | -1,
  step: number,
  limits: Limits,
): number {
  const snapped = Math.round((current + direction * step) / step) * step;
  const v = Math.round(snapped * 100) / 100;
  return Math.max(limits.min, Math.min(limits.max, v));
}

/** What −/+ needs of the card (an interface, so the logic can be tested without Lit). */
export interface ManualHost {
  hass?: { states: Record<string, { attributes: HassEntityAttributes } | undefined> } | undefined;
  config: ResolvedConfig;
  api: {
    setTemperature(entityId: string, temperature: number): Promise<unknown>;
    setPreset(entityId: string, preset: string): Promise<unknown>;
  };
  run(action: () => Promise<unknown>, entityId?: string): Promise<boolean>;
  requestUpdate(): void;
}

/**
 * −/+ of the targets of one card: the pending targets and their timers. A
 * press shows the new target at once; one call goes out when the presses
 * stop. The sent target stays shown until the thermostat reports it (or
 * HOLD_MS passed), so the display does not jump back and the next press
 * starts from it.
 */
export class ManualControl {
  private readonly pending = new Map<string, number>();
  private readonly debounce = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly hold = new Map<string, ReturnType<typeof setTimeout>>();

  /** presets chosen but not reported by the thermostat yet */
  private readonly presets = new Map<string, string>();
  /** writes not returned yet, by "target:<entity>" or "preset:<entity>" */
  private readonly writing = new Map<string, number>();

  constructor(private readonly host: ManualHost) {}

  /** Count the writes running for `key`; returns how many there are now. */
  private count(key: string, by: number): number {
    const n = (this.writing.get(key) ?? 0) + by;
    this.writing.set(key, n);
    return n;
  }

  /** The preset shown for a room: the chosen one or the thermostat's. */
  shownPreset(entityId: string): string | null | undefined {
    return this.presets.get(entityId) ?? this.attributes(entityId)?.preset_mode;
  }

  /** Choose a preset: shown at once, taken back if the write fails. */
  setPreset(entityId: string, preset: string): void {
    this.presets.set(entityId, preset);
    const key = `preset:${entityId}`;
    this.count(key, 1);
    void this.host
      .run(() => this.host.api.setPreset(entityId, preset))
      .then((ok) => {
        const running = this.count(key, -1);
        if (this.presets.get(entityId) !== preset) return;
        const forget = (): void => {
          if (this.presets.get(entityId) !== preset) return;
          this.presets.delete(entityId);
          this.host.requestUpdate();
        };
        if (!ok || (!running && this.attributes(entityId)?.preset_mode === preset)) forget();
        else setTimeout(forget, HOLD_MS);
      });
  }

  private attributes(entityId: string): HassEntityAttributes | undefined {
    return this.host.hass?.states[entityId]?.attributes;
  }

  /** The target shown for a room: the pending one or the thermostat's. */
  shown(entityId: string): number | undefined {
    return this.pending.get(entityId) ?? finite(this.attributes(entityId)?.temperature);
  }

  /** Press −/+ (direction +1 or −1). */
  step(entityId: string, direction: 1 | -1): void {
    const attributes = this.attributes(entityId);
    const shown = this.shown(entityId);
    if (!attributes || shown === undefined) return;
    const { config } = this.host;
    const v = nextTarget(
      shown,
      direction,
      targetStep(attributes, config),
      targetLimits(attributes, config),
    );
    this.pending.set(entityId, v);
    this.stopHold(entityId);
    clearTimeout(this.debounce.get(entityId));
    this.debounce.set(
      entityId,
      setTimeout(() => {
        this.send(entityId);
      }, DEBOUNCE_MS),
    );
    this.host.requestUpdate();
  }

  /** Send the pending target of a room now. */
  private send(entityId: string): void {
    this.debounce.delete(entityId);
    const v = this.pending.get(entityId);
    if (v === undefined) return;
    const key = `target:${entityId}`;
    this.count(key, 1);
    void this.host
      .run(() => this.host.api.setTemperature(entityId, v))
      .then((ok) => {
        const running = this.count(key, -1);
        // pressed again meanwhile: the newer target is in charge
        if (this.pending.get(entityId) !== v || this.debounce.has(entityId)) return;
        if (!ok)
          this.pending.delete(entityId); // failed: show what the thermostat has
        else if (!running && this.reported(entityId, v)) this.pending.delete(entityId);
        else
          this.hold.set(
            entityId,
            setTimeout(() => {
              this.hold.delete(entityId);
              if (this.pending.get(entityId) === v) this.pending.delete(entityId);
              this.host.requestUpdate();
            }, HOLD_MS),
          );
        this.host.requestUpdate();
      });
  }

  private reported(entityId: string, v: number): boolean {
    return finite(this.attributes(entityId)?.temperature) === v;
  }

  private stopHold(entityId: string): void {
    clearTimeout(this.hold.get(entityId));
    this.hold.delete(entityId);
  }

  /** New states of Home Assistant: drop the held targets the thermostats now report. */
  sync(): void {
    for (const [entityId, preset] of this.presets) {
      // while a write runs, the reported value may be the one before it
      if (this.writing.get(`preset:${entityId}`)) continue;
      if (this.attributes(entityId)?.preset_mode === preset) this.presets.delete(entityId);
    }
    for (const [entityId, v] of this.pending) {
      const settled = this.hold.has(entityId) && !this.writing.get(`target:${entityId}`);
      if (settled && this.reported(entityId, v)) {
        this.stopHold(entityId);
        this.pending.delete(entityId);
      }
    }
  }

  /** Send the debounced targets now. */
  sendWaiting(): void {
    for (const entityId of [...this.debounce.keys()]) {
      clearTimeout(this.debounce.get(entityId));
      this.send(entityId);
    }
  }

  /** The card leaves the page: send what is still waiting, forget the rest. */
  flush(): void {
    this.sendWaiting();
    for (const entityId of [...this.hold.keys()]) this.stopHold(entityId);
    this.pending.clear();
    this.presets.clear();
  }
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
  const shown = card.manual.shown(entityId);
  const attributes = card.hass?.states[entityId]?.attributes ?? {};
  const limits = targetLimits(attributes, card.config);
  const button = (direction: 1 | -1, label: string, symbol: string): TemplateResult =>
    html`<button
      class="qbtn"
      aria-label="${name} ${label}"
      title="Soll ${label}"
      ?disabled=${shown === undefined || (direction < 0 ? shown <= limits.min : shown >= limits.max)}
      @click=${(e: Event) => {
        e.stopPropagation();
        card.manual.step(entityId, direction);
      }}
    >
      ${icon(symbol)}
    </button>`;
  return html`<div class="qstep ${place}" role="group" aria-label="Soll ${name} jetzt">
    ${place === "top" ? html`<span class="qlbl">Soll jetzt</span>` : nothing}
    ${button(-1, "kälter", "minus")}
    ${
      place === "top"
        ? html`<span class="tnow"
            ><span class="live-tgt" aria-live="polite">${fmt(shown)}</span> °C</span
          >`
        : nothing
    }
    ${button(1, "wärmer", "plus")}
  </div>`;
}

/** Preset of the thermostat right now. */
export function renderPreset(card: HeizplanCard, entityId: string): TemplateResult {
  const presets = presetModes(card.hass as NonNullable<HeizplanCard["hass"]>, entityId);
  const temps = card.presetTemps(entityId);
  const current = card.manual.shownPreset(entityId) ?? "none";
  if (!presets.length)
    return html`<div class="nowctl"><span class="sub">Keine Presets</span></div>`;
  return html`<div class="nowctl">
    <select
      aria-label="Preset"
      @change=${(e: Event) => {
        const el = e.target as HTMLSelectElement;
        el.blur();
        card.manual.setPreset(entityId, el.value);
      }}
    >
      ${["none", ...presets].map(
        (p) =>
          html`<option value=${p} .selected=${live(current === p)}>
            ${p === "none" ? presetName(p) : slotLabel({ t: "", preset: p }, temps)}
          </option>`,
      )}
    </select>
  </div>`;
}

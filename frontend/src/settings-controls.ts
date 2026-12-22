/** Controls of the settings dialog; each change calls `heizplan.set_settings`. */

import { html, type TemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import type { HeizplanCard } from "./card";
import { icon, renderSwitch as renderHaSwitch } from "./components";
import type { Option } from "./entities";
import { SETTING_BOUNDS, stepSetting, type NumericSetting } from "./settings-bounds";
import { fmt } from "./format";
import type { Settings } from "./types";

type KeysOf<V> = { [K in keyof Settings]: Settings[K] extends V ? K : never }[keyof Settings];

/** `later`: for controls pressed several times in a row, sent when the presses stop. */
export function setSetting(card: HeizplanCard, values: Partial<Settings>, later = false): void {
  card.pending.set(values, later);
}

const readOnly = (card: HeizplanCard): boolean => !card.isAdmin;

export function renderSwitch(
  card: HeizplanCard,
  key: KeysOf<boolean>,
  label: string,
): TemplateResult {
  const on = card.settings?.[key] ?? false;
  return renderHaSwitch({
    checked: on,
    label,
    disabled: readOnly(card),
    onChange: (checked) => {
      setSetting(card, { [key]: checked });
    },
  });
}

export function renderChoice<K extends keyof Settings>(
  card: HeizplanCard,
  key: K,
  options: [Settings[K], string][],
): TemplateResult {
  const current = card.settings?.[key];
  return html`<div class="seg-ctl wrap">
    ${options.map(
      ([value, label]) =>
        html`<button
          class=${value === current ? "on" : ""}
          aria-pressed=${value === current ? "true" : "false"}
          ?disabled=${readOnly(card)}
          @click=${() => {
            setSetting(card, { [key]: value });
          }}
        >
          ${label}
        </button>`,
    )}
  </div>`;
}

export function renderNumber(card: HeizplanCard, key: NumericSetting): TemplateResult {
  const value = card.settings?.[key] ?? 0;
  const { step, unit } = SETTING_BOUNDS[key];
  const change = (steps: number): void => {
    const value = card.settings?.[key] ?? 0;
    setSetting(card, { [key]: stepSetting(key, value, steps) }, true);
  };
  return html`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${readOnly(card)}
      @click=${() => {
        change(-1);
      }}
    >
      ${icon("minus")}
    </button>
    <span class="tnow">${Number.isInteger(step) ? value.toFixed(0) : fmt(value)} ${unit}</span>
    <button
      aria-label="mehr"
      ?disabled=${readOnly(card)}
      @click=${() => {
        change(1);
      }}
    >
      ${icon("plus")}
    </button>
  </div>`;
}

export function renderSelect(
  card: HeizplanCard,
  key: KeysOf<string>,
  options: Option[],
  emptyLabel: string,
): TemplateResult {
  const current = card.settings?.[key] ?? "";
  const all = [...options];
  if (current && !all.some((o) => o.value === current)) {
    all.unshift({ value: current, label: `${current} (nicht gefunden)` });
  }
  return html`<select
    class="wide"
    ?disabled=${readOnly(card)}
    @change=${(e: Event) => {
      const el = e.target as HTMLSelectElement;
      el.blur();
      setSetting(card, { [key]: el.value });
    }}
  >
    <option value="" .selected=${live(!current)}>${emptyLabel}</option>
    ${all.map((o) => html`<option value=${o.value} .selected=${live(o.value === current)}>${o.label}</option>`)}
  </select>`;
}

/** Controls of the settings dialog; each change calls `heizplan.set_settings`. */

import { html, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import type { Option } from "./entities";
import { fmt } from "./format";
import type { Settings } from "./types";

type KeysOf<V> = { [K in keyof Settings]: Settings[K] extends V ? K : never }[keyof Settings];

export function setSetting(card: HeizplanCard, values: Partial<Settings>): void {
  void card.run(() => card.api.setSettings(values));
}

const readOnly = (card: HeizplanCard): boolean => !card.isAdmin;

export function renderSwitch(
  card: HeizplanCard,
  key: KeysOf<boolean>,
  label: string,
): TemplateResult {
  const on = card.data?.settings[key] ?? false;
  return html`<button
    class="switch ${on ? "on" : ""}"
    role="switch"
    aria-checked=${on ? "true" : "false"}
    aria-label=${label}
    ?disabled=${readOnly(card)}
    @click=${() => {
      setSetting(card, { [key]: !on });
    }}
  >
    <span></span>
  </button>`;
}

export function renderChoice<K extends keyof Settings>(
  card: HeizplanCard,
  key: K,
  options: [Settings[K], string][],
): TemplateResult {
  const current = card.data?.settings[key];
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

export function renderNumber(
  card: HeizplanCard,
  key: KeysOf<number>,
  unit: string,
  step: number,
  min: number,
  max: number,
): TemplateResult {
  const value = card.data?.settings[key] ?? 0;
  const change = (delta: number): void => {
    const v = Math.round((value + delta) * 10) / 10;
    setSetting(card, { [key]: Math.max(min, Math.min(max, v)) });
  };
  return html`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${readOnly(card)}
      @click=${() => {
        change(-step);
      }}
    >
      −
    </button>
    <span class="tnow">${Number.isInteger(step) ? value.toFixed(0) : fmt(value)} ${unit}</span>
    <button
      aria-label="mehr"
      ?disabled=${readOnly(card)}
      @click=${() => {
        change(step);
      }}
    >
      +
    </button>
  </div>`;
}

export function renderSelect(
  card: HeizplanCard,
  key: KeysOf<string>,
  options: Option[],
  emptyLabel: string,
  onChange?: (value: string) => void,
): TemplateResult {
  const current = card.data?.settings[key] ?? "";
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
      if (onChange) onChange(el.value);
      else setSetting(card, { [key]: el.value });
    }}
  >
    <option value="" ?selected=${!current}>${emptyLabel}</option>
    ${all.map((o) => html`<option value=${o.value} ?selected=${o.value === current}>${o.label}</option>`)}
  </select>`;
}

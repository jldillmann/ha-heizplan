/** Visual editor of the card (`getConfigElement`), built on Home Assistant's `ha-form`. */

import { LitElement, html, nothing, type TemplateResult } from "lit";
import { SCHEMES } from "./colors";
import type { HomeAssistant } from "./hass";
import { MIN_MAX_ERROR, minAboveMax } from "./settings-bounds";
import type { CardConfig } from "./types";

const SCHEMA = [
  { name: "title", selector: { text: {} } },
  { name: "entities", selector: { entity: { domain: "climate", multiple: true } } },
  { name: "exclude", selector: { entity: { domain: "climate", multiple: true } } },
  { name: "all_climate", selector: { boolean: {} } },
  {
    type: "grid",
    name: "",
    schema: [
      {
        name: "min_temp",
        selector: { number: { min: 5, max: 30, step: 0.5, unit_of_measurement: "°C" } },
      },
      {
        name: "max_temp",
        selector: { number: { min: 5, max: 30, step: 0.5, unit_of_measurement: "°C" } },
      },
      {
        name: "step",
        selector: { number: { min: 0.1, max: 1, step: 0.1, unit_of_measurement: "°C" } },
      },
    ],
  },
  {
    name: "farbschema",
    selector: {
      select: {
        mode: "dropdown",
        options: Object.entries(SCHEMES).map(([value, scheme]) => ({ value, label: scheme.name })),
      },
    },
  },
];

const LABELS: Record<string, string> = {
  title: "Titel",
  entities: "Thermostate (feste Liste statt automatischer Erkennung)",
  exclude: "Ausblenden",
  all_climate: "Alle Klima-Entitäten statt nur Better Thermostat",
  min_temp: "Minimum",
  max_temp: "Maximum",
  step: "Schrittweite",
  farbschema: "Farbschema",
};

export class HeizplanCardEditor extends LitElement {
  static override get properties() {
    return { hass: { attribute: false }, config: { state: true } };
  }

  hass?: HomeAssistant;
  config?: CardConfig;

  setConfig(config: CardConfig): void {
    this.config = config;
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hass || !this.config) return nothing;
    const { min_temp: min = 5, max_temp: max = 30 } = this.config;
    return html`${
        minAboveMax(min, max)
          ? html`<ha-alert alert-type="error" role="alert">${MIN_MAX_ERROR}</ha-alert>`
          : nothing
      }<ha-form
        .hass=${this.hass}
        .data=${this.config}
        .schema=${SCHEMA}
        .computeLabel=${(s: { name: string }) => LABELS[s.name] ?? s.name}
        @value-changed=${(e: CustomEvent<{ value: CardConfig }>) => {
          const value = { ...e.detail.value };
          for (const [k, v] of Object.entries(value)) {
            if (v === "" || (Array.isArray(v) && !v.length)) delete value[k as keyof CardConfig];
          }
          this.config = value;
          this.dispatchEvent(
            new CustomEvent("config-changed", {
              detail: { config: value },
              bubbles: true,
              composed: true,
            }),
          );
        }}
      ></ha-form>`;
  }
}

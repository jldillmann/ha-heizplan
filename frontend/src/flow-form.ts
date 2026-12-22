/**
 * <heizplan-flow-form>: the form of the flow parameters with its preview. An element of
 * its own, so that typing redraws only the form and not the card with its curve. The
 * card owns the form state and saves it.
 */

import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import { draftParams, FORMULA_KEYS } from "./heat-flow";
import { flowStyles, renderNow } from "./heat-flow-view";
import { CONTROL_HELP, FORMULA_HELP, PARAM_LABELS, type ParamDraft } from "./heat-source-data";
import { cardStyles } from "./styles";
import {
  HEAT_SOURCE_PARAMS_KEYS,
  HEAT_SOURCE_PARAMS_META,
  type HeatSource,
  type HeatSourceParams,
} from "./types";

/** The values the form was opened with and the inputs (changed in place while typing). */
export interface FlowForm {
  initial: HeatSourceParams;
  draft: ParamDraft;
  error: string | null;
  saving: boolean;
}

const styles = css`
  :host {
    display: block;
  }
  .params {
    container-type: inline-size;
    background: var(--hp-surface-2);
    border-radius: var(--hp-r-s);
    padding: 12px;
    margin-bottom: 10px;
  }
  .params h3 {
    margin-top: 0;
  }
  .params label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
    font-size: var(--hp-fs-m);
  }
  .params label > span:first-child {
    flex: 1;
  }
  .params h4 {
    margin: 16px 0 8px;
    font-size: var(--hp-fs-m);
  }
  .params .changed > span:first-child {
    color: var(--hp-text);
    font-weight: 600;
  }
  .params .changed input {
    border-color: var(--hp-heat);
    background: color-mix(in srgb, var(--hp-heat) 12%, var(--hp-surface));
  }
  .params .was {
    color: var(--hp-text-2);
    font-weight: 400;
  }
  .pgrid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    align-items: start;
    margin-bottom: 8px;
  }
  @container (min-width: 640px) {
    .pgrid {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }
    .pgrid heizplan-flow-preview {
      position: sticky;
      top: 8px;
    }
  }
  .params .help {
    margin: -4px 0 10px;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .params input {
    width: 84px;
    min-height: var(--hp-touch);
    box-sizing: border-box;
    padding: 6px 8px;
    font: inherit;
    color: var(--hp-text);
    background: var(--hp-surface);
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
  }
  .params .unit {
    width: 34px;
    color: var(--hp-text-2);
  }
  .params .alert {
    margin: 0 0 8px;
  }
  .params .actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
`;

export class HeizplanFlowForm extends LitElement {
  static override styles = [cardStyles, styles, flowStyles];

  static override get properties() {
    return {
      source: { attribute: false },
      form: { attribute: false },
    };
  }

  source?: HeatSource;
  form?: FlowForm;
  onSave: () => void = () => undefined;
  onCancel: () => void = () => undefined;

  protected override render(): TemplateResult | typeof nothing {
    const { source, form } = this;
    if (!source || !form) return nothing;
    const { params, changed } = draftParams(form.initial, source.params, form.draft);
    const field = (key: keyof HeatSourceParams): TemplateResult =>
      this.renderParam(key, changed.includes(key) ? source.params[key] : null);
    return html`<form
      class="params"
      novalidate
      aria-label="Vorlauf-Parameter"
      @submit=${(e: Event) => {
        e.preventDefault();
        this.onSave();
      }}
    >
      <h3>Vorlauf-Parameter</h3>
      <div class="pgrid">
        <div>
          ${HEAT_SOURCE_PARAMS_KEYS.filter((key) => !CONTROL_HELP[key]).map(field)}
          <h4>Steuerung (beim Beobachten im Probelauf)</h4>
          ${HEAT_SOURCE_PARAMS_KEYS.filter((key) => CONTROL_HELP[key]).map(field)}
        </div>
        <heizplan-flow-preview .source=${source} .edited=${params}></heizplan-flow-preview>
      </div>
      ${renderNow(
        source,
        params,
        FORMULA_KEYS.some((key) => changed.includes(key)),
      )}
      ${form.error ? html`<div class="alert" role="alert">${form.error}</div>` : nothing}
      <div class="actions">
        <button
          type="button"
          class="btn"
          @click=${() => {
            this.onCancel();
          }}
        >
          Abbrechen
        </button>
        <button type="submit" class="btn primary" ?disabled=${form.saving}>Speichern</button>
      </div>
    </form>`;
  }

  private renderParam(key: keyof HeatSourceParams, was: number | null): TemplateResult {
    const { minimum, maximum, step, unit } = HEAT_SOURCE_PARAMS_META[key];
    const help = CONTROL_HELP[key] ?? FORMULA_HELP[key];
    return html`<label class=${was === null ? "" : "changed"}>
        <span
          >${PARAM_LABELS[key]}
          ${
            was === null
              ? nothing
              : html`<span class="was">vorher ${was.toLocaleString("de-DE")}</span>`
          }</span
        >
        <input
          type="number"
          inputmode="decimal"
          name=${key}
          min=${minimum}
          max=${maximum}
          step=${step}
          aria-describedby=${help ? `help-${key}` : nothing}
          .value=${live(this.form?.draft[key] ?? "")}
          @input=${(e: Event) => {
            if (!this.form) return;
            this.form.draft[key] = (e.target as HTMLInputElement).value;
            // the preview follows every input
            this.requestUpdate();
          }}
        />
        <span class="unit">${unit}</span>
      </label>
      ${help ? html`<div class="help" id="help-${key}">${help}</div>` : nothing}`;
  }
}

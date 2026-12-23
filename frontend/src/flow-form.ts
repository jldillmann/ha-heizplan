/**
 * <heizplan-flow-form>: the form of the flow parameters with its preview. An element of
 * its own, so that typing redraws only the form and not the card with its curve. The
 * card owns the form state and saves it.
 */

import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import { draftParams, flowNow, FORMULA_KEYS, roomReference } from "./heat-flow";
import {
  CONTROL_HELP,
  draftProblem,
  FORMULA_HELP,
  inactiveHelp,
  PARAM_LABELS,
  REFERENCE_LABELS,
  referenceHelp,
  followParams,
  type ParamDraft,
} from "./heat-source-data";
import { cardStyles } from "./styles";
import {
  HEAT_SOURCE_NUMBER_KEYS,
  HEAT_SOURCE_PARAMS_META,
  type CurveReference,
  type HeatSource,
  type HeatSourceParams,
  type NumberParam,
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
  .params .changed :is(input, select) {
    border-color: var(--hp-heat);
    background: color-mix(in srgb, var(--hp-heat) 12%, var(--hp-surface));
  }
  .params .was {
    color: var(--hp-text-2);
    font-weight: 400;
  }
  /* narrow: the preview above the fields of the formula, staying while they are edited */
  .pgrid {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 8px;
  }
  .pgrid heizplan-flow-preview {
    order: -1;
    position: sticky;
    top: calc(var(--header-height, 56px) + 8px);
    z-index: 2;
    background: var(--hp-surface-2);
  }
  /* a focused field is scrolled clear of the preview */
  .formula :is(input, select) {
    scroll-margin: calc(var(--header-height, 56px) + 300px) 0 16px;
  }
  @container (min-width: 640px) {
    .pgrid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      align-items: start;
    }
    .pgrid heizplan-flow-preview {
      order: 0;
      --hp-preview-height: 280px;
    }
    .formula :is(input, select) {
      scroll-margin: 0;
    }
  }
  /* too low to keep the preview and a field visible */
  @media (max-height: 440px) {
    .pgrid heizplan-flow-preview {
      /* not static: the tooltip stays anchored to the preview */
      position: relative;
      top: auto;
      /* lower, so that the values under it fit on the screen, too */
      --hp-preview-height: 190px;
    }
    .formula :is(input, select) {
      scroll-margin: 0;
    }
  }
  .params .help {
    margin: -4px 0 10px;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  /* the choices are long: below their label */
  .params label.choice {
    flex-direction: column;
    align-items: stretch;
    gap: 4px;
  }
  .params input {
    width: 84px;
  }
  .params :is(input, select) {
    min-height: var(--hp-touch);
    box-sizing: border-box;
    padding: 6px 8px;
    font: inherit;
    color: var(--hp-text);
    background: var(--hp-surface);
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
  }
  /* the longest choice fits a phone */
  .params select {
    width: 100%;
    padding: 6px 4px;
    font-size: var(--hp-fs-m);
  }
  .params input[aria-invalid="true"] {
    border: 2px solid var(--hp-danger);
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
  static override styles = [cardStyles, styles];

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

  protected override willUpdate(changed: PropertyValues<this>): void {
    // changed from outside: what the user has not touched follows
    if (changed.has("source") && this.source && this.form)
      followParams(this.form, this.source.params);
  }

  protected override render(): TemplateResult | typeof nothing {
    const { source, form } = this;
    if (!source || !form) return nothing;
    const drafted = draftParams(form.initial, source.params, form.draft);
    const problem = draftProblem(form.initial, source.params, form.draft);
    // crossed limits have no curve: the preview stays with the saved one
    const params = problem.crossed ? source.params : drafted.params;
    const changed = problem.crossed ? [] : drafted.changed;
    const field = (key: NumberParam): TemplateResult =>
      this.renderParam(
        key,
        drafted.changed.includes(key) ? source.params[key] : null,
        problem.invalid.includes(key),
        source.outdoor,
      );
    const formula = (key: NumberParam): boolean =>
      (FORMULA_KEYS as readonly string[]).includes(key);
    // a backend before 1.3.1 has no choice
    const reference = form.draft.curve_reference;
    // a backend before 1.3.1 does not send every number: those have no field
    const known = HEAT_SOURCE_NUMBER_KEYS.filter(
      (key) => (source.params as Partial<HeatSourceParams>)[key] !== undefined,
    );
    const formulaField = (key: NumberParam): TemplateResult | typeof nothing => {
      if (key !== "curve_room" || reference === "") return field(key);
      return html`${this.renderReference(reference, source, params)}
      ${reference === "fixed" ? field(key) : nothing}`;
    };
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
        <div class="formula">${known.filter(formula).map(formulaField)}</div>
        <heizplan-flow-preview
          .source=${source}
          .edited=${params}
          .changed=${FORMULA_KEYS.some((key) => changed.includes(key))}
          .problem=${problem.message}
        ></heizplan-flow-preview>
      </div>
      <h4>Steuerung (beim Beobachten im Probelauf)</h4>
      ${known.filter((key) => !formula(key)).map(field)}
      <span id="problem" hidden>${problem.message}</span>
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

  private renderReference(
    reference: CurveReference,
    source: HeatSource,
    edited: HeatSourceParams,
  ): TemplateResult {
    const params = { ...edited, curve_reference: reference };
    const context = flowNow(source, params);
    const target = reference === "fixed" ? null : (context.targets?.[reference] ?? null);
    const room = roomReference(params, context);
    const help =
      inactiveHelp("curve_reference", source.outdoor) ??
      referenceHelp(reference, target, room, context.demand !== null);
    const saved = source.params.curve_reference;
    const was = reference === saved ? null : REFERENCE_LABELS[saved];
    return html`<label class="choice ${was === null ? "" : "changed"}">
        <span
          >${PARAM_LABELS.curve_reference}
          ${was === null ? nothing : html`<span class="was">bisher ${was}</span>`}</span
        >
        <select
          name="curve_reference"
          aria-describedby="help-curve_reference"
          @change=${(e: Event) => {
            const form = this.form;
            if (!form) return;
            form.draft.curve_reference = (e.target as HTMLSelectElement).value as CurveReference;
            // a hidden field changes nothing
            if (form.draft.curve_reference !== "fixed")
              form.draft.curve_room = String(form.initial.curve_room);
            this.requestUpdate();
          }}
        >
          ${Object.entries(REFERENCE_LABELS).map(
            ([value, text]) =>
              html`<option value=${value} .selected=${live(value === reference)}>${text}</option>`,
          )}
        </select>
      </label>
      <div class="help" id="help-curve_reference">${help}</div>`;
  }

  private renderParam(
    key: NumberParam,
    was: number | null,
    invalid: boolean,
    outdoor: number | null,
  ): TemplateResult {
    const { minimum, maximum, step, unit } = HEAT_SOURCE_PARAMS_META[key];
    const help =
      CONTROL_HELP[key] ??
      [FORMULA_HELP[key], inactiveHelp(key, outdoor)].filter(Boolean).join(" ");
    return html`<label class=${was === null ? "" : "changed"}>
        <span
          >${PARAM_LABELS[key]}
          ${
            was === null
              ? nothing
              : html`<span class="was">bisher ${was.toLocaleString("de-DE")}</span>`
          }</span
        >
        <input
          type="number"
          inputmode="decimal"
          name=${key}
          min=${minimum}
          max=${maximum}
          step=${step}
          aria-invalid=${invalid ? "true" : "false"}
          aria-describedby=${
            [help ? `help-${key}` : "", invalid ? "problem" : ""].filter(Boolean).join(" ") ||
            nothing
          }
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

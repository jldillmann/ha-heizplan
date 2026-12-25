/**
 * <heizplan-boiler-params>: for administrators the dialog that changes settings stored
 * in the boiler. A value is only sent after the question was confirmed: no form, so
 * neither Enter nor leaving a field writes, and nothing is tried again.
 */

import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import { errorText, type HeizplanApi } from "./api";
import { confirmAction, dialogHead, info } from "./components";
import { pumpModeLabel } from "./heat-source-data";
import { cardStyles, formDialogStyles, sectionStyles } from "./styles";
import type { BoilerParamKey, BoilerParamState } from "./types";

/** [name with d-number, explanation] */
export const PARAM_TEXTS: Record<BoilerParamKey, readonly [string, string]> = {
  postrun: [
    "Pumpennachlauf (d.01)",
    "So lange läuft die Pumpe nach dem Brenner weiter. Länger verteilt mehr Restwärme im Haus und kostet etwas Strom.",
  ],
  block_time: [
    "Sperrzeit (d.02)",
    "So lange pausiert der Brenner nach einem Lauf höchstens. Je wärmer der Vorlauf, desto kürzer ist die Pause.",
  ],
  partload_kw: [
    "Teillast (d.00)",
    "Die höchste Heizleistung der Therme. Hier lässt sie sich nur verringern. Ist sie zu niedrig, wird das Haus bei großer Kälte langsamer warm.",
  ],
  pump_mode: [
    "Betriebsart der Pumpe (d.18)",
    "Nachlauf: Die Pumpe läuft mit dem Brenner und im Nachlauf. Dauerlauf: Sie läuft immer. Winterbetrieb: Sie läuft während der Heizperiode.",
  ],
};

/** "5 min", "Dauerlauf" */
export function paramValue({ options, unit }: BoilerParamState, value: number | string): string {
  return options.length
    ? pumpModeLabel(String(value))
    : `${Number(value).toLocaleString("de-DE", { maximumFractionDigits: 1 })} ${unit}`;
}

/** The value to write for the input `text`; null: not allowed or no change. */
export function newValue(param: BoilerParamState, text: string): number | string | null {
  const { options, value, original, minimum, maximum } = param;
  if (options.length) return options.includes(text) && text !== value ? text : null;
  const s = text.trim();
  if (!/^\d+$/.test(s)) return null;
  const number = Number(s);
  // back to what the boiler had is always allowed
  const allowed =
    (number >= minimum && number <= maximum) || (original !== null && number === Number(original));
  return allowed && number !== Number(value) ? number : null;
}

/** The value from before the first change, if it differs. */
export function originalValue({ value, original }: BoilerParamState): number | string | null {
  return original !== null && String(original) !== String(value) ? original : null;
}

export function question(param: BoilerParamState, to: number | string): string {
  const name = PARAM_TEXTS[param.key][0];
  return `${name} in der Therme von ${paramValue(param, param.value)} auf ${paramValue(param, to)} ändern?`;
}

interface Result {
  error: boolean;
  text: string;
}

const styles = css`
  :host {
    display: block;
  }
  .open {
    margin-top: 8px;
  }
  .intro {
    margin: 4px 0 8px;
    font-size: var(--hp-fs-m);
  }
  .param {
    border-top: 1px solid var(--hp-divider);
    padding: 10px 0;
  }
  .param:last-of-type {
    padding-bottom: 0;
  }
  h3 {
    margin: 0 0 2px;
    font-size: var(--hp-fs-m);
  }
  .current {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0 12px;
    font-size: var(--hp-fs-m);
  }
  .edit {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 6px;
  }
  .edit input,
  .edit select {
    flex: 1 1 5em;
    width: 0;
    min-width: 0;
  }
  .edit .btn {
    margin-left: auto;
  }
  .range {
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  input[aria-invalid="true"] {
    border-color: var(--hp-danger);
  }
  .reset {
    margin-top: 8px;
  }
  .result:focus {
    outline: none;
  }
  .result > div {
    margin: 8px 0 0;
  }
  .result .ok,
  .result .wait {
    font-size: var(--hp-fs-m);
    font-weight: 600;
  }
`;

export class HeizplanBoilerParams extends LitElement {
  static override styles = [cardStyles, sectionStyles, formDialogStyles, styles];

  static override get properties() {
    return {
      params: { attribute: false },
      open: { state: true },
      drafts: { state: true },
      writing: { state: true },
      results: { state: true },
    };
  }

  params: BoilerParamState[] = [];
  api?: HeizplanApi;
  open = false;
  /** typed or chosen values; without one the input follows the boiler */
  drafts: Partial<Record<BoilerParamKey, string>> = {};
  /** the setting being written; everything is locked meanwhile */
  writing: BoilerParamKey | null = null;
  results: Partial<Record<BoilerParamKey, Result>> = {};

  protected override updated(): void {
    const dialog = this.dialog;
    if (dialog && !dialog.open) dialog.showModal();
  }

  /** Taken off the page: an open question must not be confirmed later. */
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const dialog of [...this.renderRoot.querySelectorAll("dialog")].reverse())
      dialog.close("false");
  }

  private get dialog(): HTMLDialogElement | null {
    return this.renderRoot.querySelector("dialog.formdialog");
  }

  protected override render(): TemplateResult | typeof nothing {
    const params = this.params.filter((p) => Object.hasOwn(PARAM_TEXTS, p.key));
    // an open dialog stays when the boiler stops answering
    if (!params.length && !this.open) return nothing;
    return html`<button
        type="button"
        class="btn open"
        aria-haspopup="dialog"
        @click=${() => {
          this.open = true;
        }}
      >
        Thermenwerte ändern
      </button>
      ${this.open ? this.renderDialog(params) : nothing}`;
  }

  private renderDialog(params: BoilerParamState[]): TemplateResult {
    return html`<dialog
      class="hpdialog formdialog"
      aria-labelledby="params-title"
      @close=${(e: Event) => {
        // not the confirmations on top of it
        if (e.target !== e.currentTarget) return;
        this.open = false;
        this.drafts = {};
        // seen now; one that arrives after closing is shown next time
        this.results = {};
      }}
    >
      ${dialogHead("params-title", "Thermenwerte ändern", () => {
        this.dialog?.close();
      })}
      <p class="hint intro">
        Diese Werte werden dauerhaft in der Therme gespeichert, auch ohne Heizplan. Heizplan ändert
        sie nie von selbst.
      </p>
      ${params.map((p) => this.renderParam(p))}
    </dialog>`;
  }

  private renderParam(param: BoilerParamState): TemplateResult {
    const { key, options, unit } = param;
    const [name, text] = PARAM_TEXTS[key];
    const draft = this.drafts[key] ?? String(param.value);
    const value = newValue(param, draft);
    const original = originalValue(param);
    const locked = this.writing !== null;
    const invalid = !options.length && value === null && draft !== String(param.value);
    const change = (e: Event): void => {
      this.drafts = { ...this.drafts, [key]: (e.target as HTMLInputElement).value };
      this.results = { ...this.results, [key]: undefined };
    };
    const result = this.results[key];
    return html`<div class="param" role="group" aria-labelledby="name-${key}">
      <h3><span id="name-${key}">${name}</span> ${info(`param-${key}`, [name, text])}</h3>
      <div class="current">
        <span>Aktuell: <b>${paramValue(param, param.value)}</b></span>
        ${
          original === null
            ? nothing
            : html`<span class="range">Ursprünglich ${paramValue(param, original)}</span>`
        }
      </div>
      <div class="edit">
        ${
          options.length
            ? html`<select aria-label="${name}, neuer Wert" ?disabled=${locked} @change=${change}>
                ${options.map(
                  (o) =>
                    html`<option value=${o} .selected=${live(o === draft)}>
                      ${pumpModeLabel(o)}
                    </option>`,
                )}
              </select>`
            : html`<input
                  inputmode="numeric"
                  autocomplete="off"
                  aria-label="${name}, neuer Wert in ${unit}"
                  aria-describedby="range-${key}"
                  aria-invalid=${invalid ? "true" : "false"}
                  .value=${live(draft)}
                  ?disabled=${locked}
                  @input=${change}
                />
                <span>${unit}</span>
                <span class="range" id="range-${key}"
                  >${param.minimum} bis ${param.maximum} ${unit}</span
                >`
        }
        <button
          type="button"
          class="btn"
          aria-label="${name} ändern"
          ?disabled=${locked || value === null}
          @click=${() => {
            if (value !== null) void this.write(param, value);
          }}
        >
          Ändern
        </button>
      </div>
      ${
        original === null
          ? nothing
          : html`<button
              type="button"
              class="btn reset"
              aria-label="${name} zurücksetzen auf ${paramValue(param, original)}"
              ?disabled=${locked}
              @click=${() => void this.write(param, original)}
            >
              Zurücksetzen
            </button>`
      }
      <div class="result" role="status" tabindex="-1" data-key=${key}>
        ${
          this.writing === key
            ? html`<div class="wait">Wird geschrieben und zurückgelesen …</div>`
            : result
              ? html`<div class=${result.error ? "alert" : "ok"}>${result.text}</div>`
              : nothing
        }
      </div>
    </div>`;
  }

  /** `param` as shown in the question: its value is what the integration has to find. */
  private async write(param: BoilerParamState, value: number | string): Promise<void> {
    const { key } = param;
    if (!(await confirmAction(this, question(param, value), "In die Therme schreiben", 700)))
      return;
    if (this.writing || !this.api) return;
    this.writing = key;
    this.results = {};
    await this.updateComplete;
    // the clicked button is disabled now: stay at this setting
    this.renderRoot.querySelector<HTMLElement>(`.result[data-key="${key}"]`)?.focus();
    let result: Result;
    try {
      await this.api.setBoilerParameter(key, value, param.value);
      result = { error: false, text: `Übernommen: ${paramValue(param, value)}` };
      this.drafts = { ...this.drafts, [key]: undefined };
    } catch (err) {
      result = { error: true, text: `Fehlgeschlagen: ${errorText(err)}` };
    }
    this.writing = null;
    this.results = { [key]: result };
  }
}

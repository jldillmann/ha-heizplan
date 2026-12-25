/**
 * <heizplan-gas>: the estimated gas consumption on the boiler card, and for
 * administrators the dialog with a new meter reading, the stored readings and the
 * energy content of the gas. The values come from the card; typing and the dialog
 * redraw only this element.
 */

import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import { errorText, type HeizplanApi } from "./api";
import { confirmAction, icon, info } from "./components";
import { INFO } from "./heat-source-data";
import { cardStyles, sectionStyles } from "./styles";
import { addDays, localStamp, nowHA, pad, parseStamp, toHA } from "./time";
import type { GasReading, HeatSourceGas } from "./types";

/** how far back a reading can be entered (`gas.LOG_KEPT`) */
export const DAYS_BACK = 14;
/** `gas.ENERGY_MIN` / `ENERGY_MAX` */
const ENERGY = [7, 13] as const;
const METER_MAX = 9_999_999;
const SHOWN = 5;

type Parsed = { value: number } | { error: string };

/**
 * A meter reading as typed. Comma or dot separate the decimals; the other of the two
 * may group thousands. "1.234" could be either and is refused.
 */
export function parseReading(text: string): Parsed {
  const s = text.trim();
  if (!s) return { error: "Gib den Zählerstand ein." };
  if (/^[1-9]\d{0,2}\.\d{3}$/.test(s) || /^0\d+\.\d{3}$/.test(s))
    return {
      error: `„${s}“ ist nicht eindeutig. Trenne die Nachkommastellen mit einem Komma und lass den Tausenderpunkt weg.`,
    };
  const plain = /^\d+([.,]\d+)?$/.test(s)
    ? s.replace(",", ".")
    : /^[1-9]\d{0,2}(\.\d{3})+,\d+$/.test(s)
      ? s.replaceAll(".", "").replace(",", ".")
      : /^[1-9]\d{0,2}(,\d{3})+\.\d+$/.test(s)
        ? s.replaceAll(",", "")
        : null;
  if (plain === null) return { error: "Gib eine Zahl ein, z. B. 1234,567." };
  const value = Number(plain);
  return value > METER_MAX ? { error: "Dieser Zählerstand ist zu groß." } : { value };
}

export function parseEnergy(text: string): Parsed {
  const s = text.trim().replace(",", ".");
  const value = /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  return value >= ENERGY[0] && value <= ENERGY[1]
    ? { value }
    : { error: `Gib einen Wert zwischen ${ENERGY[0]} und ${ENERGY[1]} ein.` };
}

/** Why the time of an earlier reading is no good; `at` and `now` in Home Assistant's zone. */
export function timeError(at: string, now: Date): string | null {
  if (!at) return "Gib Datum und Uhrzeit vollständig ein.";
  const time = parseStamp(at);
  if (time > now) return "Der Zeitpunkt liegt in der Zukunft.";
  return time < addDays(now, -DAYS_BACK) ? `Möglich sind nur die letzten ${DAYS_BACK} Tage.` : null;
}

const decimals = (value: number, min: number, max = min): string =>
  value.toLocaleString("de-DE", { minimumFractionDigits: min, maximumFractionDigits: max });

/** "10.12.2026, 08:00" in the Home Assistant zone. */
export function readingTime(iso: string): string {
  const d = toHA(iso);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** [label, m³, kWh] per period; empty until calibrated. */
export function gasTiles(gas: HeatSourceGas): (readonly [string, string, string])[] {
  const days = gas.week_days;
  const periods: [string, number | null][] = [
    ["Heute", gas.today],
    ["Gestern", gas.yesterday],
    [days === 7 ? "Letzte 7 Tage" : `${days} erfasste Tage`, days > 1 ? gas.week : null],
  ];
  return periods.flatMap(([label, m3]) =>
    m3 === null
      ? []
      : [[label, `${decimals(m3, 1)} m³`, `${decimals(m3 * gas.energy, 0)} kWh`] as const],
  );
}

/** What has to be said instead of or besides the values. */
export function gasNote(gas: HeatSourceGas): string | null {
  if (!gas.available) return "Die Energiezähler der Therme werden gerade nicht gelesen.";
  if (gas.meter !== null) return null;
  return gas.readings.length
    ? "Noch eine Ablesung nötig, wenn mindestens 1 m³ mehr verbraucht ist."
    : "Trage einen Stand deines Gaszählers ein, in ein paar Tagen einen zweiten. Daraus berechnet Heizplan den Verbrauch.";
}

/** The estimated meter reading, as precise as the estimate is. */
export function meterText(gas: HeatSourceGas): string {
  const last = gas.readings.at(-1)?.value ?? 0;
  const unsure = (((gas.meter ?? 0) - last) * (gas.accuracy ?? 0)) / 100;
  return decimals(gas.meter ?? 0, unsure < 0.05 ? 2 : unsure < 0.5 ? 1 : 0);
}

/**
 * The question to ask before a reading of now that is far from the estimate: by more
 * than 1 m³ and than a fifth of the gas burnt since the last reading. Before the
 * calibration the estimate is rough: only by more than 2 m³ and a factor of 3.
 */
export function doubtText(gas: HeatSourceGas, value: number): string | null {
  const last = gas.readings.at(-1);
  // below the last reading the integration refuses it anyway
  if (gas.expected === null || !last || value < last.value) return null;
  const off = Math.abs(value - gas.expected);
  const [burnt, wanted] = [value - last.value, gas.expected - last.value];
  const far =
    gas.meter === null
      ? off > 2 && (burnt > 3 * wanted || wanted > 3 * burnt)
      : off > 1 && off > 0.2 * wanted;
  return far
    ? `Erwartet waren etwa ${decimals(gas.expected, gas.meter === null ? 0 : 1)} m³. Trotzdem ${decimals(value, 0, 3)} m³ eintragen?`
    : null;
}

/** The inputs of the open dialog. */
interface Draft {
  value: string;
  earlier: boolean;
  at: string;
  error: string | null;
  saving: boolean;
  /** the times that can be chosen: fixed, or the browser drops a date typed halfway */
  min: string;
  max: string;
}

const styles = css`
  :host {
    display: block;
  }
  .grid {
    grid-template-columns: repeat(3, minmax(0, 180px));
  }
  .kwh {
    display: block;
    font-weight: 400;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .est {
    margin: 6px 0 0;
  }
  .open {
    margin-top: 8px;
  }
  dialog.gasdialog {
    box-sizing: border-box;
    width: min(420px, calc(100vw - 16px));
    max-width: none;
    padding: 12px 16px 16px;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  h2 {
    font-size: var(--hp-fs-l);
    margin: 0;
  }
  label {
    display: block;
    margin: 8px 0 4px;
    font-size: var(--hp-fs-m);
  }
  input:not([type="radio"]) {
    box-sizing: border-box;
    width: 100%;
    min-height: var(--hp-touch);
    padding: 6px 8px;
    font: inherit;
    color: var(--hp-text);
    background: var(--hp-surface);
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
  }
  fieldset {
    display: flex;
    flex-wrap: wrap;
    gap: 0 20px;
    margin: 8px 0 0;
    padding: 0;
    border: none;
  }
  legend {
    padding: 0;
    font-size: var(--hp-fs-m);
  }
  fieldset label {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: var(--hp-touch);
    margin: 0;
  }
  dialog.hpdialog p.hint {
    white-space: normal;
    margin: 6px 0;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  dialog.hpdialog p.burning {
    color: var(--hp-text);
    font-weight: 600;
  }
  .alert {
    margin: 8px 0;
  }
  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 8px;
  }
  .part {
    border-top: 1px solid var(--hp-divider);
    margin-top: 16px;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: var(--hp-fs-m);
  }
  li span {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0 12px;
    flex: 1;
  }
  .row {
    display: flex;
    gap: 8px;
  }
  .row input {
    flex: 1;
    min-width: 0;
  }
`;

export class HeizplanGas extends LitElement {
  static override styles = [cardStyles, sectionStyles, styles];

  static override get properties() {
    return {
      gas: { attribute: false },
      admin: { attribute: false },
      burning: { attribute: false },
      form: { state: true },
      energy: { state: true },
      energyNote: { state: true },
      listError: { state: true },
      busy: { state: true },
      all: { state: true },
    };
  }

  gas?: HeatSourceGas;
  api?: HeizplanApi;
  admin = false;
  burning = false;
  /** the dialog is open while there is a draft */
  form: Draft | null = null;
  /** typed energy content; null: follows the stored one */
  energy: string | null = null;
  energyNote: { error: boolean; text: string } | null = null;
  listError: string | null = null;
  /** a deletion or the energy content is being written */
  busy = false;
  all = false;

  protected override updated(): void {
    const dialog = this.dialog;
    if (dialog && !dialog.open) dialog.showModal();
  }

  private get dialog(): HTMLDialogElement | null {
    return this.renderRoot.querySelector("dialog.gasdialog");
  }

  protected override render(): TemplateResult | typeof nothing {
    const gas = this.gas;
    if (!gas) return nothing;
    const tiles = gasTiles(gas);
    const note = gasNote(gas);
    return html`<h3>Gasverbrauch ${info("gas", INFO.gas)}</h3>
      ${note ? html`<div class="sub note">${note}</div>` : nothing}
      ${
        tiles.length
          ? html`<dl class="grid">
                ${tiles.map(
                  ([label, m3, kwh]) =>
                    html`<div>
                      <dt>${label}</dt>
                      <dd>${m3}<span class="kwh">${kwh}</span></dd>
                    </div>`,
                )}
              </dl>
              <div class="sub est">
                Geschätzt${
                  gas.accuracy === null
                    ? nothing
                    : `, Genauigkeit ± ${decimals(Math.max(1, gas.accuracy), 0)} %`
                }
              </div>
              ${
                gas.available && gas.meter !== null
                  ? html`<div class="sub">
                      Gaszähler müsste jetzt etwa ${meterText(gas)} m³ zeigen
                    </div>`
                  : nothing
              }`
          : nothing
      }
      ${
        this.admin
          ? html`<button type="button" class="btn open" aria-haspopup="dialog" @click=${this.open}>
              Zählerstand eintragen
            </button>`
          : nothing
      }
      ${this.admin && this.form ? this.renderDialog(gas, this.form) : nothing}`;
  }

  private readonly open = (): void => {
    const now = nowHA();
    this.form = {
      value: "",
      earlier: false,
      at: "",
      error: null,
      saving: false,
      min: localStamp(addDays(now, -DAYS_BACK)),
      // the dialog may stay open for a while; `timeError` knows the time
      max: localStamp(addDays(now, 1)),
    };
    this.energy = this.energyNote = this.listError = null;
    this.all = false;
  };

  /** Closing the element itself gives the focus back to the button. */
  private close(): void {
    this.dialog?.close();
  }

  private edit(changes: Partial<Draft>): void {
    if (this.form) this.form = { ...this.form, error: null, ...changes };
  }

  private renderDialog(gas: HeatSourceGas, form: Draft): TemplateResult {
    const time = (earlier: boolean, text: string): TemplateResult =>
      html`<label>
        <input
          type="radio"
          name="when"
          ?disabled=${form.saving}
          .checked=${live(form.earlier === earlier)}
          @change=${() => {
            this.edit({ earlier });
          }}
        />
        ${text}
      </label>`;
    return html`<dialog
      class="hpdialog gasdialog"
      aria-labelledby="gas-title"
      @close=${(e: Event) => {
        // not the confirmations on top of it
        if (e.target === e.currentTarget) this.form = null;
      }}
    >
      <div class="head">
        <h2 id="gas-title">Zählerstand eintragen</h2>
        <button
          type="button"
          class="icon"
          aria-label="Schließen"
          @click=${() => {
            this.close();
          }}
        >
          ${icon("close")}
        </button>
      </div>
      <form
        class="add"
        novalidate
        @submit=${(e: Event) => {
          e.preventDefault();
          void this.add();
        }}
      >
        <label for="value">Zählerstand (m³)</label>
        <input
          id="value"
          inputmode="decimal"
          autocomplete="off"
          autofocus
          aria-describedby="value-hint"
          ?disabled=${form.saving}
          .value=${live(form.value)}
          @input=${(e: Event) => {
            this.edit({ value: (e.target as HTMLInputElement).value });
          }}
        />
        <fieldset>
          <legend>Zeitpunkt</legend>
          ${time(false, "jetzt")}${time(true, "früher")}
        </fieldset>
        ${
          form.earlier
            ? html`<input
                type="datetime-local"
                aria-label="Datum und Uhrzeit der Ablesung"
                min=${form.min}
                max=${form.max}
                ?disabled=${form.saving}
                .value=${live(form.at)}
                @input=${(e: Event) => {
                  this.edit({ at: (e.target as HTMLInputElement).value });
                }}
              />`
            : nothing
        }
        <p class="hint" id="value-hint">
          Mit allen Nachkommastellen. Am genauesten, wenn der Brenner gerade aus ist.
        </p>
        ${
          this.burning && !form.earlier
            ? html`<p class="hint burning" role="status">
                Der Brenner läuft gerade: Warte am besten, bis er aus ist.
              </p>`
            : nothing
        }
        ${form.error ? html`<div class="alert" role="alert">${form.error}</div>` : nothing}
        <div class="actions">
          <button
            type="button"
            class="btn"
            @click=${() => {
              this.close();
            }}
          >
            Abbrechen
          </button>
          <button type="submit" class="btn primary" ?disabled=${form.saving}>
            ${form.saving ? "Wird eingetragen …" : "Eintragen"}
          </button>
        </div>
      </form>
      ${gas.readings.length || this.listError ? this.renderReadings(gas.readings) : nothing}
      ${this.renderEnergy(gas.energy)}
    </dialog>`;
  }

  /** Not entered: the inputs come back, with the keyboard in the first. */
  private unlock(form: Draft): void {
    this.form = form;
    void this.updateComplete.then(() => {
      this.renderRoot.querySelector<HTMLElement>("#value")?.focus();
    });
  }

  private async add(): Promise<void> {
    const { form, gas, api } = this;
    if (!form || !gas || !api || form.saving) return;
    const parsed = parseReading(form.value);
    if ("error" in parsed) {
      this.edit({ error: parsed.error });
      return;
    }
    const error = form.earlier ? timeError(form.at, nowHA()) : null;
    if (error) {
      this.edit({ error });
      return;
    }
    const saving = { ...form, error: null, saving: true };
    this.form = saving;
    // the estimate is of now: nothing to compare an earlier reading with
    const doubt = form.earlier ? null : doubtText(gas, parsed.value);
    if (doubt && !(await confirmAction(this, doubt, "Trotzdem eintragen"))) {
      if (this.form === saving) this.unlock(form);
      return;
    }
    try {
      await api.addGasReading(parsed.value, form.earlier ? form.at : undefined);
      // closed or reopened meanwhile: leave that one alone
      if (this.form === saving) this.close();
    } catch (err) {
      if (this.form === saving)
        this.unlock({ ...form, error: `Fehlgeschlagen: ${errorText(err)}` });
    }
  }

  private renderReadings(readings: GasReading[]): TemplateResult {
    const newest = [...readings].reverse();
    return html`<div class="part">
      <h3 id="readings" tabindex="-1">Ablesungen</h3>
      <ul aria-labelledby="readings">
        ${(this.all ? newest : newest.slice(0, SHOWN)).map((r) => {
          const when = readingTime(r.at);
          return html`<li>
            <span><time datetime=${r.at}>${when}</time><b>${decimals(r.value, 2, 3)} m³</b></span>
            <button
              type="button"
              class="icon"
              aria-label="Ablesung vom ${when} löschen"
              title="Löschen"
              ?disabled=${this.busy}
              @click=${() => void this.deleteReading(r)}
            >
              ${icon("delete-outline")}
            </button>
          </li>`;
        })}
      </ul>
      ${
        !this.all && newest.length > SHOWN
          ? html`<button
              type="button"
              class="btn"
              @click=${() => {
                this.all = true;
              }}
            >
              alle anzeigen (${newest.length})
            </button>`
          : nothing
      }
      ${this.listError ? html`<div class="alert" role="alert">${this.listError}</div>` : nothing}
    </div>`;
  }

  private async deleteReading({ at, value }: GasReading): Promise<void> {
    const question = `Ablesung vom ${readingTime(at)} (${decimals(value, 2, 3)} m³) löschen?`;
    if (!(await confirmAction(this, question, "Löschen"))) return;
    this.busy = true;
    this.listError = null;
    try {
      await this.api?.removeGasReading(at);
      // the button goes away: stay in the list
      this.renderRoot.querySelector<HTMLElement>("#readings")?.focus();
    } catch (err) {
      this.listError = `Fehlgeschlagen: ${errorText(err)}`;
    } finally {
      this.busy = false;
    }
  }

  private renderEnergy(stored: number): TemplateResult {
    const note = this.energyNote;
    return html`<form
      class="part"
      novalidate
      @submit=${(e: Event) => {
        e.preventDefault();
        void this.saveEnergy();
      }}
    >
      <label for="energy">Energiegehalt (kWh/m³)</label>
      <div class="row">
        <input
          id="energy"
          inputmode="decimal"
          autocomplete="off"
          aria-describedby="energy-hint"
          .value=${live(this.energy ?? decimals(stored, 0, 3))}
          @input=${(e: Event) => {
            this.energy = (e.target as HTMLInputElement).value;
            this.energyNote = null;
          }}
        />
        <button type="submit" class="btn" ?disabled=${this.busy || this.energy === null}>
          Speichern
        </button>
      </div>
      <p class="hint" id="energy-hint">Brennwert × Zustandszahl, steht auf der Gasrechnung.</p>
      ${
        note
          ? html`<div class=${note.error ? "alert" : "sub"} role=${note.error ? "alert" : "status"}>
              ${note.text}
            </div>`
          : nothing
      }
    </form>`;
  }

  private async saveEnergy(): Promise<void> {
    if (this.energy === null || this.busy) return;
    const parsed = parseEnergy(this.energy);
    if ("error" in parsed) {
      this.energyNote = { error: true, text: parsed.error };
      return;
    }
    this.busy = true;
    try {
      await this.api?.setGasEnergy(parsed.value);
      this.energy = null;
      this.energyNote = { error: false, text: "Gespeichert." };
    } catch (err) {
      this.energyNote = { error: true, text: `Fehlgeschlagen: ${errorText(err)}` };
    } finally {
      this.busy = false;
    }
  }
}

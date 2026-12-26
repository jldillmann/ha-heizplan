/**
 * <heizplan-days>: the statistics per day of the boiler card. One measure at a time as
 * bars (who controlled the boiler by colour), the outdoor mean as a line of its own below,
 * the values of one day, and the room controller compared with Heizplan.
 */

import { css, html, LitElement, nothing, svg, type TemplateResult } from "lit";
import { info } from "./components";
import { smoothPath } from "./heat-source-data";
import { cardStyles, sectionStyles } from "./styles";
import { addDays, DAYS, fromIso, isoDate, pad, weekday } from "./time";
import type { HeatSourceCompare, HeatSourceDay, HeatSourceDays } from "./types";

export type Measure = "starts" | "minutes" | "gas" | "per_degree";
export const MEASURES: readonly { id: Measure; label: string; gas?: true }[] = [
  { id: "starts", label: "Brennerstarts" },
  { id: "minutes", label: "Laufzeit" },
  { id: "gas", label: "Gas", gas: true },
  { id: "per_degree", label: "Gas je Grad", gas: true },
];
export const DAY_RANGES = [7, 14, 30] as const;
/** a day observed for less is incomplete (`days.COMPLETE_HOURS`) */
const COMPLETE_HOURS = 22.5;
/** a side of the comparison with fewer days says little */
const FEW_DAYS = 5;

export const PER_DEGREE_INFO = [
  "Gas je Grad",
  "Das Gas eines Tages, geteilt durch die Zahl der Grad, um die es draußen im Mittel kälter als 20 °C war. So lassen sich milde und kalte Tage vergleichen. Gezählt werden nur vollständige Tage, an denen es im Mittel kälter als 15 °C war. Angegeben in m³, dahinter in kWh.",
] as const;

const num = (value: number | null, digits = 1): string =>
  value === null ? "–" : value.toLocaleString("de-DE", { maximumFractionDigits: digits });

const unit = (value: number | null, name: string, digits = 1): string =>
  value === null ? "–" : `${num(value, digits)} ${name}`;

/** "0,250 m³ (2,6 kWh)"; `energy`: kWh per m³ (null: unknown) */
export function gasText(m3: number | null, energy: number | null, digits: number): string {
  if (m3 === null) return "–";
  const kwh = energy === null ? "" : ` (${num(m3 * energy, digits - 1)} kWh)`;
  return `${num(m3, digits)} m³${kwh}`;
}

/** The calendar days of the last `count` days ending `today`; null: nothing recorded. */
export function dayWindow(
  days: readonly HeatSourceDay[],
  today: Date,
  count: number,
): { date: string; day: HeatSourceDay | null }[] {
  return Array.from({ length: count }, (_, i) => {
    const date = isoDate(addDays(today, i - count + 1));
    return { date, day: days.find((d) => d.day === date) ?? null };
  });
}

/** "Mi 09.12." */
export function dayLabel(date: string): string {
  const d = fromIso(date);
  return `${DAYS[weekday(d)] ?? ""} ${pad(d.getDate())}.${pad(d.getMonth() + 1)}.`;
}

export function modeText(mode: HeatSourceDay["mode"]): string {
  return mode === "active" ? "Heizplan" : mode === "observe" ? "ohne Heizplan" : "gemischt";
}

/** All values of a day as [term, value]. */
export function dayValues(day: HeatSourceDay, energy: number | null): [string, string][] {
  return [
    ["Gesteuert von", modeText(day.mode)],
    ["Brennerstarts", num(day.starts)],
    ["Mittlere Laufzeit", unit(day.minutes, "min")],
    ["Anteil kleine Leistung", unit(day.low, "%", 0)],
    ["Gas", gasText(day.gas, energy, 2)],
    ["Gas je Grad", gasText(day.per_degree, energy, 3)],
    ["Außen im Mittel", unit(day.outdoor, "°C")],
    ...(day.hours < COMPLETE_HOURS
      ? [["Unvollständig", `${num(day.hours)} Std. gelesen`] as [string, string]]
      : []),
  ];
}

export interface CompareRow {
  label: string;
  observe: string;
  active: string;
}

export function compareRows(compare: HeatSourceCompare, energy: number | null): CompareRow[] {
  const { observe, active } = compare;
  const row = (
    label: string,
    text: (side: NonNullable<HeatSourceCompare["observe"]>) => string,
  ): CompareRow => ({
    label,
    observe: observe ? text(observe) : "–",
    active: active ? text(active) : "–",
  });
  return [
    row("Tage", (s) => num(s.days)),
    row("Starts je Tag", (s) => num(s.starts)),
    row("Laufzeit", (s) => unit(s.minutes, "min")),
    row("Kleine Leistung", (s) => unit(s.low, "%", 0)),
    row("Gas je Grad", (s) => gasText(s.per_degree, energy, 3)),
    row("Außen im Mittel", (s) => unit(s.outdoor, "°C")),
  ];
}

export const fewDays = ({ observe, active }: HeatSourceCompare): boolean =>
  (observe?.days ?? 0) < FEW_DAYS || (active?.days ?? 0) < FEW_DAYS;

const styles = css`
  :host {
    display: block;
  }
  .seg-ctl {
    margin: 0 0 6px;
  }
  .seg-ctl.wrap button {
    padding: 5px 10px;
  }
  .seg-ctl.wrap button[aria-disabled="true"] {
    opacity: 0.45;
    cursor: default;
  }
  .plot {
    display: grid;
    grid-template-columns: 34px minmax(0, 1fr);
    margin-top: 6px;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .scale {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: flex-end;
    padding-right: 4px;
    line-height: 1;
  }
  .bars {
    display: flex;
    height: 120px;
    border-bottom: 1px solid var(--hp-divider);
    border-top: 1px solid var(--hp-divider);
  }
  .bars button {
    display: flex;
    flex: 1;
    min-width: 0;
    align-items: flex-end;
    justify-content: center;
    padding: 0 1px;
    border-radius: 0;
  }
  .bars button[aria-pressed="true"] {
    background: color-mix(in srgb, var(--hp-text-2) 16%, transparent);
  }
  .bars i,
  .key i {
    border-radius: 4px 4px 0 0;
  }
  .bars i {
    width: 100%;
    max-width: 24px;
  }
  .active {
    background-color: var(--hp-primary);
  }
  .observe {
    background-color: color-mix(in srgb, var(--hp-text-2) 70%, var(--hp-surface));
  }
  .mixed {
    background-color: color-mix(in srgb, var(--hp-primary) 40%, var(--hp-surface));
  }
  .partial {
    background-image: repeating-linear-gradient(
      45deg,
      transparent 0 3px,
      var(--hp-surface) 3px 5px
    );
  }
  .outdoor {
    height: 34px;
    margin-top: 6px;
    width: 100%;
    overflow: visible;
  }
  .outdoor path {
    fill: none;
    stroke: #e91e63;
    stroke-width: 1.5;
    stroke-linecap: round;
    vector-effect: non-scaling-stroke;
  }
  .outscale {
    margin-top: 6px;
    height: 34px;
  }
  .dates {
    grid-column: 2;
    display: flex;
    justify-content: space-between;
  }
  .key {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 12px;
    margin: 6px 0;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .key i {
    display: inline-block;
    width: 10px;
    height: 10px;
    margin-right: 4px;
    border-radius: 2px;
  }
  .key i.line {
    height: 2px;
    vertical-align: middle;
    background: #e91e63;
  }
  .detail {
    background: var(--hp-surface-2);
    border-radius: var(--hp-r-s);
    padding: 8px 12px;
    font-size: var(--hp-fs-m);
  }
  .detail .grid {
    margin-top: 4px;
  }
  h4 {
    margin: 14px 0 4px;
    font-size: var(--hp-fs-m);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--hp-fs-s);
  }
  th,
  td {
    padding: 4px 2px;
    border-bottom: 1px solid var(--hp-divider);
    text-align: right;
    vertical-align: top;
  }
  th:first-child {
    text-align: left;
    font-weight: 400;
    color: var(--hp-text-2);
  }
  thead th {
    font-weight: 600;
    color: var(--hp-text);
  }
  td {
    font-weight: 600;
  }
`;

export interface DaysView {
  range: (typeof DAY_RANGES)[number];
  measure: Measure;
  /** ISO date of the day shown below the bars; null: the last one */
  selected: string | null;
}
export const DAYS_VIEW: DaysView = { range: 14, measure: "starts", selected: null };

export class HeizplanDays extends LitElement {
  static override styles = [cardStyles, sectionStyles, styles];

  static override get properties() {
    return {
      data: { attribute: false },
      energy: { attribute: false },
      calibrated: { attribute: false },
      today: { attribute: false },
      view: { attribute: false },
    };
  }

  data?: HeatSourceDays;
  /** kWh per m³; null: unknown */
  energy: number | null = null;
  /** the gas estimate has its two readings */
  calibrated = false;
  /** ISO date of today in the Home Assistant zone */
  today = "";
  /** owned by the card */
  view: DaysView = { ...DAYS_VIEW };

  private show(change: Partial<DaysView>): void {
    Object.assign(this.view, change);
    this.requestUpdate();
  }

  protected override render(): TemplateResult | typeof nothing {
    const data = this.data;
    if (!data) return nothing;
    if (!data.days.length)
      return html`<div class="sub">
        Noch keine Daten. Die Statistik beginnt, sobald Heizplan die Therme liest.
      </div>`;
    return html`${this.renderChart(data.days)}${this.renderCompare(data.compare)}`;
  }

  private renderChart(days: readonly HeatSourceDay[]): TemplateResult {
    const noGas = !this.calibrated && days.every((d) => d.gas === null);
    const measure =
      noGas && MEASURES.find((m) => m.id === this.view.measure)?.gas ? "starts" : this.view.measure;
    const label = MEASURES.find((m) => m.id === measure)?.label ?? "";
    const window = dayWindow(days, fromIso(this.today), this.view.range);
    const values = window.map(({ day }) => day?.[measure] ?? null);
    const max = Math.max(0, ...values.map((v) => v ?? 0)) || 1;
    const last = [...window].reverse().find((d) => d.day)?.date;
    const selected = window.find((d) => d.date === this.view.selected)?.date ?? last ?? this.today;
    const shown = window.find((d) => d.date === selected)?.day ?? null;
    const digits = measure === "per_degree" ? 3 : 1;
    return html`<div class="seg-ctl wrap" role="group" aria-label="Messwert">
        ${MEASURES.map((m) => {
          const off = noGas && m.gas === true;
          return html`<button
            type="button"
            class=${measure === m.id ? "on" : ""}
            aria-pressed=${measure === m.id ? "true" : "false"}
            aria-disabled=${off ? "true" : "false"}
            aria-describedby=${off ? "nogas" : nothing}
            @click=${() => {
              if (!off) this.show({ measure: m.id });
            }}
          >
            ${m.label}
          </button>`;
        })}
      </div>
      ${
        noGas
          ? html`<div class="sub" id="nogas">
              Gas: erst nach zwei Zählerständen (unter „Gasverbrauch“).
            </div>`
          : nothing
      }
      <div class="seg-ctl" role="group" aria-label="Zeitraum der Tage">
        ${DAY_RANGES.map(
          (range) =>
            html`<button
              type="button"
              class=${this.view.range === range ? "on" : ""}
              aria-pressed=${this.view.range === range ? "true" : "false"}
              @click=${() => {
                this.show({ range });
              }}
            >
              ${range} Tage
            </button>`,
        )}
      </div>
      ${
        measure === "per_degree"
          ? html`<div class="sub">
              m³ je Grad unter 20 °C ${info("per_degree", PER_DEGREE_INFO)}
            </div>`
          : nothing
      }
      <div class="plot">
        <div class="scale" aria-hidden="true"><span>${num(max, digits)}</span><span>0</span></div>
        <div
          class="bars"
          role="group"
          aria-label="${label} je Tag, Pfeiltasten wechseln den Tag"
          @keydown=${(e: KeyboardEvent) => {
            this.step(
              e,
              window.map((d) => d.date),
              selected,
            );
          }}
        >
          ${window.map(({ date, day }, i) => {
            const value = values[i] ?? null;
            const select = (): void => {
              this.show({ selected: date });
            };
            const cls = day
              ? `${day.mode ?? "mixed"} ${day.hours < COMPLETE_HOURS ? "partial" : ""}`
              : "";
            const spoken = day
              ? dayValues(day, this.energy)
                  .map(([term, text]) => `${term} ${text}`)
                  .join(", ")
              : "keine Daten";
            return html`<button
              type="button"
              data-day=${date}
              tabindex=${date === selected ? 0 : -1}
              aria-pressed=${date === selected ? "true" : "false"}
              aria-label="${dayLabel(date)}: ${spoken}"
              @click=${select}
              @focus=${select}
              @pointerenter=${select}
            >
              ${
                value === null
                  ? nothing
                  : html`<i class=${cls} style="height:${((value / max) * 100).toFixed(1)}%"></i>`
              }
            </button>`;
          })}
        </div>
        ${this.renderOutdoor(window.map(({ day }) => day?.outdoor ?? null))}
        <div class="dates" aria-hidden="true">
          <span>${dayLabel(window[0]?.date ?? this.today)}</span><span>heute</span>
        </div>
      </div>
      <div class="key">
        <span><i class="active"></i>Heizplan</span>
        <span><i class="observe"></i>ohne Heizplan</span>
        <span><i class="mixed"></i>gemischt</span>
        <span><i class="observe partial"></i>unvollständig</span>
        <span><i class="line"></i>Außen im Mittel</span>
      </div>
      <div class="detail">
        <strong>${dayLabel(selected)}${selected === this.today ? " (heute)" : ""}</strong>
        ${
          shown
            ? html`<dl class="grid">
                ${dayValues(shown, this.energy).map(
                  ([term, text]) =>
                    html`<div>
                      <dt>${term}</dt>
                      <dd>${text}</dd>
                    </div>`,
                )}
              </dl>`
            : html`<div class="sub">Keine Daten</div>`
        }
      </div>`;
  }

  private renderOutdoor(temperatures: readonly (number | null)[]): TemplateResult | typeof nothing {
    const known = temperatures.filter((v) => v !== null);
    if (!known.length) return nothing;
    const lo = Math.floor(Math.min(...known));
    const hi = Math.max(lo + 4, Math.ceil(Math.max(...known)));
    const lines: { x: number; y: number }[][] = [];
    let open: { x: number; y: number }[] | null = null;
    temperatures.forEach((v, i) => {
      if (v === null) {
        open = null;
        return;
      }
      if (!open) lines.push((open = []));
      open.push({ x: i * 10 + 5, y: 34 - ((v - lo) / (hi - lo)) * 34 });
    });
    return html`<div class="scale outscale" aria-hidden="true">
        <span>${hi}°</span><span>${lo}°</span>
      </div>
      <svg
        class="outdoor"
        viewBox="0 0 ${temperatures.length * 10} 34"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        ${lines.map((line) => {
          // a single day is a dot (a line of no length with round ends)
          const [only] = line;
          const points = line.length === 1 && only ? [only, only] : line;
          return svg`<path d=${smoothPath(points)} />`;
        })}
      </svg>`;
  }

  /** The arrow keys, Home and End walk the days: one tab stop for all bars. */
  private step(e: KeyboardEvent, dates: readonly string[], selected: string): void {
    const at = dates.indexOf(selected);
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: dates.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const date = dates[Math.max(0, Math.min(dates.length - 1, to))];
    if (date !== undefined)
      this.renderRoot.querySelector<HTMLElement>(`[data-day="${date}"]`)?.focus();
  }

  private renderCompare(compare: HeatSourceCompare): TemplateResult | typeof nothing {
    if (!compare.observe && !compare.active) return nothing;
    return html`<h4>Vergleich ${info("compare_per_degree", PER_DEGREE_INFO)}</h4>
      <table>
        <thead>
          <tr>
            <td></td>
            <th scope="col">Ohne Heizplan</th>
            <th scope="col">Heizplan</th>
          </tr>
        </thead>
        <tbody>
          ${compareRows(compare, this.energy).map(
            (row) =>
              html`<tr>
                <th scope="row">${row.label}</th>
                <td>${row.observe}</td>
                <td>${row.active}</td>
              </tr>`,
          )}
        </tbody>
      </table>
      <div class="sub">
        ${fewDays(compare) ? "Noch wenig Daten. " : ""}Mittel der vollständigen Tage der letzten 60
        Tage.
      </div>`;
  }
}

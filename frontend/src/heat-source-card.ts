/**
 * <heizplan-heat-source-card> – the boiler ("Therme"): mode, proposed flow next to
 * what the room controller asks, current values, history, statistics and settings.
 * Reads the shared state of the integration; the only write is the mode (select).
 */

import { css, html, LitElement, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { errorText, HeizplanApi, isCompatible } from "./api";
import { yAxis } from "./chart-data";
import { pathOf } from "./chart-element";
import { icon } from "./components";
import { heizplanEntity, roomName } from "./entities";
import { fmt } from "./format";
import type { HomeAssistant } from "./hass";
import {
  foreignText,
  heatChartData,
  INFO,
  MODE_LABELS,
  PARAM_FIELDS,
  paramChanges,
  paramDraft,
  proposalText,
  recommendationText,
  withUnit,
  type InfoKey,
  type ParamDraft,
  type Series,
} from "./heat-source-data";
import { storeFor } from "./store";
import { cardStyles } from "./styles";
import { pad, setTimeZone, toHA } from "./time";
import {
  HEAT_SOURCE_ENUMS,
  HEAT_SOURCE_PARAM_BOUNDS,
  HEAT_SOURCE_PARAMS_KEYS,
  type CardConfig,
  type CardState,
  type HeatSource,
  type HeatSourceMode,
  type HeatSourceParams,
} from "./types";

const HOUR = 3600000;
const PAD = { left: 34, right: 8, top: 8, bottom: 22 };
const CHART_HEIGHT = 190;

const SERIES: { id: Series; label: string }[] = [
  { id: "flow", label: "Vorlauf" },
  { id: "return", label: "Rücklauf" },
  { id: "proposal", label: "Vorschlag" },
  { id: "foreign", label: "Raumregler" },
];

const styles = css`
  ha-card {
    padding: 12px 16px 16px;
  }
  .top {
    flex-wrap: wrap;
    padding: 0 0 8px;
  }
  .alert {
    margin: 0 0 10px;
  }
  h3 {
    font-size: var(--hp-fs-l);
    margin: 16px 0 6px;
  }
  .proposal {
    background: var(--hp-surface-2);
    border-radius: var(--hp-r-s);
    padding: 10px 12px;
  }
  .proposal .big {
    font-size: var(--hp-fs-l);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 8px 12px;
    margin: 0;
  }
  dt {
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  dd {
    margin: 0;
    font-weight: 600;
  }
  ul {
    margin: 0;
    padding-left: 20px;
  }
  .csvg path {
    fill: none;
    stroke-width: 2;
  }
  .hflow {
    stroke: var(--hp-heat);
    background: var(--hp-heat);
  }
  .hreturn {
    stroke: var(--hp-primary);
    background: var(--hp-primary);
  }
  .hproposal {
    stroke: #43a047;
    background: #43a047;
    stroke-dasharray: 6 3;
  }
  .hforeign {
    stroke: #8e24aa;
    background: #8e24aa;
    stroke-dasharray: 2 3;
  }
  .hflame {
    fill: var(--hp-soll);
    background: color-mix(in srgb, var(--hp-soll) 35%, transparent);
    fill-opacity: 0.2;
  }
  .legend i {
    display: inline-block;
    width: 14px;
    height: 3px;
    margin-right: 4px;
    vertical-align: middle;
  }
  .legend i.hflame {
    height: 10px;
  }
  .info {
    /* a larger target that does not make its label taller */
    padding: 4px;
    margin: -6px 0;
    vertical-align: middle;
    color: var(--hp-text-2);
    line-height: 0;
  }
  .info .ic {
    --hp-ic: 18px;
    --mdc-icon-size: 18px;
  }
  .pop {
    max-width: min(320px, calc(100vw - 48px));
    padding: 12px 16px;
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    background: var(--hp-surface);
    color: var(--hp-text);
    font-size: var(--hp-fs-m);
    font-weight: 400;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  }
  .pop strong {
    display: block;
    margin-bottom: 4px;
  }
  .params {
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

export class HeizplanHeatSourceCard extends LitElement {
  static override styles = [cardStyles, styles];

  static override get properties() {
    return {
      hass: { attribute: false },
      heading: { state: true },
      data: { state: true },
      width: { state: true },
      connectionError: { state: true },
      error: { state: true },
      form: { state: true },
    };
  }

  hass?: HomeAssistant;
  heading = "Therme";
  data?: CardState;
  width = 360;
  connectionError: string | null = null;
  error: string | null = null;
  /** the open form of the flow parameters: the values it was opened with and the inputs */
  form: {
    initial: HeatSourceParams;
    draft: ParamDraft;
    error: string | null;
    saving: boolean;
  } | null = null;

  private readonly api = new HeizplanApi(() => this.hass as HomeAssistant);
  private unsubscribe: (() => void) | null = null;
  private resizeObserver: ResizeObserver | undefined;

  setConfig(config: CardConfig): void {
    if (typeof config !== "object") throw new Error("Ungültige Konfiguration");
    this.heading = config.title ?? "Therme";
  }

  static getStubConfig(): Partial<CardConfig> {
    return {};
  }

  getCardSize(): number {
    return 10;
  }

  getGridOptions(): Record<string, unknown> {
    return { columns: "full", min_columns: 6, rows: "auto" };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.resizeObserver = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && Math.abs(w - this.width) > 1) this.width = w;
    });
    this.resizeObserver.observe(this);
    this.subscribe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  private subscribe(): void {
    if (this.unsubscribe || !this.hass || !this.isConnected) return;
    this.unsubscribe = storeFor(this.hass).subscribe((snapshot) => {
      this.connectionError = snapshot.error;
      this.data = snapshot.state;
    }, true);
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    // only room names come from hass: the integration's updates are frequent enough for them
    return !(changed.size === 1 && changed.has("hass") && this.data);
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass) {
      setTimeZone(this.hass.config.time_zone);
      this.subscribe();
    }
  }

  protected override render(): TemplateResult {
    const data = this.data;
    const compatible = !data || isCompatible(data);
    const source = compatible ? data?.heat_source : undefined;
    const error = this.error ?? this.connectionError;
    return html`<ha-card>
      <div class="top">
        <div class="h1">${this.heading}</div>
        ${source ? this.renderControls(source) : nothing}
      </div>
      ${error ? html`<div class="alert" role="alert">${error}</div>` : nothing}
      ${source && this.isAdmin ? this.renderForm(source) : nothing}
      ${this.renderBody(compatible, source)}
    </ha-card>`;
  }

  private get isAdmin(): boolean {
    return this.hass?.user?.is_admin ?? false;
  }

  private renderForm(source: HeatSource): TemplateResult | typeof nothing {
    const form = this.form;
    if (!form) return nothing;
    return html`<form
      class="params"
      novalidate
      aria-label="Vorlauf-Parameter"
      @submit=${(e: Event) => {
        e.preventDefault();
        void this.saveParams(source.params);
      }}
    >
      <h3>Vorlauf-Parameter</h3>
      ${HEAT_SOURCE_PARAMS_KEYS.map((key) => {
        const { label, unit, step } = PARAM_FIELDS[key];
        const [, min, max] = HEAT_SOURCE_PARAM_BOUNDS[key];
        return html`<label>
          <span>${label}</span>
          <input
            type="number"
            inputmode="decimal"
            name=${key}
            min=${min}
            max=${max}
            step=${step}
            .value=${form.draft[key]}
            @input=${(e: Event) => {
              form.draft[key] = (e.target as HTMLInputElement).value;
            }}
          />
          <span class="unit">${unit}</span>
        </label>`;
      })}
      ${form.error ? html`<div class="alert" role="alert">${form.error}</div>` : nothing}
      <div class="actions">
        <button
          type="button"
          class="btn"
          @click=${() => {
            this.form = null;
          }}
        >
          Abbrechen
        </button>
        <button type="submit" class="btn primary" ?disabled=${form.saving}>Speichern</button>
      </div>
    </form>`;
  }

  private async saveParams(current: HeatSourceParams): Promise<void> {
    const form = this.form;
    if (!form) return;
    const result = paramChanges(form.initial, current, form.draft);
    if ("error" in result) {
      this.form = { ...form, error: result.error };
      return;
    }
    if (!Object.keys(result.values).length) {
      this.form = null;
      return;
    }
    const saving = { ...form, error: null, saving: true };
    this.form = saving;
    try {
      await this.api.setHeatSourceParams(result.values);
      // closed or reopened meanwhile: leave that one alone
      if (this.form === saving) this.form = null;
    } catch (err) {
      if (this.form === saving)
        this.form = { ...saving, saving: false, error: `Fehlgeschlagen: ${errorText(err)}` };
    }
  }

  private renderBody(
    compatible: boolean,
    source: HeatSource | null | undefined,
  ): TemplateResult | typeof nothing {
    if (!compatible)
      return html`<div class="alert">Karte und Integration passen nicht zusammen.</div>`;
    if (!this.data) return html`<div class="sub">Lädt …</div>`;
    if (!source)
      return html`<div class="sub">
        Keine Therme eingerichtet – unter Einstellungen → Geräte &amp; Dienste → Heizplan → „Therme
        hinzufügen“.
      </div>`;
    if (source.mode === "off")
      return html`<div class="sub">Heizplan liest und steuert die Therme nicht.</div>`;
    return html`${this.renderProposal(source)}${renderValues(source)}
    ${this.renderChart(source)}${renderStats(source)}${renderDevice(source)}
    ${
      source.recommendations.length
        ? html`<h3>Empfehlungen</h3>
            <ul>
              ${source.recommendations.map((r) => html`<li>${recommendationText(r, source)}</li>`)}
            </ul>`
        : nothing
    }`;
  }

  private renderControls(source: HeatSource): TemplateResult {
    const entity = heizplanEntity(
      Object.values(this.hass?.entities ?? {}),
      "select",
      "heat_source_mode",
    );
    return html`<div class="topctl">
      ${
        source.mode === "off"
          ? nothing
          : html`<span class="badge ${source.connected ? "muted" : "offline"}"
              >${source.connected ? "Verbunden" : "Keine Verbindung"}</span
            >`
      }
      ${
        this.isAdmin
          ? html`<button
              class="icon gear ${this.form ? "on" : ""}"
              title="Vorlauf-Parameter ändern"
              aria-label="Vorlauf-Parameter ändern"
              aria-expanded=${this.form ? "true" : "false"}
              @click=${() => {
                this.form = this.form
                  ? null
                  : {
                      initial: source.params,
                      draft: paramDraft(source.params),
                      error: null,
                      saving: false,
                    };
              }}
            >
              ${icon("cog")}
            </button>`
          : nothing
      }
      <div class="seg-ctl" role="group" aria-label="Thermensteuerung">
        ${HEAT_SOURCE_ENUMS.mode.map(
          (mode) =>
            html`<button
              class=${source.mode === mode ? "on" : ""}
              aria-pressed=${source.mode === mode ? "true" : "false"}
              ?disabled=${!entity}
              @click=${() => {
                if (entity && source.mode !== mode) void this.setMode(entity, mode);
              }}
            >
              ${MODE_LABELS[mode]}
            </button>`,
        )}
      </div>
    </div>`;
  }

  private async setMode(entity: string, mode: HeatSourceMode): Promise<void> {
    this.error = null;
    try {
      await this.api.setHeatSourceMode(entity, mode);
    } catch (err) {
      this.error = `Fehlgeschlagen: ${errorText(err)}`;
    }
  }

  private renderProposal(source: HeatSource): TemplateResult {
    const hass = this.hass;
    const proposal = source.proposal;
    const rooms = hass && proposal ? proposal.rooms.map((e) => roomName(hass, e)) : [];
    return html`<div class="proposal">
      <div class="big">${proposalText(proposal)} ${info("proposal")}</div>
      ${
        rooms.length
          ? html`<div class="sub">
              Bedarf: ${rooms.join(", ")} · größter Bedarf ${fmt(proposal?.kelvin)} K
            </div>`
          : nothing
      }
      <div>${foreignText(source.foreign)} ${info("foreign")}</div>
    </div>`;
  }

  private renderChart(source: HeatSource): TemplateResult {
    const data = heatChartData(source.history, Date.now());
    const { from, to } = data;
    const W = Math.max(260, this.width - 34);
    const plotW = W - PAD.left - PAD.right;
    const plotH = CHART_HEIGHT - PAD.top - PAD.bottom;
    const axis = yAxis(data.min, data.max);
    // yAxis labels every 1-2 K, too dense for the range of a boiler
    const step = axis.hi - axis.lo > 24 ? 10 : axis.hi - axis.lo > 8 ? 4 : 2;
    const ticks = axis.ticks.filter((v) => v % step === 0);
    const x = (t: number): number => PAD.left + ((t - from) / (to - from)) * plotW;
    const y = (v: number): number => PAD.top + (1 - (v - axis.lo) / (axis.hi - axis.lo)) * plotH;
    const hours: number[] = [];
    for (let t = Math.ceil(from / HOUR) * HOUR; t <= to; t += HOUR) hours.push(t);
    return html`<h3>Verlauf (4 Stunden)</h3>
      <div class="chart">
        <svg
          class="csvg"
          viewBox="0 0 ${W} ${CHART_HEIGHT}"
          width=${W}
          height=${CHART_HEIGHT}
          role="img"
          aria-label="Vorlauf, Rücklauf, Vorschlag, Raumregler und Brenner der letzten 4 Stunden"
        >
          ${data.flame.map(
            ([a, b]) =>
              svg`<rect class="hflame" x=${x(a)} y=${PAD.top} width=${x(b) - x(a)} height=${plotH} />`,
          )}
          ${hours.map(
            (t) =>
              svg`<line class="cg" x1=${x(t)} x2=${x(t)} y1=${PAD.top} y2=${PAD.top + plotH} />
                <text class="cx" x=${x(t)} y=${CHART_HEIGHT - 6} text-anchor="middle">${pad(toHA(t).getHours())}:00</text>`,
          )}
          ${ticks.map(
            (v) =>
              svg`<text class="cy" x=${PAD.left - 6} y=${y(v) + 3.5} text-anchor="end">${v}°</text>`,
          )}
          ${SERIES.map((s) =>
            data.lines[s.id].map(
              (line) =>
                svg`<path class="h${s.id}" d=${pathOf(line.map((p) => ({ x: x(p.t), y: y(p.v) })))} />`,
            ),
          )}
        </svg>
        <div class="legend">
          ${SERIES.map((s) => html`<span><i class="h${s.id}"></i>${s.label}</span>`)}
          <span><i class="hflame"></i>Brenner an</span>
        </div>
      </div>`;
  }
}

/** ⓘ button with a short explanation (native popover: closes with Escape or a click outside). */
function info(key: InfoKey): TemplateResult {
  const [term, text] = INFO[key];
  return html`<button
      type="button"
      class="info"
      popovertarget="info-${key}"
      aria-label="Erklärung: ${term}"
    >
      ${icon("information-outline")}
    </button>
    <div id="info-${key}" class="pop" popover role="note"><strong>${term}</strong>${text}</div>`;
}

type Item = readonly [label: string, value: string, info?: InfoKey];

const list = (items: readonly Item[]): TemplateResult =>
  html`<dl class="grid">
    ${items.map(
      ([label, value, key]) =>
        html`<div>
          <dt>${label} ${key ? info(key) : nothing}</dt>
          <dd>${value}</dd>
        </div>`,
    )}
  </dl>`;

/** A number with its unit, one decimal only when needed ("8.421 h", "10,5 kW"); "–" if unknown. */
const num = (value: number | null | undefined, unit = ""): string =>
  value === null || value === undefined
    ? "–"
    : `${value.toLocaleString("de-DE", { maximumFractionDigits: 1 })} ${unit}`.trim();

function renderValues({ values: v, knob }: HeatSource): TemplateResult {
  const spread = v.flow !== null && v.return !== null ? v.flow - v.return : null;
  return html`<h3>Aktuelle Werte</h3>
    ${list([
      ["Vorlauf", withUnit(v.flow, "°C")],
      ["Rücklauf", withUnit(v.return, "°C")],
      ["Spreizung", withUnit(spread, "K"), "spread"],
      ["Brenner", v.flame === null ? "–" : v.flame ? "an" : "aus"],
      ["Heizungspumpe", v.pump === null ? "–" : v.pump ? "an" : "aus"],
      ["Modulation", num(v.modulation, "%"), "modulation"],
      ["Wasserdruck", withUnit(v.pressure, "bar")],
      ["Status", v.state_number === null ? "–" : `S.${v.state_number}`],
      ["Vorlauf-Soll der Therme", withUnit(v.flow_desired, "°C")],
      ...(knob === null ? [] : [["Drehknopf", withUnit(knob, "°C"), "knob"] as const]),
    ])}`;
}

function renderStats({ stats }: HeatSource): TemplateResult {
  return html`<h3>Statistik</h3>
    ${list([
      ["Brennerstarts (24 h)", num(stats.starts), "starts"],
      ["Mittlere Laufzeit", withUnit(stats.average_minutes, "min")],
      ["Kurze Läufe (< 5 min)", num(stats.short)],
      ["Beobachtungsdauer", withUnit(stats.hours_observed, "Std.")],
    ])}
    ${
      stats.hours_observed < 24
        ? html`<div class="sub">Noch keine 24 Stunden beobachtet.</div>`
        : nothing
    }`;
}

function renderDevice({ device: d }: HeatSource): TemplateResult {
  return html`<h3>Einstellungen der Therme</h3>
    <div class="sub">Nur gelesen – Heizplan ändert keine Einstellungen der Therme.</div>
    ${list([
      ["Teillast d.00", num(d.partload_kw, "kW"), "partload"],
      ["Sperrzeit d.02", num(d.block_time, "min"), "block_time"],
      ["Max. Vorlauf d.71", num(d.flowset_max, "°C"), "flowset_max"],
      ["Pumpe", d.pump_mode ?? "–", "pump_mode"],
      ["Pumpennachlauf", num(d.postrun, "min"), "postrun"],
      ["Brennerstunden", num(d.burner_hours, "h")],
      ["Brennerstarts gesamt", num(d.starts_total)],
    ])}`;
}

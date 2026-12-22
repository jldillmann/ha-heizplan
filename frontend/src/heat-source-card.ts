/**
 * <heizplan-heat-source-card> – the boiler ("Therme"): mode, proposed flow next to
 * what the room controller asks, current values, history, statistics and settings.
 * Reads the shared state of the integration; the only write is the mode (select).
 */

import { css, html, LitElement, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { errorText, HeizplanApi, isCompatible } from "./api";
import { yAxis } from "./chart-data";
import { pathOf } from "./chart-element";
import { icon, moreInfo } from "./components";
import { heizplanEntity, roomName } from "./entities";
import { fmt } from "./format";
import type { HomeAssistant } from "./hass";
import { HistoryLoader } from "./history-loader";
import {
  CURVE_ENTITIES,
  foreignText,
  heatChartData,
  INFO,
  MODE_LABELS,
  PARAM_LABELS,
  paramChanges,
  paramDraft,
  proposalText,
  RANGES,
  recommendationText,
  withUnit,
  type InfoKey,
  type CurveEntities,
  type ParamDraft,
  type Range,
  type Series,
} from "./heat-source-data";
import { renderMismatch } from "./notices";
import { HeizplanStoreController } from "./store-controller";
import { cardStyles } from "./styles";
import { pad, toHA } from "./time";
import {
  HEAT_SOURCE_ENUMS,
  HEAT_SOURCE_PARAMS_KEYS,
  HEAT_SOURCE_PARAMS_META,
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

type EntityOf = (domain: string, translationKey: string) => string | undefined;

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
  .value {
    /* a larger target that does not move the value */
    padding: 6px 0;
    margin: -6px 0;
    min-width: var(--hp-touch);
    text-align: left;
    font-weight: inherit;
  }
  .value:hover {
    text-decoration: underline;
  }
  .value:focus-visible {
    outline: 2px solid var(--hp-primary);
  }
  .vhead {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin: 16px 0 6px;
  }
  .vhead h3,
  .vhead .seg-ctl {
    margin: 0;
  }
  .vhead .seg-ctl button {
    white-space: nowrap;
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
      range: { state: true },
    };
  }

  hass?: HomeAssistant;
  heading = "Therme";
  data?: CardState;
  width = 360;
  connectionError: string | null = null;
  error: string | null = null;
  /** hours of the curve, remembered as long as the card lives */
  range: Range = 4;
  private readonly history = new HistoryLoader(this);
  private signature: unknown[] = [];
  private lookup?: {
    registry: HomeAssistant["entities"];
    entries: Parameters<typeof heizplanEntity>[0];
  };
  /** the open form of the flow parameters: the values it was opened with and the inputs */
  form: {
    initial: HeatSourceParams;
    draft: ParamDraft;
    error: string | null;
    saving: boolean;
  } | null = null;

  private readonly api = new HeizplanApi(() => this.hass as HomeAssistant);
  private readonly store = new HeizplanStoreController(this, {
    heatSource: true,
    // the time axis moves and the history is refreshed
    clock: true,
    onResize: (entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && Math.abs(w - this.width) > 1) this.width = w;
    },
    onSnapshot: (snapshot) => {
      this.connectionError = snapshot.error;
      this.data = snapshot.state;
    },
  });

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

  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (this.store.hassUpdate(changed)) return true;
    if (changed.size !== 1 || !changed.has("hass") || !this.data) return true;
    // besides the curve only room names come from hass: the integration's updates are
    // frequent enough for them
    return this.currentSignature().some((s, i) => s !== this.signature[i]);
  }

  /** The registry and the states of the curve. */
  private currentSignature(): unknown[] {
    const curve = this.curveEntities();
    return [
      this.hass?.entities,
      ...Object.keys(CURVE_ENTITIES).map((key) => {
        const entity = curve[key as keyof CurveEntities];
        return entity ? this.hass?.states[entity] : undefined;
      }),
    ];
  }

  protected override updated(): void {
    this.signature = this.currentSignature();
    const hass = this.hass;
    const source = this.data && isCompatible(this.data) ? this.data.heat_source : undefined;
    if (!hass || !source || source.mode === "off") return;
    const curve = this.curveEntities();
    const ids = Object.values(curve);
    if (ids.length)
      this.history.ensure(
        hass,
        ids,
        this.range * HOUR,
        curve.flame ? hass.states[curve.flame]?.state : undefined,
      );
  }

  private readonly entityOf: EntityOf = (domain, translationKey) => {
    const registry = this.hass?.entities;
    if (!registry) return undefined;
    // searched once per registry, not for every value of every render
    if (this.lookup?.registry !== registry)
      this.lookup = { registry, entries: Object.values(registry) };
    return heizplanEntity(this.lookup.entries, domain, translationKey);
  };

  private curveEntities(): CurveEntities {
    const curve: CurveEntities = {};
    for (const [key, [domain, translationKey]] of Object.entries(CURVE_ENTITIES)) {
      const entity = this.entityOf(domain, translationKey);
      if (entity) curve[key as keyof CurveEntities] = entity;
    }
    return curve;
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
      ${compatible && this.data ? renderMismatch(this.data) : nothing}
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
        const label = PARAM_LABELS[key];
        const { minimum, maximum, step, unit } = HEAT_SOURCE_PARAMS_META[key];
        return html`<label>
          <span>${label}</span>
          <input
            type="number"
            inputmode="decimal"
            name=${key}
            min=${minimum}
            max=${maximum}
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
    if (!this.data) return html`<div class="sub">Lädt …</div>`;
    if (!compatible) return renderMismatch(this.data);
    if (!source)
      return html`<div class="sub">
        Keine Therme eingerichtet – unter Einstellungen → Geräte &amp; Dienste → Heizplan → „Therme
        hinzufügen“.
      </div>`;
    if (source.mode === "off")
      return html`<div class="sub">Heizplan liest und steuert die Therme nicht.</div>`;
    return html`${this.renderProposal(source)}${renderValues(source, this.entityOf)}
    ${this.renderChart()}${renderStats(source, this.entityOf)}${renderDevice(source, this.entityOf)}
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
      <div class="big">
        ${valueButton(proposalText(proposal), this.entityOf("sensor", "flow_proposal"))}
        ${info("proposal")}
      </div>
      ${
        rooms.length
          ? html`<div class="sub">
              Bedarf: ${rooms.join(", ")} · größter Bedarf ${fmt(proposal?.kelvin)} K
            </div>`
          : nothing
      }
      <div>
        ${valueButton(foreignText(source.foreign), this.entityOf("sensor", "controller_flow"))}
        ${info("foreign")}
      </div>
    </div>`;
  }

  private renderChart(): TemplateResult {
    const curve = this.curveEntities();
    const head = html`<div class="vhead">
      <h3>Verlauf</h3>
      <div class="seg-ctl" role="group" aria-label="Zeitraum des Verlaufs">
        ${Object.keys(RANGES).map((key) => {
          const range = Number(key) as Range;
          return html`<button
            type="button"
            class=${this.range === range ? "on" : ""}
            aria-pressed=${this.range === range ? "true" : "false"}
            @click=${() => {
              this.range = range;
            }}
          >
            ${range} h
          </button>`;
        })}
      </div>
    </div>`;
    const history = this.history.data;
    const hint = !Object.keys(curve).length
      ? "Kein Verlauf verfügbar"
      : !history
        ? "Lädt …"
        : history.rows
          ? null
          : "Verlauf nicht verfügbar";
    if (hint !== null || !history?.rows)
      return html`${head}
        <div class="sub">${hint}</div>`;
    const to = Date.now();
    const data = heatChartData(
      curve,
      history.rows,
      this.hass?.states ?? {},
      to - this.range * HOUR,
      to,
    );
    const { from } = data;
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
    for (let t = Math.ceil(from / HOUR) * HOUR; t <= to; t += HOUR)
      if (toHA(t).getHours() % RANGES[this.range] === 0) hours.push(t);
    const shown = SERIES.filter((s) => curve[s.id]);
    const names = [...shown.map((s) => s.label), ...(curve.flame ? ["Brenner"] : [])];
    return html`${head}
      <div class="chart">
        <svg
          class="csvg"
          viewBox="0 0 ${W} ${CHART_HEIGHT}"
          width=${W}
          height=${CHART_HEIGHT}
          role="img"
          aria-label="Verlauf der letzten ${this.range} Stunden: ${names.join(", ")}"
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
          ${shown.map((s) => html`<span><i class="h${s.id}"></i>${s.label}</span>`)}
          ${curve.flame ? html`<span><i class="hflame"></i>Brenner an</span>` : nothing}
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

/** A value as a button that opens its entity; plain text without one. */
function valueButton(value: string, entity: string | undefined, label?: string) {
  if (!entity) return value;
  return html`<button
    type="button"
    class="value"
    aria-label=${label ? `${label}: ${value}` : value}
    @click=${(e: Event) => {
      moreInfo(e.currentTarget as Element, entity);
    }}
  >
    ${value}
  </button>`;
}

type Item = readonly [label: string, value: string, info?: InfoKey, entity?: string];

const list = (items: readonly Item[]): TemplateResult =>
  html`<dl class="grid">
    ${items.map(
      ([label, value, key, entity]) =>
        html`<div>
          <dt>${label} ${key ? info(key) : nothing}</dt>
          <dd>${valueButton(value, entity, label)}</dd>
        </div>`,
    )}
  </dl>`;

/** A number with its unit, one decimal only when needed ("8.421 h", "10,5 kW"); "–" if unknown. */
const num = (value: number | null | undefined, unit = ""): string =>
  value === null || value === undefined
    ? "–"
    : `${value.toLocaleString("de-DE", { maximumFractionDigits: 1 })} ${unit}`.trim();

function renderValues({ values: v, knob }: HeatSource, entityOf: EntityOf): TemplateResult {
  const spread = v.flow !== null && v.return !== null ? v.flow - v.return : null;
  const sensor = (key: string): string | undefined => entityOf("sensor", key);
  const binary = (key: string): string | undefined => entityOf("binary_sensor", key);
  const onOff = (on: boolean | null): string => (on === null ? "–" : on ? "an" : "aus");
  return html`<h3>Aktuelle Werte</h3>
    ${list([
      ["Vorlauf", withUnit(v.flow, "°C"), undefined, sensor("boiler_flow")],
      ["Rücklauf", withUnit(v.return, "°C"), undefined, sensor("boiler_return")],
      ["Spreizung", withUnit(spread, "K"), "spread", sensor("boiler_spread")],
      ["Brenner", onOff(v.flame), undefined, binary("burner")],
      ["Heizungspumpe", onOff(v.pump), undefined, binary("heat_source_pump")],
      ["Modulation", num(v.modulation, "%"), "modulation", sensor("boiler_modulation")],
      ["Wasserdruck", withUnit(v.pressure, "bar"), undefined, sensor("boiler_pressure")],
      [
        "Status",
        v.state_number === null ? "–" : `S.${v.state_number}`,
        undefined,
        sensor("boiler_state"),
      ],
      [
        "Vorlauf-Soll der Therme",
        withUnit(v.flow_desired, "°C"),
        undefined,
        sensor("boiler_flow_desired"),
      ],
      ...(knob === null ? [] : [["Drehknopf", withUnit(knob, "°C"), "knob"] as const]),
    ])}`;
}

function renderStats({ stats }: HeatSource, entityOf: EntityOf): TemplateResult {
  const sensor = (key: string): string | undefined => entityOf("sensor", key);
  return html`<h3>Statistik</h3>
    ${list([
      ["Brennerstarts (24 h)", num(stats.starts), "starts", sensor("burner_starts")],
      [
        "Mittlere Laufzeit (24 h)",
        withUnit(stats.average_minutes, "min"),
        undefined,
        sensor("burner_run_time"),
      ],
      ["Kurze Läufe (24 h, < 5 min)", num(stats.short)],
      ["Beobachtungsdauer", withUnit(stats.hours_observed, "Std.")],
    ])}
    ${
      stats.hours_observed < 24
        ? html`<div class="sub">Noch keine 24 Stunden beobachtet.</div>`
        : nothing
    }`;
}

function renderDevice({ device: d }: HeatSource, entityOf: EntityOf): TemplateResult {
  const sensor = (key: string): string | undefined => entityOf("sensor", key);
  return html`<h3>Einstellungen der Therme</h3>
    <div class="sub">Nur gelesen – Heizplan ändert keine Einstellungen der Therme.</div>
    ${list([
      ["Teillast d.00", num(d.partload_kw, "kW"), "partload", sensor("boiler_partload")],
      ["Sperrzeit d.02", num(d.block_time, "min"), "block_time", sensor("boiler_block_time")],
      ["Max. Vorlauf d.71", num(d.flowset_max, "°C"), "flowset_max", sensor("boiler_flow_max")],
      ["Pumpe", d.pump_mode ?? "–", "pump_mode"],
      ["Pumpennachlauf", num(d.postrun, "min"), "postrun"],
      ["Brennerstunden", num(d.burner_hours, "h"), undefined, sensor("boiler_burner_hours")],
      ["Brennerstarts gesamt", num(d.starts_total), undefined, sensor("boiler_starts_total")],
    ])}`;
}

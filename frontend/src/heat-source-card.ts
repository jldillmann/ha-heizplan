/**
 * <heizplan-heat-source-card> – the boiler ("Therme"): mode, proposed flow next to
 * what the room controller asks, current values, history, statistics and settings.
 * Reads the shared state of the integration; writes the mode (select; *active* asks
 * first) and the parameters.
 */

import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import { errorText, HeizplanApi, isCompatible } from "./api";
import { confirmAction, icon, moreInfo } from "./components";
import { heizplanEntities, roomName } from "./entities";
import { fmt } from "./format";
import { draftParams, FORMULA_KEYS, flowSteps } from "./heat-flow";
import { flowStyles, renderNow, renderPreview, renderSteps } from "./heat-flow-view";
import type { HomeAssistant } from "./hass";
import { HistoryLoader } from "./history-loader";
import {
  ACTIVE_CONFIRM,
  CONTROL_HELP,
  controlText,
  CURVE_ENTITIES,
  foreignText,
  heatChartData,
  INFO,
  missedText,
  MODE_LABELS,
  PARAM_LABELS,
  paramChanges,
  paramDraft,
  proposalText,
  pumpModeLabel,
  RANGES,
  recommendationText,
  withUnit,
  type InfoKey,
  type CurveEntities,
  type ParamDraft,
  type Range,
} from "./heat-source-data";
import { renderMismatch } from "./notices";
import { HeizplanStoreController } from "./store-controller";
import { cardStyles } from "./styles";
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
  .control {
    margin: 0 0 8px;
    font-size: var(--hp-fs-l);
    font-weight: 600;
  }
  .control .value {
    padding: 6px 0;
    margin: 0;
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
    .pgrid .preview {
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

export class HeizplanHeatSourceCard extends LitElement {
  static override styles = [cardStyles, styles, flowStyles];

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

  private readonly entityOf: EntityOf = (domain, translationKey) =>
    this.hass && heizplanEntities(this.hass.entities).get(`${domain}.${translationKey}`);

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
    const { params, changed } = draftParams(form.initial, source.params, form.draft);
    const field = (key: keyof HeatSourceParams): TemplateResult =>
      this.renderParam(key, changed.includes(key) ? source.params[key] : null);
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
      <div class="pgrid">
        <div>
          ${HEAT_SOURCE_PARAMS_KEYS.filter((key) => !CONTROL_HELP[key]).map(field)}
          <h4>Steuerung (nur im Modus Aktiv)</h4>
          ${HEAT_SOURCE_PARAMS_KEYS.filter((key) => CONTROL_HELP[key]).map(field)}
        </div>
        ${renderPreview(source, params)}
      </div>
      ${FORMULA_KEYS.some((key) => changed.includes(key)) ? renderNow(source, params) : nothing}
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

  private renderParam(key: keyof HeatSourceParams, was: number | null): TemplateResult {
    const { minimum, maximum, step, unit } = HEAT_SOURCE_PARAMS_META[key];
    const help = CONTROL_HELP[key];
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
    return html`${this.renderControlStatus(source)}${this.renderProposal(source)}
    ${this.renderFlowSteps(source)}${renderValues(source, this.entityOf)}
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
    const entity = this.entityOf("select", "heat_source_mode");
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
        ${HEAT_SOURCE_ENUMS.mode
          .filter((mode) => mode !== "active" || this.isAdmin || source.mode === "active")
          .map(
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
    if (mode === "active" && !(await confirmAction(this, ACTIVE_CONFIRM, "Aktiv schalten"))) return;
    try {
      await this.api.setHeatSourceMode(entity, mode);
    } catch (err) {
      // the integration's texts are German in every language, so is the message
      this.error = `Fehlgeschlagen: ${errorText(err)}`;
    }
  }

  private renderControlStatus({ mode, control }: HeatSource): TemplateResult | typeof nothing {
    if (mode !== "active" || !control) return nothing;
    const text = `Steuerung: ${controlText(control)}`;
    return html`<div class="control">
      ${valueButton(text, this.entityOf("sensor", "heat_source_control"))}
    </div>`;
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

  private renderFlowSteps(source: HeatSource): TemplateResult | typeof nothing {
    const { proposal, control } = source;
    if (!proposal) return nothing;
    const room = proposal.rooms[0];
    const steps = flowSteps(source, room && this.hass ? roomName(this.hass, room) : undefined);
    // without demand a run may still go on (minimum burn time)
    const heating = source.mode === "active" && control?.status === "heating";
    return html`<h3>So entsteht der Vorlauf</h3>
      ${
        steps
          ? renderSteps(steps, info)
          : html`<div class="sub">Kein Bedarf${heating ? "" : " – Therme gesperrt"}</div>`
      }`;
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
      : // never the rows of another range on this axis
        history?.windowMs !== this.range * HOUR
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
    return html`${head}<heizplan-heat-chart
        .data=${data}
        .curve=${curve}
        .range=${this.range}
        .width=${Math.max(260, this.width - 34)}
      ></heizplan-heat-chart>`;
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
    aria-haspopup="dialog"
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
  const missed = missedText(stats.missed);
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
    ${missed ? html`<div class="sub">${missed}</div>` : nothing}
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
      ["Pumpe", d.pump_mode === undefined ? "–" : pumpModeLabel(d.pump_mode), "pump_mode"],
      ["Pumpennachlauf", num(d.postrun, "min"), "postrun"],
      ["Brennerstunden", num(d.burner_hours, "h"), undefined, sensor("boiler_burner_hours")],
      ["Brennerstarts gesamt", num(d.starts_total), undefined, sensor("boiler_starts_total")],
    ])}`;
}

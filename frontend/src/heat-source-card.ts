/**
 * <heizplan-heat-source-card> – the boiler ("Therme"): mode, proposed flow next to
 * what the room controller asks, current values, history, statistics and settings.
 * Reads the shared state of the integration; writes the mode (select; *active* asks
 * first) and the parameters.
 */

import { DAYS_VIEW } from "./heat-source-days";
import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { errorText, HeizplanApi, isCompatible } from "./api";
import { confirmAction, icon, info as infoButton, valueButton } from "./components";
import { heizplanEntities, roomName } from "./entities";
import type { FlowForm } from "./flow-form";
import { flowSteps, noDemandText } from "./heat-flow";
import { flowStyles, renderSteps } from "./heat-flow-view";
import type { HomeAssistant } from "./hass";
import { renderStatus, statusStyles } from "./heat-source-status";
import { HistoryLoader } from "./history-loader";
import {
  ACTIVE_CONFIRM,
  boilerAlerts,
  CURVE_ENTITIES,
  heatChartData,
  INFO,
  missedText,
  MODE_LABELS,
  paramChanges,
  paramDraft,
  pumpModeLabel,
  RANGES,
  readHidden,
  recommendationText,
  slopeAdviceText,
  withUnit,
  type InfoKey,
  type CurveEntities,
  type Range,
} from "./heat-source-data";
import { renderBanner, renderMismatch, renderOffline } from "./notices";
import {
  collapseStyles,
  readSections,
  renderSection,
  writeSections,
  type SectionId,
} from "./sections";
import { HeizplanStoreController } from "./store-controller";
import { cardStyles, sectionStyles } from "./styles";
import { isoDate, nowHA } from "./time";
import {
  HEAT_SOURCE_ENUMS,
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
  /* the badge and the mode do not always fit side by side on a small phone */
  .topctl {
    flex-wrap: wrap;
    justify-content: flex-end;
    row-gap: 4px;
  }
  .vhead {
    display: flex;
    justify-content: flex-end;
  }
  .vhead .seg-ctl {
    margin: 0 0 4px;
  }
  .vhead .seg-ctl button {
    white-space: nowrap;
    /* six ranges fit a phone, whatever its font */
    padding: 5px 4px;
    min-width: var(--hp-touch);
  }
  ul {
    margin: 0;
    padding-left: 20px;
  }
  .advice .btn {
    display: block;
    margin: 4px 0;
  }
`;

export class HeizplanHeatSourceCard extends LitElement {
  static override styles = [
    cardStyles,
    sectionStyles,
    styles,
    statusStyles,
    collapseStyles,
    flowStyles,
  ];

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
      open: { state: true },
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
  /** lines hidden in the curve; the chart changes and stores them */
  private readonly hiddenLines = readHidden();
  private readonly history = new HistoryLoader(this);
  /** the sections that are open, remembered per browser */
  open = readSections();
  private signature: unknown[] = [];
  /** the open form of the flow parameters: the values it was opened with and the inputs */
  form: FlowForm | null = null;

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
    // a closed curve asks for nothing
    if (!hass || !source || source.mode === "off" || !this.open.chart) return;
    const curve = this.curveEntities();
    const ids = Object.values(curve);
    if (ids.length)
      this.history.ensure(
        hass,
        ids,
        this.range * HOUR,
        curve.flame ? hass.states[curve.flame]?.state : undefined,
        // the last minutes are a large part of an hour, or of a zoomed section
        60000,
      );
  }

  private readonly entityOf: EntityOf = (domain, translationKey) =>
    this.hass && heizplanEntities(this.hass.entities).get(`${domain}.${translationKey}`);

  private readonly toggle = (id: SectionId): void => {
    this.open = { ...this.open, [id]: !this.open[id] };
    writeSections(this.open);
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
    return html`<ha-card>
      <div class="top">
        <div class="h1">${this.heading}</div>
        ${source ? this.renderControls(source) : nothing}
      </div>
      ${this.error ? html`<div class="alert" role="alert">${this.error}</div>` : nothing}
      ${renderOffline(this.connectionError)}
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
    return html`<heizplan-flow-form
      .source=${source}
      .form=${form}
      .onSave=${() => void this.saveParams(source.params)}
      .onCancel=${() => {
        this.form = null;
      }}
    ></heizplan-flow-form>`;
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
    const hass = this.hass;
    const room = (entity: string): string => (hass ? roomName(hass, entity) : entity);
    // the status block says the hold of the control itself
    const alerts = boilerAlerts(source).filter((a) => !a.inStatus);
    const section = (
      id: SectionId,
      title: string,
      body: () => TemplateResult | typeof nothing,
      extra?: TemplateResult,
    ): TemplateResult =>
      renderSection({
        id,
        title,
        body,
        open: this.open[id],
        toggle: this.toggle,
        ...(extra ? { extra } : {}),
      });
    const { gas, days } = source;
    return html`${alerts.map((a) => renderBanner(a.level, a.text))}
    ${renderStatus(source, room, this.entityOf)}${this.renderRecommendations(source)}
    ${
      source.proposal
        ? section("flow", "So entsteht der Vorlauf", () => this.renderFlowSteps(source))
        : nothing
    }
    ${section("values", "Aktuelle Werte", () => renderValues(source, this.entityOf))}
    ${section("chart", "Verlauf", () => this.renderChart())}
    ${
      gas && (gas.available || gas.readings.length)
        ? section(
            "gas",
            "Gasverbrauch",
            () =>
              html`<heizplan-gas
                .gas=${gas}
                .api=${this.api}
                .admin=${this.isAdmin}
                .burning=${source.values.flame === true}
              ></heizplan-gas>`,
            info("gas"),
          )
        : nothing
    }
    ${
      days
        ? section(
            "days",
            "Tage",
            () =>
              html`<heizplan-days
                .data=${days}
                .energy=${gas?.energy ?? null}
                .calibrated=${typeof gas?.meter === "number"}
                .today=${isoDate(nowHA())}
                .view=${this.daysView}
              ></heizplan-days>`,
          )
        : nothing
    }
    ${section("stats", "Statistik", () => renderStats(source, this.entityOf))}
    ${section("device", "Einstellungen der Therme", () =>
      renderDevice(source, this.entityOf, this.renderBoilerParams(source)),
    )}`;
  }

  private renderRecommendations(source: HeatSource): TemplateResult | typeof nothing {
    const advice = slopeAdviceText(source.days?.slope_advice, source.params.curve_slope);
    if (!source.recommendations.length && !advice) return nothing;
    return html`<h3>Empfehlungen</h3>
      <ul>
        ${
          advice
            ? html`<li class="advice">
                <strong>${advice.title}</strong><br />${advice.reason}
                ${
                  this.isAdmin
                    ? html`<button
                        type="button"
                        class="btn"
                        @click=${() => void this.showAdvice(source)}
                      >
                        Ansehen
                      </button>`
                    : nothing
                }
              </li>`
            : nothing
        }
        ${source.recommendations.map((r) => html`<li>${recommendationText(r, source)}</li>`)}
      </ul>`;
  }

  /** what is shown of the days, kept while the section is closed */
  private readonly daysView = { ...DAYS_VIEW };

  /** Open the parameters with the advised slope as an unsaved draft. */
  private async showAdvice({ params, days }: HeatSource): Promise<void> {
    const slope = days?.slope_advice?.slope;
    if (slope === undefined || this.form?.saving) return;
    const form = this.form ?? {
      initial: params,
      draft: paramDraft(params),
      error: null,
      saving: false,
    };
    this.form = { ...form, draft: { ...form.draft, curve_slope: String(slope) } };
    await this.updateComplete;
    const element = this.renderRoot.querySelector<LitElement>("heizplan-flow-form");
    await element?.updateComplete;
    const input = element?.renderRoot.querySelector<HTMLElement>('input[name="curve_slope"]');
    input?.focus({ preventScroll: true });
    input?.scrollIntoView({ block: "center" });
  }

  private renderBoilerParams({ boiler_params }: HeatSource): TemplateResult | typeof nothing {
    if (!this.isAdmin || !boiler_params) return nothing;
    return html`<heizplan-boiler-params
      .params=${boiler_params}
      .api=${this.api}
    ></heizplan-boiler-params>`;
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

  private renderFlowSteps(source: HeatSource): TemplateResult | typeof nothing {
    const { proposal } = source;
    if (!proposal) return nothing;
    const room = proposal.rooms[0];
    const steps = flowSteps(source, room && this.hass ? roomName(this.hass, room) : undefined);
    return steps
      ? html`${renderSteps(steps, info)}`
      : html`<div class="sub">${noDemandText(source)}</div>`;
  }

  private renderChart(): TemplateResult {
    const curve = this.curveEntities();
    const head = html`<div class="vhead">
      <div class="seg-ctl" role="group" aria-label="Zeitraum des Verlaufs">
        ${RANGES.map((range) => {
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
    const hint = !Object.keys(curve).some((key) => key !== "mode")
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
        .off=${this.hiddenLines}
        .range=${this.range}
        .width=${Math.max(260, this.width - 34)}
      ></heizplan-heat-chart>`;
  }
}

const info = (key: InfoKey): TemplateResult => infoButton(key, INFO[key]);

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
  return html`${list([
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
  return html`${list([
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

function renderDevice(
  { device: d, boiler_params }: HeatSource,
  entityOf: EntityOf,
  change: TemplateResult | typeof nothing,
): TemplateResult {
  const sensor = (key: string): string | undefined => entityOf("sensor", key);
  return html`<div class="sub">
      ${
        boiler_params
          ? "Heizplan ändert diese Einstellungen nie von selbst."
          : "Nur gelesen – Heizplan ändert keine Einstellungen der Therme."
      }
    </div>
    ${list([
      ["Teillast d.00", num(d.partload_kw, "kW"), "partload", sensor("boiler_partload")],
      ["Sperrzeit d.02", num(d.block_time, "min"), "block_time", sensor("boiler_block_time")],
      ["Max. Vorlauf d.71", num(d.flowset_max, "°C"), "flowset_max", sensor("boiler_flow_max")],
      ["Pumpe", d.pump_mode === undefined ? "–" : pumpModeLabel(d.pump_mode), "pump_mode"],
      ["Pumpennachlauf", num(d.postrun, "min"), "postrun"],
      ["Brennerstunden", num(d.burner_hours, "h"), undefined, sensor("boiler_burner_hours")],
      ["Brennerstarts gesamt", num(d.starts_total), undefined, sensor("boiler_starts_total")],
    ])}
    ${change}`;
}

/**
 * <heizplan-overview-card> – what happens right now: the burner of the last
 * 12 hours, the boiler and the rooms, connected by their pipes. Only reads.
 */

import { css, html, LitElement, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { isCompatible } from "./api";
import { heizplanEntity, plannedRooms, roomName, roomPresetTemperatures } from "./entities";
import { fmt, slotLabel } from "./format";
import type { HomeAssistant } from "./hass";
import { MODE_LABELS, withUnit } from "./heat-source-data";
import {
  BURNER_WINDOW_MS,
  burnerSegments,
  burnerStatsText,
  hourTicks,
  pipeGeometry,
  roomLine,
  waterFlows,
  withLiveState,
  type Pipe,
  type Pipes,
  type Rect,
} from "./overview-data";
import type { HistoryRow } from "./stats-calc";
import { targetSlot } from "./status";
import { storeFor } from "./store";
import { cardStyles } from "./styles";
import { everyMinute, hhmmOf, isoDate, DAYS, setTimeZone, toHA, weekday } from "./time";
import type { CardConfig, CardState, HeatSource } from "./types";

const HISTORY_REFRESH_MS = 5 * 60000;

const styles = css`
  :host {
    --hp-supply: #ff7a59;
    --hp-return: #5aa9ff;
    --hp-ok: #43a047;
    --hp-warn: #c98a00;
    --hp-off: color-mix(in srgb, var(--hp-text-2) 35%, var(--hp-surface));
  }
  ha-card {
    padding: 16px;
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .alert {
    margin: 0;
  }
  .ovchips {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    font-size: var(--hp-fs-m);
  }
  .ovchip {
    padding: 6px 12px;
    border-radius: var(--hp-r-pill);
    background: var(--hp-surface-2);
    border: 1px solid var(--hp-divider);
  }
  .ovchip.ok {
    color: color-mix(in srgb, var(--hp-ok) 75%, var(--hp-text));
  }
  .ovchip.warn {
    color: color-mix(in srgb, var(--hp-warn) 70%, var(--hp-text));
  }
  .burner,
  .plant {
    border: 1px solid var(--hp-divider);
    border-radius: 18px;
    background: color-mix(in srgb, var(--hp-surface-2) 55%, var(--hp-surface));
  }
  .burner {
    padding: 12px 18px;
  }
  .bhead {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    font-size: var(--hp-fs-m);
    font-weight: 600;
  }
  .bhead span + span,
  .dim-text {
    color: var(--hp-text-2);
    font-weight: 400;
  }
  .timeline {
    position: relative;
    height: 16px;
    margin-top: 10px;
    border-radius: var(--hp-r-xs);
    overflow: hidden;
    background: color-mix(in srgb, var(--hp-text-2) 14%, transparent);
  }
  .timeline i {
    position: absolute;
    top: 0;
    bottom: 0;
  }
  .timeline i.on {
    background: var(--hp-supply);
  }
  .timeline i.gap {
    background: color-mix(in srgb, var(--hp-text-2) 45%, transparent);
  }
  .axis {
    position: relative;
    height: 16px;
    margin-top: 4px;
    font-size: 11px;
    color: var(--hp-text-2);
  }
  .axis span {
    position: absolute;
    transform: translateX(-50%);
  }
  .plant {
    position: relative;
    display: grid;
    gap: 12px;
    padding: 24px;
    grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
  }
  .plant.piped {
    grid-template-columns: minmax(180px, 270px) minmax(90px, 310px) minmax(220px, 1fr);
    align-items: center;
    row-gap: 0;
    padding: 24px 16px 24px 36px;
  }
  .rooms {
    display: contents;
  }
  .piped .rooms {
    display: flex;
    flex-direction: column;
    gap: 12px;
    grid-column: 3;
  }
  .pipes {
    position: absolute;
    left: 0;
    top: 0;
    overflow: visible;
    fill: none;
    stroke-width: 4;
    stroke-linecap: round;
    stroke-dasharray: 10 4;
    pointer-events: none;
  }
  .pipes path {
    stroke: var(--hp-off);
  }
  .pipes path.supply {
    stroke: var(--hp-supply);
  }
  .pipes path.return {
    stroke: var(--hp-return);
  }
  .pipes .flows {
    animation: flow 1s linear infinite;
  }
  .pipes .return.flows {
    animation-duration: 1.4s;
  }
  .pipes circle {
    fill: var(--hp-surface);
    stroke: var(--hp-supply);
    stroke-width: 3;
    stroke-dasharray: none;
  }
  .pipes .rotor {
    fill: var(--hp-supply);
    stroke: none;
  }
  .pipes .rotor.spin {
    animation: spin 2s linear infinite;
  }
  .ptemp {
    position: absolute;
    font-size: var(--hp-fs-m);
    font-weight: 700;
    white-space: nowrap;
  }
  .supply-text {
    color: color-mix(in srgb, var(--hp-supply) 75%, var(--hp-text));
  }
  .return-text {
    color: color-mix(in srgb, var(--hp-return) 70%, var(--hp-text));
  }
  .boiler,
  .tile {
    box-sizing: border-box;
    position: relative;
    border: 1.5px solid var(--hp-divider);
    background: var(--hp-surface);
  }
  .boiler {
    grid-column: 1;
    border-radius: 22px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .boiler.burning,
  .tile.heat {
    border-color: color-mix(in srgb, var(--hp-supply) 45%, var(--hp-surface));
  }
  .boiler.lost {
    opacity: 0.6;
  }
  .bname {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: var(--hp-fs-l);
    font-weight: 700;
  }
  .bname small {
    display: block;
    font-size: var(--hp-fs-s);
    font-weight: 400;
    color: var(--hp-text-2);
  }
  .fire {
    flex: none;
    fill: var(--hp-off);
    transform-origin: 50% 100%;
  }
  .burning .fire {
    fill: var(--hp-supply);
    animation: flicker 0.9s ease-in-out infinite;
  }
  .burning .fire .core {
    fill: #ffd166;
  }
  .fire .core {
    fill: var(--hp-surface);
  }
  .temps2 {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 20px;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .temps2 b {
    display: block;
    font-size: 30px;
    white-space: nowrap;
  }
  .bfacts {
    font-size: var(--hp-fs-m);
  }
  .tile {
    display: flex;
    align-items: center;
    gap: 16px;
    width: 100%;
    height: 84px;
    padding: 12px 18px;
    border-radius: 16px;
    text-align: left;
  }
  .tile.open {
    border-color: color-mix(in srgb, var(--hp-return) 45%, var(--hp-surface));
  }
  .tile.offline {
    border-color: color-mix(in srgb, var(--hp-danger) 55%, var(--hp-surface));
  }
  .tile:focus-visible {
    outline: 2px solid var(--hp-primary);
    outline-offset: 2px;
  }
  .radiator {
    flex: none;
    fill: none;
    stroke: var(--hp-off);
    stroke-width: 2.2;
  }
  .heat .radiator {
    stroke: var(--hp-supply);
  }
  .open .radiator {
    stroke: var(--hp-return);
  }
  .tmain {
    flex: 1;
    min-width: 0;
  }
  .tname,
  .tline {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .tname {
    font-size: var(--hp-fs-l);
    font-weight: 600;
  }
  .tline {
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .heat .tline {
    color: color-mix(in srgb, var(--hp-supply) 70%, var(--hp-text));
  }
  .ok .tline {
    color: color-mix(in srgb, var(--hp-ok) 75%, var(--hp-text));
  }
  .open .tline {
    color: color-mix(in srgb, var(--hp-return) 65%, var(--hp-text));
  }
  .offline .tline {
    color: var(--hp-danger);
  }
  .tvals {
    text-align: right;
    white-space: nowrap;
  }
  .tvals b {
    display: block;
    font-size: 24px;
  }
  .tvals span {
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .key {
    grid-column: 1 / -1;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 18px;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .key b.supply-text,
  .key b.return-text {
    margin-right: 4px;
  }
  @container (max-width: 599px) {
    ha-card {
      padding: 12px;
    }
    .ovchips {
      justify-content: flex-start;
      gap: 6px;
      font-size: var(--hp-fs-s);
    }
    .plant.piped {
      grid-template-columns: minmax(0, 1fr);
      padding: 12px;
      row-gap: 26px;
    }
    .piped .rooms {
      grid-column: 1;
      padding-left: 46px;
      gap: 10px;
    }
    .piped .boiler {
      padding: 16px;
    }
    .pipes {
      stroke-width: 3;
      stroke-dasharray: 8 4;
    }
    .tile {
      gap: 10px;
      padding: 10px 12px;
    }
    .radiator {
      display: none;
    }
  }
  @keyframes flow {
    to {
      stroke-dashoffset: -28;
    }
  }
  @keyframes flicker {
    50% {
      transform: scaleY(0.86);
    }
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pipes .flows,
    .pipes .rotor.spin,
    .burning .fire {
      animation: none;
    }
  }
`;

const flame = html`<svg class="fire" width="28" height="35" viewBox="0 0 24 30" aria-hidden="true">
  <path d="M12 1c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 2-7 4-9 0 3 1 5 3 6-1-5 0-10 2-14z" />
  <path class="core" d="M12 14c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z" />
</svg>`;

const radiator = html`<svg
  class="radiator"
  width="30"
  height="26"
  viewBox="0 0 30 26"
  aria-hidden="true"
>
  <rect x="2" y="4" width="26" height="18" rx="3" />
  <path d="M9 4v18M15 4v18M21 4v18" />
</svg>`;

const windowFrame = html`<svg
  class="radiator"
  width="30"
  height="26"
  viewBox="0 0 30 26"
  aria-hidden="true"
>
  <rect x="3" y="2" width="24" height="22" rx="2" />
  <path d="M15 2v22M3 13h24" />
</svg>`;

export class HeizplanOverviewCard extends LitElement {
  static override styles = [cardStyles, styles];

  static override get properties() {
    return {
      hass: { attribute: false },
      data: { state: true },
      connectionError: { state: true },
      history: { state: true },
      pipes: { state: true },
    };
  }

  hass?: HomeAssistant;
  data?: CardState;
  connectionError: string | null = null;
  /** history of the burner sensor (null rows: could not be read) */
  history?: { rows: HistoryRow[] | null };
  pipes: Pipes | null = null;

  private unsubscribe: (() => void) | null = null;
  private stopClock: (() => void) | undefined;
  private resizeObserver: ResizeObserver | undefined;
  private signature: unknown[] = [];
  private cache?: { keys: unknown[]; burner: string | undefined; rooms: string[] };
  /** burner state and time of the last history request */
  private fetched: { state: string | undefined; at: number } | null = null;

  setConfig(config: CardConfig): void {
    if (typeof config !== "object") throw new Error("Ungültige Konfiguration");
  }

  static getStubConfig(): Partial<CardConfig> {
    return {};
  }

  getCardSize(): number {
    return 12;
  }

  getGridOptions(): Record<string, unknown> {
    return { columns: "full", min_columns: 6, rows: "auto" };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // "seit N min" and the age of the burner history move with the clock
    this.stopClock = everyMinute(() => {
      this.requestUpdate();
    });
    this.resizeObserver = new ResizeObserver(() => {
      this.measure();
    });
    this.resizeObserver.observe(this);
    this.subscribe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopClock?.();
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

  /**
   * The burner sensor and the planned rooms. Searching the registry and sorting is
   * too much for every state change: kept until the registries or the data change.
   */
  private get lookup(): { burner: string | undefined; rooms: string[] } {
    const hass = this.hass;
    const data = this.data;
    if (!hass || !data) return { burner: undefined, rooms: [] };
    const keys = [data, hass.entities, hass.areas, hass.devices];
    if (!this.cache || keys.some((key, i) => key !== this.cache?.keys[i])) {
      this.cache = {
        keys,
        burner: data.heat_source
          ? heizplanEntity(Object.values(hass.entities), "binary_sensor", "burner")
          : undefined,
        rooms: plannedRooms(
          data,
          () => true,
          (e) => roomName(hass, e),
        ),
      };
    }
    return this.cache;
  }

  private get burnerEntity(): string | undefined {
    return this.lookup.burner;
  }

  private get rooms(): string[] {
    // states come and go without a change of the registries
    return this.lookup.rooms.filter((e) => this.hass?.states[e] !== undefined);
  }

  /** The entity states the card shows besides the state of the integration. */
  private currentSignature(): unknown[] {
    const watched = [this.data?.settings.outdoor_sensor, this.burnerEntity, ...this.rooms];
    return watched.map((e) => (e ? this.hass?.states[e] : undefined));
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (changed.size !== 1 || !changed.has("hass")) return true;
    const signature = this.currentSignature();
    return (
      signature.length !== this.signature.length ||
      signature.some((s, i) => s !== this.signature[i])
    );
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass) {
      setTimeZone(this.hass.config.time_zone);
      storeFor(this.hass); // hands the newest hass to the shared store
      this.subscribe();
    }
  }

  protected override updated(): void {
    this.signature = this.currentSignature();
    const entity = this.burnerEntity;
    if (entity) {
      const state = this.hass?.states[entity]?.state;
      const last = this.fetched;
      if (!last || last.state !== state || Date.now() - last.at >= HISTORY_REFRESH_MS)
        void this.loadHistory(entity, state);
    }
    this.measure();
  }

  private async loadHistory(entity: string, state: string | undefined): Promise<void> {
    const request = { state, at: Date.now() };
    this.fetched = request;
    let rows: HistoryRow[] | null = null;
    try {
      const result = await this.hass?.callWS<Record<string, HistoryRow[] | undefined>>({
        type: "history/history_during_period",
        start_time: new Date(request.at - BURNER_WINDOW_MS).toISOString(),
        end_time: new Date(request.at).toISOString(),
        entity_ids: [entity],
        minimal_response: true,
        no_attributes: true,
      });
      rows = result?.[entity] ?? [];
    } catch (err) {
      console.warn("Heizplan: burner history not available", err);
    }
    // an older answer must not replace a newer one
    if (this.fetched === request) this.history = { rows };
  }

  /** Draw the pipes between the places the boiler and the tiles really have. */
  private measure(): void {
    const boiler = this.renderRoot.querySelector<HTMLElement>(".boiler");
    const tiles = [...this.renderRoot.querySelectorAll<HTMLElement>(".tile")];
    const rect = (el: HTMLElement): Rect => ({
      left: el.offsetLeft,
      top: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
    });
    // width 0: not shown (yet)
    const pipes = boiler?.offsetWidth ? pipeGeometry(rect(boiler), tiles.map(rect)) : null;
    if (JSON.stringify(pipes) !== JSON.stringify(this.pipes)) this.pipes = pipes;
  }

  protected override render(): TemplateResult {
    return html`<ha-card>${this.renderContent()}</ha-card>`;
  }

  private renderContent(): TemplateResult {
    const data = this.data;
    const error = this.connectionError
      ? html`<div class="alert" role="alert">${this.connectionError}</div>`
      : nothing;
    if (!data)
      return html`${error}
        <div class="dim-text">Lädt …</div>`;
    if (!isCompatible(data))
      return html`<div class="alert">Karte und Integration passen nicht zusammen.</div>`;
    const source = data.heat_source;
    return html`${error}${this.renderChips(data)}${source ? this.renderBurner() : nothing}
    ${this.renderPlant(data, source)}`;
  }

  private renderChips(data: CardState): TemplateResult {
    const sensor = data.settings.outdoor_sensor;
    const outdoor = sensor ? this.hass?.states[sensor] : undefined;
    // parseFloat: "unavailable", "" and a missing entity are all no number
    const temperature = Number.parseFloat(
      String(sensor.startsWith("weather.") ? outdoor?.attributes.temperature : outdoor?.state),
    );
    const source = data.heat_source;
    const chip = (text: string, tone = ""): TemplateResult =>
      html`<span class="ovchip ${tone}">${text}</span>`;
    return html`<div class="ovchips">
      ${Number.isFinite(temperature) ? chip(`Außen ${fmt(temperature)} °C`) : nothing}
      ${data.active ? chip("Heizplan aktiv", "ok") : chip("Heizplan aus", "warn")}
      ${data.away ? chip("Abwesend", "warn") : nothing}
      ${
        source
          ? chip(
              `Therme · ${MODE_LABELS[source.mode]}`,
              source.mode === "off" || !source.connected ? "warn" : "",
            )
          : nothing
      }
      ${data.next_change ? chip(this.nextText(data.next_change)) : nothing}
    </div>`;
  }

  private nextText(next: NonNullable<CardState["next_change"]>): string {
    const at = toHA(next.at);
    const day = isoDate(at) === isoDate(toHA(Date.now())) ? "" : `${DAYS[weekday(at)]} `;
    const entity = next.entity_id;
    const temps = entity ? roomPresetTemperatures(this.hass, this.data, entity) : {};
    const target = slotLabel(targetSlot(next.target), temps);
    const room = entity && this.hass ? `${roomName(this.hass, entity)} ` : "";
    return `Nächster Wechsel ${day}${hhmmOf(next.at)} · ${room}${target}`;
  }

  private renderBurner(): TemplateResult {
    const history = this.history;
    const to = Date.now();
    const from = to - BURNER_WINDOW_MS;
    const entity = this.burnerEntity;
    const live = entity ? this.hass?.states[entity] : undefined;
    const segments = history?.rows
      ? burnerSegments(withLiveState(history.rows, live), from, to)
      : null;
    const percent = (t: number): string => `${(((t - from) / (to - from)) * 100).toFixed(2)}%`;
    const summary = segments
      ? burnerStatsText(segments)
      : history
        ? "Verlauf nicht verfügbar"
        : entity
          ? "Lädt …"
          : "Brenner-Sensor nicht gefunden";
    return html`<section class="burner">
      <div class="bhead"><span>Brenner · letzte 12 Stunden</span><span>${summary}</span></div>
      <div class="timeline" role="img" aria-label="Brennerläufe der letzten 12 Stunden: ${summary}">
        ${segments?.map((s) =>
          s.on === false
            ? nothing
            : html`<i
                class=${s.on ? "on" : "gap"}
                style="left:${percent(s.from)};width:${percent(from + s.to - s.from)}"
              ></i>`,
        )}
      </div>
      <div class="axis" aria-hidden="true">
        ${hourTicks(from, to).map((tick) => {
          // labels at the very edges would stick out
          const share = (tick.at - from) / (to - from);
          return share < 0.02 || share > 0.98
            ? nothing
            : html`<span style="left:${percent(tick.at)}">${tick.label}</span>`;
        })}
      </div>
    </section>`;
  }

  private renderPlant(data: CardState, source: HeatSource | null): TemplateResult {
    const rooms = this.rooms;
    const heating = rooms.map((e) => data.heat[e]?.heating === true);
    return html`<section class="plant ${source ? "piped" : ""}">
      ${source ? this.renderPipes(source, heating) : nothing}
      ${source ? renderBoiler(source) : nothing}
      <div class="rooms">${rooms.map((e) => this.renderRoom(data, e))}</div>
      ${rooms.length ? nothing : html`<div class="dim-text">Noch kein Raum mit Heizplan.</div>`}
      ${
        source
          ? html`<div class="key">
              <span><b class="supply-text">╍</b>Vorlauf</span>
              <span><b class="return-text">╍</b>Rücklauf</span>
              <span>bewegt sich nur, wenn geheizt wird</span>
            </div>`
          : nothing
      }
    </section>`;
  }

  private renderPipes(source: HeatSource, heating: boolean[]): TemplateResult | typeof nothing {
    const pipes = this.pipes;
    if (!pipes) return nothing;
    const any = heating.includes(true);
    const draw = (pipe: Pipe, lit: boolean, flows: boolean, cls: string): unknown => {
      const state = `${flows ? "flows" : ""} ${cls}`;
      return svg`<path class="${lit ? "supply" : ""} ${state}" d=${pipe.supply} />
        <path class="${lit ? "return" : ""} ${state}" d=${pipe.ret} />`;
    };
    // the grey branches first: the warm ones share the bus and lie on top
    const order = heating.map((_, i) => i).sort((a, b) => Number(heating[a]) - Number(heating[b]));
    const { labels, pump } = pipes;
    const values = source.values;
    return html`<svg class="pipes" width="1" height="1" aria-hidden="true">
        ${order.map((i) => {
          const branch = pipes.branches[i];
          const lit = !!heating[i];
          return branch ? draw(branch, lit, waterFlows(lit, source), "branch") : nothing;
        })}
        ${draw(pipes.main, any, waterFlows(any, source), "main")}
        <g transform="translate(${pump.x} ${pump.y})">
          <circle r=${pipes.stacked ? 10 : 15} />
          <path
            class="rotor ${values.pump === true ? "spin" : ""}"
            d=${pipes.stacked ? "M0 -6L5 3H-5Z" : "M0 -10L9 5H-9Z"}
          />
        </g>
      </svg>
      ${
        labels
          ? html`<span class="ptemp supply-text" style="left:${labels.x}px;top:${labels.supplyY}px"
                >${withUnit(values.flow, "°C")}</span
              ><span class="ptemp return-text" style="left:${labels.x}px;top:${labels.returnY}px"
                >${withUnit(values.return, "°C")}</span
              >`
          : nothing
      }`;
  }

  private renderRoom(data: CardState, entityId: string): TemplateResult {
    const hass = this.hass as HomeAssistant;
    const attributes = hass.states[entityId]?.attributes;
    const heat = data.heat[entityId];
    const line = roomLine(data, entityId, Date.now());
    const current =
      line.tone === "offline"
        ? null
        : (heat?.current_temperature ?? attributes?.current_temperature);
    const target = heat?.target_temperature ?? attributes?.temperature;
    return html`<button
      type="button"
      class="tile ${line.tone}"
      data-room=${entityId}
      @click=${() => {
        this.dispatchEvent(
          new CustomEvent("hass-more-info", {
            detail: { entityId },
            bubbles: true,
            composed: true,
          }),
        );
      }}
    >
      ${data.windows_open[entityId] ? windowFrame : radiator}
      <span class="tmain">
        <span class="tname">${roomName(hass, entityId)}</span>
        <span class="tline">${line.text}</span>
      </span>
      <span class="tvals">
        <b>${typeof current === "number" ? `${fmt(current)}°` : "–"}</b>
        <span>${typeof target === "number" ? `Soll ${fmt(target)}°` : "Soll –"}</span>
      </span>
    </button>`;
  }
}

function renderBoiler({ mode, connected, values: v }: HeatSource): TemplateResult {
  const off = mode === "off";
  const lost = !off && !connected;
  const burning = !off && !lost && v.flame === true;
  const spread = v.flow !== null && v.return !== null ? v.flow - v.return : null;
  const status = off
    ? "wird nicht gelesen"
    : lost
      ? "Keine Verbindung"
      : v.flame === null
        ? "Brenner unbekannt"
        : `Brenner ${v.flame ? "an" : "aus"}`;
  return html`<div class="boiler ${burning ? "burning" : ""} ${off || lost ? "lost" : ""}">
    <div class="bname">
      ${flame}
      <div>Therme<small>${status}</small></div>
    </div>
    ${
      off || lost
        ? nothing
        : html`<div class="temps2">
              <div>
                Vorlauf<b class="supply-text">${v.flow === null ? "–" : `${fmt(v.flow)}°`}</b>
              </div>
              <div>
                Rücklauf<b class="return-text">${v.return === null ? "–" : `${fmt(v.return)}°`}</b>
              </div>
            </div>
            <div class="bfacts">
              ${burning && v.modulation !== null ? `Modulation ${Math.round(v.modulation)} % · ` : ""}Spreizung
              ${withUnit(spread, "K")}
            </div>`
    }
  </div>`;
}

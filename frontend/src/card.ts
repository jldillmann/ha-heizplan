/**
 * <heizplan-card> – weekly plan editor for Better Thermostat.
 *
 * Reads the state of the integration through the websocket subscription
 * (`heizplan/subscribe`) and writes through the `heizplan.*` actions. Room
 * temperatures, presets and window state come from `hass.states`.
 */

import { LitElement, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { HeizplanApi, errorText, isCompatible } from "./api";
import type { ImportPreview } from "./backup";
import { schemeOf, type Scheme } from "./colors";
import { persons, roomName, roomPresetTemperatures, thermostats } from "./entities";
import type { HomeAssistant, LovelaceCardEditor } from "./hass";
import { baseSlots, clone, defaultPlan, normPlan, sortByOrder, type HolidayRule } from "./plan";
import { renderAbsencePanel } from "./absences";
import { icon } from "./components";
import { renderAlerts, renderTop } from "./header";
import { ManualControl } from "./manual";
import { renderRoom } from "./room";
import { holidayRule, timelineContext } from "./room-context";
import { renderSettings } from "./settings";
import { storeFor, type StoreSnapshot } from "./store";
import { ensureStats } from "./stats-view";
import { cardStyles } from "./styles";
import type { TimelineContext } from "./timeline";
import { dateForWeekday, everyMinute, fromIso, isoDate, nowHA, setTimeZone } from "./time";
import { API_VERSION } from "./types";
import { CARD_VERSION, cardMismatch } from "./version";

export { CARD_VERSION };

const CARD_MISMATCH_TEXT = {
  reload: "Neue Version installiert – bitte Seite neu laden.",
  restart: "Neue Version installiert – bitte Home Assistant neu starten.",
};
import type { Absence, CardConfig, CardState, ResolvedConfig, RoomPlan, Slot } from "./types";
import type { HistoryRow, Stats } from "./stats-calc";

export interface EditTarget {
  day: number; // weekday, 0 = Monday
  date: string | null; // ISO date of an exception, null = every week
}

export interface AbsenceDraft extends Absence {
  isNew: boolean;
}

export interface StatsEntry {
  loading: boolean;
  at: number;
  stats?: Stats;
  /** slim history rows (chart) and what they cover */
  history?: HistoryRow[];
  range?: "today" | "7d";
  error?: string;
}

const DEFAULTS = { title: "Heizplan", min_temp: 5, max_temp: 30, step: 0.5 };

export class HeizplanCard extends LitElement {
  static override styles = cardStyles;

  static override get properties() {
    return {
      hass: { attribute: false },
      config: { state: true },
      data: { state: true },
      width: { state: true },
    };
  }

  hass?: HomeAssistant;
  config: ResolvedConfig = { type: "custom:heizplan-card", ...DEFAULTS };
  data?: CardState;
  width = 800;

  /* UI state (mutated in place, followed by requestUpdate) */
  drafts: Record<string, RoomPlan> = {};
  expanded: Record<string, boolean> = {};
  edit: Record<string, EditTarget | null> = {};
  copyTargets: Record<string, Set<number>> = {};
  busy: Record<string, boolean> = {};
  error: string | null = null;
  info: string | null = null;
  connectionError: string | null = null;
  showSettings = false;
  showAbsences = false;
  absenceDraft: AbsenceDraft | null = null;
  absenceError: string | null = null;
  groups: Record<string, boolean> = {};
  importPreview: ImportPreview | null = null;
  importSettings = true;
  importing = false;
  pasteText = "";
  showPaste = false;
  localOrder: string[] | null = null;
  stats: Record<string, StatsEntry> = {};
  /** open state of the folds of a room ("<entity>|history", "<entity>|manual") */
  folds: Record<string, boolean> = {};
  /** range of the Soll/Ist chart per room */
  chartRange: Record<string, "today" | "7d"> = {};
  /** −/+ of the room targets (pending values and their timers, per card) */
  readonly manual = new ManualControl(this);
  /** room order while a row is dragged in the settings */
  orderDrag: { entityId: string; list: string[] } | null = null;
  /** the slot boundary being dragged in the editor */
  dragging: { entityId: string; index: number } | null = null;
  /** the row of the week view whose details are shown (hover, tap or focus) */
  weekPick: { entityId: string; day: number; minute: number | null } | null = null;
  /** the last slot moved by dragging (time now / before) per room */
  dragHint: Record<string, { t: string; before: string }> = {};

  readonly api = new HeizplanApi(() => this.hass as HomeAssistant);
  private unsubscribe: (() => void) | null = null;
  private stopClock: (() => void) | undefined;
  private resizeObserver: ResizeObserver | undefined;
  private signature: unknown[] = [];

  /* ---------- Lovelace API ---------- */

  setConfig(config: CardConfig): void {
    if (typeof config !== "object") throw new Error("Ungültige Konfiguration");
    this.config = { ...DEFAULTS, ...config };
  }

  static getStubConfig(): Partial<CardConfig> {
    return {};
  }

  /** The editor is part of the bundle (index.ts). */
  static getConfigElement(): LovelaceCardEditor {
    return document.createElement("heizplan-card-editor") as LovelaceCardEditor;
  }

  getCardSize(): number {
    return 3 + this.entities.length * 2;
  }

  getGridOptions(): Record<string, unknown> {
    // sections view: full width (the week bars need room), height follows the content
    return { columns: "full", min_columns: 6, rows: "auto" };
  }

  /* ---------- lifecycle ---------- */

  override connectedCallback(): void {
    super.connectedCallback();
    this.stopClock = everyMinute(() => {
      this.requestUpdate();
    });
    this.resizeObserver = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && Math.abs(w - this.width) > 1) this.width = w;
    });
    this.resizeObserver.observe(this);
    document.addEventListener("pointerdown", this.closeWeekPick, true);
    this.subscribe();
  }

  /** A press outside the week rows closes their details (tap on a phone, where nothing "leaves"). */
  private readonly closeWeekPick = (e: PointerEvent): void => {
    if (!this.weekPick) return;
    const inRow = e
      .composedPath()
      .some((el) => el instanceof Element && el.classList.contains("wrow"));
    if (inRow) return;
    this.weekPick = null;
    this.requestUpdate();
  };

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("pointerdown", this.closeWeekPick, true);
    this.manual.flush();
    this.stopClock?.();
    this.resizeObserver?.disconnect();
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  /** Listen to the shared state of the connection (one subscription for all cards). */
  private subscribe(): void {
    if (this.unsubscribe || !this.hass || !this.isConnected) return;
    this.unsubscribe = storeFor(this.hass).subscribe((snapshot: StoreSnapshot) => {
      this.connectionError = snapshot.error;
      if (snapshot.state && snapshot.state !== this.data) {
        this.data = snapshot.state;
        if (this.localOrder && sameList(this.localOrder, snapshot.state.order))
          this.localOrder = null;
      }
      this.requestUpdate();
    });
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (changed.size !== 1 || !changed.has("hass") || !this.hass) return true;
    // only hass changed: update if anything the card shows changed
    const signature = this.currentSignature();
    return !(
      signature.length === this.signature.length &&
      signature.every((s, i) => s === this.signature[i])
    );
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass) {
      setTimeZone(this.hass.config.time_zone);
      storeFor(this.hass); // hands the newest hass to the shared store
      this.subscribe();
      this.manual.sync();
    }
  }

  private currentSignature(): unknown[] {
    return this.watchedEntities().map((e) => this.hass?.states[e]);
  }

  protected override updated(): void {
    // what the last render showed (compared in shouldUpdate)
    this.signature = this.currentSignature();
    // statistics of opened rooms are loaded after rendering, not during it
    for (const entityId of this.entities) {
      // the history is only fetched while its fold is open
      if (this.expanded[entityId] && this.folds[`${entityId}|history`]) ensureStats(this, entityId);
    }
  }

  /** Entities whose state the card shows (a change of another one does not render). */
  watchedEntities(): string[] {
    const switches = Object.values(this.data?.entities ?? {}).filter((e): e is string => !!e);
    const watched = [...this.entities, ...switches];
    const s = this.data?.settings;
    if (this.showSettings && this.hass && s) {
      // persons (home dot), preheat distance/direction, outdoor temperature
      watched.push(
        ...persons(this.hass),
        s.preheat_sensor,
        this.data?.preheat_direction_sensor ?? "",
      );
      watched.push(s.outdoor_sensor);
    }
    return watched.filter(Boolean);
  }

  /* ---------- derived data ---------- */

  get scheme(): Scheme {
    return schemeOf(this.config.farbschema);
  }

  get now(): Date {
    return nowHA();
  }

  get isAdmin(): boolean {
    return this.hass?.user?.is_admin ?? false;
  }

  get holidays(): HolidayRule {
    return holidayRule(this.data);
  }

  get order(): string[] {
    return this.localOrder ?? this.data?.order ?? [];
  }

  get entities(): string[] {
    if (!this.hass) return [];
    const list = thermostats(this.hass, this.config);
    if (Array.isArray(this.config.entities)) return list;
    return sortByOrder(list, this.order, (e) => this.name(e));
  }

  name(entityId: string): string {
    return this.hass ? roomName(this.hass, entityId) : entityId;
  }

  presetTemps(entityId: string): Record<string, number> {
    return roomPresetTemperatures(this.hass, this.data, entityId);
  }

  /** What the timeline bars need (see timeline.ts). */
  get timeline(): TimelineContext {
    return timelineContext(this.hass, this.data, this.scheme, this.width);
  }

  stored(entityId: string): RoomPlan | null {
    const plan = this.data?.rooms[entityId];
    return plan ? normPlan(plan, this.now) : null;
  }

  plan(entityId: string): RoomPlan {
    return this.drafts[entityId] ?? this.stored(entityId) ?? defaultPlan();
  }

  draft(entityId: string): RoomPlan {
    this.drafts[entityId] ??= clone(this.plan(entityId));
    return this.drafts[entityId];
  }

  /** The draft of a room differs from its stored plan (a room without one: any draft). */
  isDirty(entityId: string): boolean {
    const draft = this.drafts[entityId];
    if (!draft) return false;
    const stored = this.stored(entityId);
    return !stored || JSON.stringify(normPlan(draft, this.now)) !== JSON.stringify(stored);
  }

  /** Slots the day editor currently edits (creates the exception if needed). */
  editSlots(entityId: string): Slot[] {
    const target = this.edit[entityId];
    const plan = this.draft(entityId);
    if (!target) return [];
    if (target.date) {
      plan.exceptions[target.date] ??= clone(baseSlots(plan, fromIso(target.date), this.holidays));
      return plan.exceptions[target.date] ?? [];
    }
    return plan.days[target.day] ?? [];
  }

  openEdit(entityId: string, day: number, date: string | null): void {
    this.expanded[entityId] = true;
    this.edit[entityId] = { day, date };
    this.copyTargets[entityId] = new Set();
    delete this.dragHint[entityId];
    if (date) this.editSlots(entityId);
    this.requestUpdate();
  }

  /** ISO date of weekday `day` in the current week. */
  weekdayKey(day: number): string {
    return isoDate(dateForWeekday(day, this.now));
  }

  /* ---------- actions ---------- */

  /** Run a write; report errors in the card. */
  async run(action: () => Promise<unknown>, entityId?: string): Promise<boolean> {
    if (entityId) this.busy[entityId] = true;
    this.error = null;
    this.requestUpdate();
    try {
      await action();
      return true;
    } catch (err) {
      this.error = `Fehlgeschlagen: ${errorText(err)}`;
      return false;
    } finally {
      if (entityId) this.busy[entityId] = false;
      this.requestUpdate();
    }
  }

  /** Save a plan; `finish` leaves edit mode and drops the draft. */
  async save(entityId: string, plan: RoomPlan | null, finish = true): Promise<void> {
    const ok = await this.run(
      () =>
        plan ? this.api.setPlan(entityId, normPlan(plan, this.now)) : this.api.deletePlan(entityId),
      entityId,
    );
    if (ok && finish) {
      delete this.drafts[entityId];
      delete this.dragHint[entityId];
      this.edit[entityId] = null;
      this.requestUpdate();
    }
  }

  async setOrder(list: string[]): Promise<void> {
    this.localOrder = list;
    this.requestUpdate();
    await this.run(() => this.api.setOrder(list));
  }

  /* ---------- rendering ---------- */

  protected override render(): TemplateResult {
    const data = this.data;
    const body = !data
      ? this.connectionError
        ? this.renderFailure(this.connectionError)
        : this.renderLoading()
      : !isCompatible(data)
        ? this.renderFailure(
            `Die Karte passt nicht zur Version der Integration (Schnittstelle ${data.api_version}, erwartet ${API_VERSION}). Lade die Seite neu. In der App: Einstellungen → Companion App → Frontend-Cache zurücksetzen.`,
          )
        : html`${this.renderMismatch(data.version)}${this.renderBody(data)}`;
    return html`<ha-card> ${renderTop(this)} ${body} </ha-card>`;
  }

  /** Notice when the card and the running integration are different versions. */
  private renderMismatch(integrationVersion: string): TemplateResult | typeof nothing {
    const mismatch = cardMismatch(integrationVersion);
    // a reload does not help when Home Assistant itself has to restart: no button then
    return mismatch
      ? this.renderFailure(CARD_MISMATCH_TEXT[mismatch], mismatch === "reload")
      : nothing;
  }

  /** Placeholder rows while the first state is on its way. */
  private renderLoading(): TemplateResult {
    return html`<div
      class="loading"
      role="status"
      aria-busy="true"
      aria-label="Heizplan wird geladen"
    >
      ${[0, 1, 2].map(
        () =>
          html`<div class="room skel" aria-hidden="true">
            <span class="sk ring"></span>
            <span class="sk line"></span>
            <span class="sk temp"></span>
          </div>`,
      )}
    </div>`;
  }

  /** An error that a reload may fix, with the button for it. */
  private renderFailure(text: string, withReload = true): TemplateResult {
    return html`<div class="alert">
      <span>${text}</span>
      ${
        withReload
          ? html`<button
              class="btn"
              @click=${() => {
                location.reload();
              }}
            >
              ${icon("reload")}Seite neu laden
            </button>`
          : nothing
      }
    </div>`;
  }

  private renderEmpty(): TemplateResult {
    return html`<div class="empty">
      <span class="eicon">${icon("fire")}</span>
      <div class="etitle">Noch keine Thermostate</div>
      <p>
        Der Heizplan steuert Thermostate von Better Thermostat. Richte dort mindestens einen Raum
        ein, dann erscheint er hier automatisch.
      </p>
      ${
        this.isAdmin
          ? html`<button
              class="btn primary"
              @click=${() => {
                history.pushState(
                  null,
                  "",
                  "/config/integrations/dashboard/add?domain=better_thermostat",
                );
                window.dispatchEvent(
                  new CustomEvent("location-changed", { detail: { replace: false } }),
                );
              }}
            >
              Better Thermostat einrichten
            </button>`
          : nothing
      }
      <div class="sub">
        Andere Thermostate zeigen: in der Kartenkonfiguration „Alle Klima-Entitäten statt nur Better
        Thermostat“ einschalten.
      </div>
    </div>`;
  }

  private renderBody(data: CardState): TemplateResult {
    const entities = this.entities;
    return html`
      ${this.showAbsences ? renderAbsencePanel(this, data) : nothing}
      ${this.showSettings ? renderSettings(this, data) : nothing} ${renderAlerts(this, data)}
      ${entities.length ? entities.map((e) => renderRoom(this, e, entities)) : this.renderEmpty()}
    `;
  }
}

function sameList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

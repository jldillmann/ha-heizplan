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
import {
  persons,
  roomName,
  roomPresetTemperatures,
  thermostatCandidates,
  thermostats,
} from "./entities";
import type { HomeAssistant, LovelaceCardEditor } from "./hass";
import {
  baseSlots,
  clone,
  defaultPlan,
  mergePlan,
  normPlan,
  sortByOrder,
  type HolidayRule,
  type PlanBase,
} from "./plan";
import { MIN_MAX_ERROR, minAboveMax } from "./settings-bounds";
import { renderAbsencePanel } from "./absences";
import { confirmAction, icon } from "./components";
import { renderAlerts, renderTop } from "./header";
import { ManualControl } from "./manual";
import { PendingSettings } from "./pending-settings";
import { renderRoom } from "./room";
import { holidayRule, timelineContext } from "./room-context";
import { renderSettings } from "./settings";
import { renderFailure, renderMismatch } from "./notices";
import { HeizplanStoreController } from "./store-controller";
import { ensureStats } from "./stats-view";
import { cardStyles } from "./styles";
import type { TimelineContext } from "./timeline";
import { dateForWeekday, fromIso, isoDate, nowHA } from "./time";
import { CARD_VERSION } from "./version";

export { CARD_VERSION };

import type {
  Absence,
  CardConfig,
  CardState,
  ResolvedConfig,
  RoomPlan,
  Settings,
  Slot,
} from "./types";
import type { HistoryRow, Stats } from "./stats-calc";

interface EditTarget {
  day: number; // weekday, 0 = Monday
  date: string | null; // ISO date of an exception, null = every week
}

interface AbsenceDraft extends Absence {
  isNew: boolean;
}

interface StatsEntry {
  loading: boolean;
  at: number;
  stats?: Stats;
  /** slim history rows (chart) and what they cover */
  history?: HistoryRow[];
  range?: "today" | "7d";
  error?: string;
}

const CHANGED_TEXT =
  "Der Plan wurde inzwischen geändert, zum Beispiel auf einem anderen Gerät. Soll deine Änderung gelten?";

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
  /** text of the temperature field being typed in, so that a render does not wipe it */
  typing: { key: string; text: string } | null = null;
  /** what each draft started from */
  bases: Record<string, PlanBase> = {};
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
  /** settings pressed but not reported back yet */
  readonly pending = new PendingSettings(this);
  /** room order while a row is dragged in the settings */
  orderDrag: { entityId: string; list: string[] } | null = null;
  /** the slot boundary being dragged in the editor */
  dragging: { entityId: string; index: number } | null = null;
  /** the row of the week view whose details are shown (hover, tap or focus) */
  weekPick: { entityId: string; day: number; minute: number | null } | null = null;
  /** the last slot moved by dragging (time now / before) per room */
  dragHint: Record<string, { t: string; before: string }> = {};

  readonly api = new HeizplanApi(() => this.hass as HomeAssistant);
  private readonly store = new HeizplanStoreController(this, {
    clock: true,
    onResize: (entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && Math.abs(w - this.width) > 1) this.width = w;
    },
    onSnapshot: (snapshot) => {
      this.connectionError = snapshot.error;
      if (snapshot.state && snapshot.state !== this.data) {
        this.data = snapshot.state;
        if (this.localOrder && sameList(this.localOrder, snapshot.state.order))
          this.localOrder = null;
        this.pending.sync();
      }
      this.requestUpdate();
    },
  });
  /** climate entities the card may show, until the registries or the config change */
  private candidates?: { keys: unknown[]; list: string[] };
  private sorted?: { keys: unknown[]; list: string[] };
  private signature: unknown[] = [];

  /* ---------- Lovelace API ---------- */

  setConfig(config: CardConfig): void {
    if (typeof config !== "object") throw new Error("Ungültige Konfiguration");
    const merged = { ...DEFAULTS, ...config };
    if (minAboveMax(merged.min_temp, merged.max_temp)) throw new Error(MIN_MAX_ERROR);
    this.config = merged;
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
    document.addEventListener("pointerdown", this.closeWeekPick, true);
    document.addEventListener("visibilitychange", this.writeWaiting);
    window.addEventListener("pagehide", this.writeWaiting);
  }

  /** The page is hidden or closed: a debounced press must not wait for its timer. */
  private readonly writeWaiting = (e: Event): void => {
    if (e.type === "visibilitychange" && document.visibilityState !== "hidden") return;
    this.manual.sendWaiting();
    this.pending.flush();
  };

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
    document.removeEventListener("visibilitychange", this.writeWaiting);
    window.removeEventListener("pagehide", this.writeWaiting);
    this.manual.flush();
    this.pending.flush();
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (this.store.hassUpdate(changed)) return true;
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
      this.manual.sync();
    }
  }

  private currentSignature(): unknown[] {
    const hass = this.hass;
    return [
      // renamed areas and entities change names and order, not the watched states
      hass?.entities,
      hass?.areas,
      hass?.devices,
      ...this.watchedEntities().map((e) => hass?.states[e]),
    ];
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

  /** The settings shown: the stored ones with what is still on its way. */
  get settings(): Settings | undefined {
    return this.data && this.pending.apply(this.data.settings);
  }

  get holidays(): HolidayRule {
    return holidayRule(this.data);
  }

  get order(): string[] {
    return this.localOrder ?? this.data?.order ?? [];
  }

  get entities(): string[] {
    const hass = this.hass;
    if (!hass) return [];
    const list = this.thermostatCandidates(hass).filter((e) => hass.states[e]);
    if (Array.isArray(this.config.entities)) return list;
    // sorting by name is kept until the names, the order or the thermostats change
    const keys = [this.candidates, this.order.join(), list.join()];
    if (!this.sorted || keys.some((key, i) => key !== this.sorted?.keys[i]))
      this.sorted = { keys, list: sortByOrder(list, this.order, (e) => this.name(e)) };
    return this.sorted.list;
  }

  /**
   * Searching all states is too much for every state change: the thermostats are read from
   * the registry. Only `all_climate` includes entities without a registry entry.
   */
  private thermostatCandidates(hass: HomeAssistant): string[] {
    const keys = [this.config, hass.entities, hass.areas, hass.devices];
    const changed = !this.candidates || keys.some((key, i) => key !== this.candidates?.keys[i]);
    if (this.config.all_climate && !Array.isArray(this.config.entities)) {
      const list = thermostats(hass, this.config);
      if (changed || list.join() !== this.candidates?.list.join()) this.candidates = { keys, list };
    } else if (changed) {
      this.candidates = { keys, list: thermostatCandidates(hass, this.config) };
    }
    return this.candidates?.list ?? [];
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
    if (!this.drafts[entityId]) {
      const plan = this.plan(entityId);
      this.bases[entityId] = { plan: clone(plan), stored: !!this.stored(entityId) };
      this.drafts[entityId] = clone(plan);
    }
    return this.drafts[entityId];
  }

  /** `plan` as it would be saved now: changes made elsewhere are kept (see mergePlan). */
  private merge(entityId: string, plan: RoomPlan): { plan: RoomPlan; conflict: boolean } {
    const base = this.bases[entityId];
    return base
      ? mergePlan(base, plan, this.stored(entityId), this.now)
      : { plan: normPlan(plan, this.now), conflict: false };
  }

  /** Saving the draft of a room would change its stored plan (a room without one: any draft). */
  isDirty(entityId: string): boolean {
    const draft = this.drafts[entityId];
    if (!draft) return false;
    const stored = this.stored(entityId);
    return !stored || JSON.stringify(this.merge(entityId, draft).plan) !== JSON.stringify(stored);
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

  /**
   * Save a plan (null: delete it); `finish` leaves edit mode and drops the draft. A draft is
   * merged with what changed elsewhere; asks first if both changed the same part. True if saved.
   */
  async save(entityId: string, plan: RoomPlan | null, finish = true): Promise<boolean> {
    let send = plan;
    if (plan && this.drafts[entityId]) {
      if (
        this.merge(entityId, plan).conflict &&
        !(await confirmAction(this, CHANGED_TEXT, "Meine Änderung speichern"))
      )
        return false;
      // the newest state, also after the question
      send = this.merge(entityId, plan).plan;
    }
    const sent = send && normPlan(send, this.now);
    const before = clone(this.drafts[entityId] ?? this.plan(entityId));
    const ok = await this.run(
      () => (sent ? this.api.setPlan(entityId, sent) : this.api.deletePlan(entityId)),
      entityId,
    );
    if (!ok) return false;
    const draft = this.drafts[entityId];
    const edited = !!draft && JSON.stringify(draft) !== JSON.stringify(before);
    if (sent && draft && (edited || !finish)) {
      // what was edited while the save ran stays, the editor too
      const base = { plan: before, stored: true };
      this.drafts[entityId] = mergePlan(base, draft, sent, this.now).plan;
      this.bases[entityId] = { plan: clone(sent), stored: true };
    } else if (finish) {
      delete this.drafts[entityId];
      delete this.dragHint[entityId];
      this.edit[entityId] = null;
    }
    this.requestUpdate();
    return true;
  }

  async setOrder(list: string[]): Promise<void> {
    this.localOrder = list;
    this.requestUpdate();
    const ok = await this.run(() => this.api.setOrder(list));
    // failed: show the stored order again (unless it was changed again meanwhile)
    if (!ok && this.localOrder === list) {
      this.localOrder = null;
      this.requestUpdate();
    }
  }

  /* ---------- rendering ---------- */

  protected override render(): TemplateResult {
    const data = this.data;
    const body = !data
      ? this.connectionError
        ? renderFailure(this.connectionError)
        : this.renderLoading()
      : html`${renderMismatch(data)}${isCompatible(data) ? this.renderBody(data) : nothing}`;
    return html`<ha-card> ${renderTop(this)} ${body} </ha-card>`;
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

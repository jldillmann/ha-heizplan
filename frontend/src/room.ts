/**
 * One room: head (name, status, temperatures, boost, plan switch), the
 * collapsed timeline of today or the opened week with editor, exceptions,
 * manual control, statistics and save/delete.
 */

import { html, nothing, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { activeColor, textOn } from "./colors";
import { renderEditor, renderExceptionList } from "./day-editor";
import { presetModes } from "./entities";
import { fmt, OFFLINE_STATES, presetName, slotLabel } from "./format";
import {
  absenceOnDay,
  absenceTemp,
  holidayName,
  nowAndNext,
  runningAbsence,
  upcomingAbsences,
} from "./plan";
import { renderStats } from "./statistics";
import {
  addDays,
  DAYS,
  DAYS_LONG,
  dShort,
  dateForWeekday,
  hhmmOf,
  isoDate,
  sinceLabel,
  stampLabel,
  toHA,
  weekday,
} from "./time";
import { renderBar, renderRuler } from "./timeline";
import type { Override, RoomPlan } from "./types";

/** Active override of a room (expired ones are ignored until the integration removes them). */
export function activeOverride(override: Override | undefined, nowMs: number): Override | null {
  if (!override) return null;
  if (override.until === null) return override;
  return new Date(override.until).getTime() > nowMs ? override : null;
}

function pill(text: string, bg: string): TemplateResult {
  return html`<span class="curpill" style="background:${bg};color:${textOn(bg)}">${text}</span>`;
}

function renderStatus(card: HeizplanCard, entityId: string, plan: RoomPlan): TemplateResult {
  const data = card.data;
  const hass = card.hass;
  const state = hass?.states[entityId];
  const stored = data?.rooms[entityId];
  const now = card.now;
  if (!data || !state) return html``;
  if (OFFLINE_STATES.includes(state.state)) {
    return html`<span class="badge offline"
      >⚠ nicht erreichbar seit ${sinceLabel(state.last_changed, now)}</span
    >`;
  }
  if (!stored) return html`<span class="badge muted">kein Plan</span>`;
  if (!stored.enabled) return html`<span class="badge muted">pausiert</span>`;
  const override = activeOverride(data.overrides[entityId], Date.now());
  const reset = html`<button
    class="link"
    @click=${() => void card.run(() => card.api.resetOverride(entityId), entityId)}
  >
    ${override?.kind === "boost" ? "Beenden" : "Zurück zum Plan"}
  </button>`;
  if (override?.kind === "boost") {
    return html`<span class="badge boost">🚀 Boost bis ${hhmmOf(override.until ?? "")}</span
      >${reset}`;
  }
  if (override) {
    let until = "bis Zurücksetzen";
    if (override.until !== null) {
      const end = toHA(override.until);
      until = `bis ${isoDate(end) === isoDate(now) ? "" : `${DAYS[weekday(end)]} `}${hhmmOf(override.until)}`;
    }
    return html`<span class="badge hand">✋ Manuell ${until}</span>${reset}`;
  }
  const absence = runningAbsence(data.absences, now);
  if (absence) {
    const t = absenceTemp(absence, entityId);
    return html`<span class="badge away">🧳 bis ${stampLabel(absence.end)}</span>${pill(
        `${fmt(t)}°`,
        activeColor({ t: "00:00", temp: t }, card.scheme),
      )}`;
  }
  if (data.away) return html`<span class="badge away">Abwesend</span>`;
  const { current, next, nextDay } = nowAndNext(plan, now, card.holidays);
  const temps = card.presetTemps(entityId);
  return html`${pill(slotLabel(current, temps), activeColor(current, card.scheme))}<span class="sub"
      >${
        next
          ? `→ ${nextDay ? `${DAYS[weekday(addDays(now, nextDay))]} ` : "ab "}${next.t} ${slotLabel(next, temps)}`
          : ""
      }</span
    >`;
}

function canBoost(card: HeizplanCard, entityId: string): boolean {
  const data = card.data;
  const stored = data?.rooms[entityId];
  const offline = OFFLINE_STATES.includes(card.hass?.states[entityId]?.state ?? "");
  const override = activeOverride(data?.overrides[entityId], Date.now());
  return !!stored?.enabled && data?.mode === "control" && !offline && override?.kind !== "boost";
}

function renderManual(card: HeizplanCard, entityId: string): TemplateResult {
  const state = card.hass?.states[entityId];
  const presets = presetModes(card.hass as NonNullable<HeizplanCard["hass"]>, entityId);
  const temps = card.presetTemps(entityId);
  const current = state?.attributes.preset_mode ?? "none";
  const boostMinutes = card.data?.settings.boost_minutes ?? 30;
  const step = (delta: number): void => {
    const t = Number(state?.attributes.temperature);
    if (Number.isNaN(t)) return;
    const v = Math.max(
      card.config.min_temp,
      Math.min(card.config.max_temp, Math.round((t + delta) * 10) / 10),
    );
    void card.run(() => card.api.setTemperature(entityId, v));
  };
  return html`<div class="nowctl">
    <span class="lbl">Jetzt manuell:</span>
    <div class="stepper">
      <button
        aria-label="kälter"
        @click=${() => {
          step(-card.config.step);
        }}
      >
        −
      </button>
      <span class="tnow"
        ><span class="live-tgt">${fmt(state?.attributes.temperature)}</span> °C</span
      >
      <button
        aria-label="wärmer"
        @click=${() => {
          step(card.config.step);
        }}
      >
        +
      </button>
    </div>
    ${
      presets.length
        ? html`<select
            aria-label="Preset"
            @change=${(e: Event) => {
              const el = e.target as HTMLSelectElement;
              el.blur();
              void card.run(() => card.api.setPreset(entityId, el.value));
            }}
          >
            ${["none", ...presets].map(
              (p) =>
                html`<option value=${p} ?selected=${current === p}>
                  ${p === "none" ? presetName(p) : slotLabel({ t: "", preset: p }, temps)}
                </option>`,
            )}
          </select>`
        : nothing
    }
    ${
      canBoost(card, entityId)
        ? html`<button
            class="chip"
            @click=${() => void card.run(() => card.api.boost(entityId), entityId)}
          >
            🚀 Boost ${boostMinutes.toFixed(0)} min
          </button>`
        : nothing
    }
  </div>`;
}

function renderWeek(
  card: HeizplanCard,
  entityId: string,
  plan: RoomPlan,
  entities: string[],
): TemplateResult {
  const today = card.now;
  const target = card.edit[entityId];
  const stored = card.data?.rooms[entityId];
  const dirty = !!card.drafts[entityId];
  const absences = stored ? upcomingAbsences(card.data?.absences ?? [], today) : [];
  const tomorrow = addDays(today, 1);
  const busy = card.busy[entityId] ?? false;
  return html`<div class="week">
    ${renderStats(card, entityId)} ${renderManual(card, entityId)} ${renderRuler(true)}
    ${DAYS.map((name, day) => {
      const date = dateForWeekday(day, today);
      const key = isoDate(date);
      const isToday = day === weekday(today);
      const exception = plan.exceptions[key] !== undefined;
      const holiday = holidayName(date, card.holidays);
      const selected =
        !!target && target.day === day && (target.date === null || target.date === key);
      const away = absences.some((a) => absenceOnDay(a, date));
      return html`<div
          class="row ${isToday ? "today" : ""} ${selected ? "sel" : ""} ${exception ? "hasex" : ""} ${
            holiday && !exception ? "hol" : ""
          }"
          @click=${() => {
            if (selected) {
              card.edit[entityId] = null;
              card.requestUpdate();
            } else {
              card.openEdit(entityId, day, exception ? key : null);
            }
          }}
        >
          <span
            class="dn"
            title="${DAYS_LONG[day]}, ${dShort(date)}${exception ? " – Ausnahme" : ""}${holiday ? ` – ${holiday}` : ""}"
            >${name}<small>${date.getDate()}.</small>${exception ? "★" : holiday ? "🎉" : ""}${away ? "🧳" : ""}</span
          >${renderBar(card, entityId, plan, date, { live: isToday, grid: true })}
        </div>
        ${selected ? renderEditor(card, entityId, plan) : nothing}`;
    })}
    ${renderRuler(false)} ${renderExceptionList(card, entityId, plan)}
    <div class="actions">
      <button
        class="ghost"
        @click=${() => {
          card.openEdit(entityId, weekday(today), isoDate(today));
        }}
      >
        ${plan.exceptions[isoDate(today)] ? "★ " : ""}Nur heute anpassen
      </button>
      <button
        class="ghost"
        @click=${() => {
          card.openEdit(entityId, weekday(tomorrow), isoDate(tomorrow));
        }}
      >
        ${plan.exceptions[isoDate(tomorrow)] ? "★ " : ""}Nur morgen anpassen
      </button>
      <select
        aria-label="Wochenplan übernehmen"
        @change=${(e: Event) => {
          const el = e.target as HTMLSelectElement;
          if (el.value) card.draft(entityId).days = structuredClone(card.plan(el.value).days);
          el.value = "";
          card.requestUpdate();
        }}
      >
        <option value="">Wochenplan übernehmen von …</option>
        ${entities
          .filter((e) => e !== entityId)
          .map((e) => html`<option value=${e}>${card.name(e)}</option>`)}
      </select>
      <span class="spacer"></span>
      ${
        stored && card.isAdmin
          ? html`<button
              class="ghost danger"
              @click=${() => {
                if (
                  confirm(
                    `Plan für ${card.name(entityId)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`,
                  )
                ) {
                  delete card.drafts[entityId];
                  void card.save(entityId, null);
                }
              }}
            >
              Plan löschen
            </button>`
          : nothing
      }
      ${
        dirty
          ? html`<button
              class="ghost"
              @click=${() => {
                delete card.drafts[entityId];
                card.edit[entityId] = null;
                card.requestUpdate();
              }}
            >
              Verwerfen
            </button>`
          : nothing
      }
      <button
        class="primary savebtn"
        ?disabled=${!(dirty || !stored) || busy}
        @click=${() => void card.save(entityId, card.drafts[entityId] ?? plan)}
      >
        ${busy ? "Speichert …" : stored ? "Speichern" : "Plan anlegen"}
      </button>
    </div>
  </div>`;
}

export function renderRoom(
  card: HeizplanCard,
  entityId: string,
  entities: string[],
): TemplateResult {
  const state = card.hass?.states[entityId];
  if (!state || !card.data) return html``;
  const stored = card.data.rooms[entityId];
  const plan = card.plan(entityId);
  const dirty = !!card.drafts[entityId];
  const open = !!card.expanded[entityId];
  const today = card.now;
  const enabled = stored?.enabled ?? false;
  const heating = state.attributes.hvac_action === "heating";
  const currentPreset = state.attributes.preset_mode ?? "none";
  const exceptionToday = plan.exceptions[isoDate(today)] !== undefined;
  const holidayToday = holidayName(today, card.holidays);
  const boostMinutes = card.data.settings.boost_minutes;
  const toggle = (): void => {
    card.expanded[entityId] = !open;
    card.requestUpdate();
  };
  return html`<div
    class="room ${open ? "open" : ""} ${stored && !enabled ? "paused" : ""}"
    data-room=${entityId}
  >
    <div class="head">
      <div class="title" @click=${toggle}>
        <span class="act ${heating ? "heating" : ""}">🔥</span>
        <div class="tt">
          <div class="name">
            ${card.name(entityId)}${dirty ? html` <span class="badge warn">ungespeichert</span>` : nothing}${
              exceptionToday
                ? html` <span class="badge ex">★ heute geändert</span>`
                : holidayToday && stored
                  ? html` <span class="badge ex">🎉 ${holidayToday}</span>`
                  : nothing
            }${
              state.attributes.window_open
                ? html` <span class="badge win">🪟 Fenster offen</span>`
                : nothing
            }
          </div>
          <div class="status">${renderStatus(card, entityId, plan)}</div>
        </div>
      </div>
      <div class="temps" @click=${toggle}>
        <span class="big">${fmt(state.attributes.current_temperature)}°</span>
        <span class="sub"
          >Soll
          ${fmt(state.attributes.temperature)}°${
            currentPreset !== "none" ? ` · ${presetName(currentPreset)}` : ""
          }</span
        >
      </div>
      ${
        canBoost(card, entityId)
          ? html`<button
              class="icon boostbtn head-only"
              title="Boost für ${boostMinutes.toFixed(0)} min"
              aria-label="Boost"
              @click=${() => void card.run(() => card.api.boost(entityId), entityId)}
            >
              🚀
            </button>`
          : nothing
      }
      <button
        class="switch ${enabled ? "on" : ""}"
        role="switch"
        aria-checked=${enabled ? "true" : "false"}
        aria-label="Plan aktiv"
        ?disabled=${!stored}
        title=${stored ? (enabled ? "Plan pausieren" : "Plan aktivieren") : "Erst Plan anlegen"}
        @click=${() => {
          const base = card.stored(entityId);
          if (!base) return;
          base.enabled = !base.enabled;
          const draft = card.drafts[entityId];
          if (draft) draft.enabled = base.enabled;
          void card.save(entityId, base);
        }}
      >
        <span></span>
      </button>
      <button class="icon chev" aria-label=${open ? "zuklappen" : "aufklappen"} @click=${toggle}>
        ${open ? "▴" : "▾"}
      </button>
    </div>
    ${
      open
        ? renderWeek(card, entityId, plan, entities)
        : html`<div class="mini" @click=${toggle}>
            ${renderBar(card, entityId, plan, today, { live: true, grid: false })}
          </div>`
    }
  </div>`;
}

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
import { fmt, presetName, slotLabel } from "./format";
import { absenceOnDay, holidayName, upcomingAbsences } from "./plan";
import { renderStats } from "./stats-view";
import { describeStatus } from "./status";
import { addDays, DAYS, DAYS_LONG, dShort, dateForWeekday, isoDate, weekday } from "./time";
import { icon, renderSwitch } from "./components";
import { heatDemand, renderRing } from "./ring";
import { renderBar, renderTicks } from "./timeline";
import { UNAVAILABLE_STATES, type RoomPlan } from "./types";

function pill(text: string, bg: string): TemplateResult {
  return html`<span class="curpill" style="background:${bg};color:${textOn(bg)}">${text}</span>`;
}

/** The status of a room as decided by the integration (see status.ts). */
function renderStatus(card: HeizplanCard, entityId: string): TemplateResult {
  const data = card.data;
  const thermostat = card.hass?.states[entityId];
  if (!data || !thermostat) return html``;
  const view = describeStatus(data.decisions[entityId], {
    hasPlan: !!data.rooms[entityId],
    offlineSince: data.thermostats_offline[entityId],
    unavailableSince: UNAVAILABLE_STATES.includes(thermostat.state)
      ? thermostat.last_changed
      : undefined,
    now: card.now,
    presetTemps: card.presetTemps(entityId),
  });
  const reset = view.reset
    ? html`<button
        class="link"
        @click=${() => void card.run(() => card.api.resetOverride(entityId), entityId)}
      >
        ${view.reset}
      </button>`
    : nothing;
  return html`${
    view.badge
      ? html`<span class="badge ${view.badge.kind}"
          >${view.badge.icon ? icon(view.badge.icon) : nothing}${view.badge.text}</span
        >`
      : nothing
  }${reset}${
    view.current ? pill(view.current.label, activeColor(view.current.slot, card.scheme)) : nothing
  }${view.next ? html`<span class="sub">${view.next}</span>` : nothing}`;
}

const canBoost = (card: HeizplanCard, entityId: string): boolean =>
  card.data?.decisions[entityId]?.can_boost ?? false;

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
            ${icon("rocket-launch")} Boost ${boostMinutes.toFixed(0)} min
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
    ${renderStats(card, entityId)} ${renderManual(card, entityId)}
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
            >${name}<small>${date.getDate()}.</small>${exception ? icon("pencil") : holiday ? icon("calendar-star") : nothing}${away ? icon("bag-suitcase") : nothing}</span
          >${renderBar(card.timeline, entityId, plan, date, { live: isToday, big: true })}
        </div>
        ${selected ? renderEditor(card, entityId, plan) : nothing}`;
    })}
    ${renderExceptionList(card, entityId, plan)}
    <div class="actions">
      <button
        class="ghost"
        @click=${() => {
          card.openEdit(entityId, weekday(today), isoDate(today));
        }}
      >
        Nur heute anpassen
      </button>
      <button
        class="ghost"
        @click=${() => {
          card.openEdit(entityId, weekday(tomorrow), isoDate(tomorrow));
        }}
      >
        Nur morgen anpassen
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
        ${renderRing(
          heatDemand(state.attributes.current_temperature, state.attributes.temperature),
          activeColor({ t: "00:00", temp: state.attributes.temperature ?? 20 }, card.scheme),
          heating,
        )}
        <div class="tt">
          <div class="name">
            ${card.name(entityId)}${dirty ? html` <span class="badge warn">ungespeichert</span>` : nothing}${
              exceptionToday
                ? html` <span class="badge ex">${icon("pencil")}heute geändert</span>`
                : holidayToday && stored
                  ? html` <span class="badge ex">${icon("calendar-star")}${holidayToday}</span>`
                  : nothing
            }${
              state.attributes.window_open
                ? html` <span class="badge win">${icon("window-open-variant")}Fenster offen</span>`
                : nothing
            }
          </div>
          <div class="status">${renderStatus(card, entityId)}</div>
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
              ${icon("rocket-launch")}
            </button>`
          : nothing
      }
      ${renderSwitch({
        checked: enabled,
        label: "Plan aktiv",
        title: stored ? (enabled ? "Plan pausieren" : "Plan aktivieren") : "Erst Plan anlegen",
        disabled: !stored,
        onChange: () => {
          const base = card.stored(entityId);
          if (!base) return;
          base.enabled = !base.enabled;
          const draft = card.drafts[entityId];
          if (draft) draft.enabled = base.enabled;
          void card.save(entityId, base);
        },
      })}
      <button
        class="icon chev"
        aria-label=${open ? "zuklappen" : "aufklappen"}
        aria-expanded=${open ? "true" : "false"}
        @click=${toggle}
      >
        ${icon(open ? "chevron-up" : "chevron-down")}
      </button>
    </div>
    ${
      open
        ? renderWeek(card, entityId, plan, entities)
        : html`<div class="mini" @click=${toggle}>
            ${renderBar(card.timeline, entityId, plan, today, { live: true, big: false })}
            ${renderTicks()}
          </div>`
    }
  </div>`;
}

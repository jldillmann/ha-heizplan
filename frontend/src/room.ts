/**
 * One room: head (name, status, temperatures, boost, plan switch), the
 * collapsed timeline of today or the opened week with editor, exceptions,
 * manual control, statistics and save/delete.
 */

import { html, nothing, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { activeColor, textOn } from "./colors";
import { renderEditView } from "./edit-view";
import { fmt, presetName } from "./format";
import { canBoost } from "./manual";
import { holidayName } from "./plan";
import { describeStatus } from "./status";
import { isoDate } from "./time";
import { renderWeekView } from "./week";
import { icon, renderSwitch } from "./components";
import { heatDemand, renderRing } from "./ring";
import { renderBar, renderTicks } from "./timeline";
import { UNAVAILABLE_STATES } from "./types";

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
          void card.save(entityId, base, false);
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
        ? card.edit[entityId]
          ? renderEditView(card, entityId, plan, entities)
          : renderWeekView(card, entityId, plan)
        : html`<div class="mini" @click=${toggle}>
            ${renderBar(card.timeline, entityId, plan, today, { live: true, big: false })}
            ${renderTicks()}
          </div>`
    }
  </div>`;
}

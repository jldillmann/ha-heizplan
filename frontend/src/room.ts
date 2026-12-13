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
import { describeStatus, statusContext, type StatusView } from "./status";
import { isoDate } from "./time";
import { renderWeekView } from "./week";
import { icon, renderSwitch } from "./components";
import { heatView, renderRing } from "./ring";
import { renderBar, renderTicks } from "./timeline";

function pill(text: string, bg: string): TemplateResult {
  return html`<span class="curpill" style="background:${bg};color:${textOn(bg)}">${text}</span>`;
}

/** Badges and the status of a room as decided by the integration (see status.ts). */
function renderStatus(
  card: HeizplanCard,
  entityId: string,
  view: StatusView,
  extra: TemplateResult,
): TemplateResult {
  const reset = view.reset
    ? html`<button
        class="link"
        @click=${(e: Event) => {
          e.stopPropagation();
          void card.run(() => card.api.resetOverride(entityId), entityId);
        }}
      >
        ${view.reset}
      </button>`
    : nothing;
  return html`${extra}${
    view.badge
      ? html`<span class="badge ${view.badge.kind}" title=${view.badge.hint ?? nothing}
          >${view.badge.icon ? icon(view.badge.icon) : nothing}${view.badge.text}</span
        >`
      : nothing
  }${reset}${view.note ? html`<span class="sub">${view.note}</span>` : nothing}${
    view.current ? pill(view.current.label, activeColor(view.current.slot, card.scheme)) : nothing
  }${view.next ? html`<span class="sub">→ ${view.next}</span>` : nothing}`;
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
  const heat = heatView(card.data.heat[entityId], state.attributes);
  const currentPreset = state.attributes.preset_mode ?? "none";
  const exceptionToday = plan.exceptions[isoDate(today)] !== undefined;
  const holidayToday = holidayName(today, card.holidays);
  const boostMinutes = card.data.settings.boost_minutes;
  const toggle = (): void => {
    card.expanded[entityId] = !open;
    card.requestUpdate();
  };
  const view = describeStatus(
    card.data.decisions[entityId],
    statusContext(card.data, state, entityId, card.now, card.presetTemps(entityId)),
  );
  const offline = view.badge?.kind === "offline";
  const badges = html`${dirty ? html`<span class="badge warn">ungespeichert</span>` : nothing}${
    exceptionToday
      ? html`<span class="badge ex">${icon("pencil")}heute geändert</span>`
      : holidayToday && stored
        ? html`<span class="badge ex">${icon("calendar-star")}${holidayToday}</span>`
        : nothing
  }${
    state.attributes.window_open
      ? html`<span class="badge win">${icon("window-open-variant")}Fenster offen</span>`
      : nothing
  }`;
  const name = card.name(entityId);
  return html`<div
    class="room ${open ? "open" : ""} ${stored && !enabled ? "paused" : ""} ${offline ? "offline" : ""}"
    data-room=${entityId}
  >
    <div class="head">
      <div class="ringcell" @click=${toggle}>
        ${renderRing(
          heat.demand,
          activeColor({ t: "00:00", temp: heat.target ?? 20 }, card.scheme),
          heat.flame && !offline,
          offline,
        )}
      </div>
      <div class="tt" @click=${toggle}>
        <div class="name" title=${name}>${name}</div>
      </div>
      <div class="temps" @click=${toggle}>
        <span class="big">${fmt(state.attributes.current_temperature)}°</span>
        <span class="sub"
          >${offline ? "zuletzt " : "Soll "}${fmt(state.attributes.temperature)}°${
            currentPreset !== "none" && !offline ? ` · ${presetName(currentPreset)}` : ""
          }</span
        >
      </div>
      <div class="status" @click=${toggle}>${renderStatus(card, entityId, view, badges)}</div>
      <div class="ctl">
        ${
          canBoost(card, entityId)
            ? html`<button
                class="icon boostbtn head-only"
                title="Boost für ${boostMinutes.toFixed(0)} min"
                aria-label="Boost für ${name}"
                @click=${() => void card.run(() => card.api.boost(entityId), entityId)}
              >
                ${icon("rocket-launch")}
              </button>`
            : nothing
        }
        ${renderSwitch({
          checked: enabled,
          label: `Plan aktiv: ${name}`,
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
          aria-label="${name} ${open ? "zuklappen" : "aufklappen"}"
          aria-expanded=${open ? "true" : "false"}
          @click=${toggle}
        >
          ${icon(open ? "chevron-up" : "chevron-down")}
        </button>
      </div>
    </div>
    ${
      open
        ? card.edit[entityId]
          ? renderEditView(card, entityId, plan, entities)
          : renderWeekView(card, entityId, plan)
        : html`<div class="mini" @click=${toggle}>
            ${renderBar(card.timeline, entityId, plan, today, { live: true, big: false, labels: false })}
            ${renderTicks()}
          </div>`
    }
  </div>`;
}

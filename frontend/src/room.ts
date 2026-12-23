/**
 * One room: head (name, status, temperatures, boost, plan switch), the
 * collapsed timeline of today or the opened week with editor, exceptions,
 * manual control, statistics and save/delete.
 */

import { html, nothing, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { heizplanPlanSwitch } from "./entities";
import { activeColor, textOn } from "./colors";
import { renderEditView } from "./edit-view";
import { fmt, presetName } from "./format";
import { canBoost, renderQuickStep } from "./manual";
import { clone, holidayName } from "./plan";
import type { RoomPlan } from "./types";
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
  // compact, as high as the chip beside it; the touch target is larger than what is drawn
  const reset = view.reset
    ? html`<button
        class="endbtn"
        title=${view.reset}
        aria-label="${view.reset}: ${card.name(entityId)}"
        @click=${(e: Event) => {
          e.stopPropagation();
          void card.run(() => card.api.resetOverride(entityId), entityId);
        }}
      >
        <span class="endbody">${icon("close")}Beenden</span>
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

/**
 * The plan switch of a room without a stored plan: save the plan shown (the
 * draft, else the default template) as an enabled plan.
 */
async function adoptPlan(card: HeizplanCard, entityId: string): Promise<void> {
  const draft = card.drafts[entityId];
  const wasEnabled = draft?.enabled;
  const plan: RoomPlan = { ...clone(card.plan(entityId)), enabled: true };
  if (draft) draft.enabled = true;
  // while the editor is open its draft stays (it equals the saved plan, so it is
  // not "ungespeichert" any more); otherwise the draft is done
  const saved = await card.save(entityId, plan, !card.edit[entityId]);
  if (!saved) {
    if (draft && wasEnabled !== undefined) draft.enabled = wasEnabled;
    card.requestUpdate();
  } else {
    card.info = draft
      ? `Plan für ${card.name(entityId)} übernommen und aktiviert.`
      : `Standardplan für ${card.name(entityId)} übernommen und aktiviert. Anpassen mit „Wochenplan bearbeiten“.`;
    card.requestUpdate();
  }
}

/**
 * Pause or resume a stored plan: through the room's switch, so that nothing else of the plan is
 * written. Without that switch (missing or disabled) the stored plan is saved as it is now.
 */
async function setEnabled(card: HeizplanCard, entityId: string): Promise<void> {
  const stored = card.stored(entityId);
  if (!stored) return;
  const enabled = !stored.enabled;
  const entity = card.hass && heizplanPlanSwitch(card.hass, entityId);
  const ok = await card.run(
    () =>
      entity
        ? card.api.setSwitch(entity, enabled)
        : card.api.setPlan(entityId, { ...stored, enabled }),
    entityId,
  );
  const draft = card.drafts[entityId];
  const base = card.bases[entityId];
  if (!ok || !draft) return;
  // not a change of the draft: saving it keeps whatever is stored then
  draft.enabled = enabled;
  if (base) base.plan.enabled = enabled;
  card.requestUpdate();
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
  const dirty = card.isDirty(entityId);
  const open = !!card.expanded[entityId];
  const today = card.now;
  const enabled = stored?.enabled ?? false;
  const heat = heatView(card.data.heat[entityId], state.attributes, state.state === "off");
  const currentPreset = card.manual.shownPreset(entityId) ?? "none";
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
  // −/+ needs a reachable thermostat with a target temperature
  const adjustable = !offline && card.manual.shown(entityId) !== undefined;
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
  }${
    state.attributes.door_open
      ? html`<span class="badge win">${icon("door-open")}Tür offen</span>`
      : nothing
  }${
    card.data.deviations[entityId] && !offline
      ? html`<span
          class="badge warn"
          title="Das Thermostat steht nicht auf der Vorgabe des Plans. Plan aus- und wieder einschalten setzt sie erneut."
          >Thermostat weicht ab</span
        >`
      : nothing
  }${
    heat.summer
      ? html`<span class="badge muted" title="Better Thermostat heizt nicht: draußen zu warm"
          >${icon("weather-sunny")}Sommerbetrieb</span
        >`
      : nothing
  }`;
  const name = card.name(entityId);
  return html`<div
    class="room ${open ? "open" : ""} ${stored && !enabled ? "paused" : ""} ${offline ? "offline" : ""} ${stored ? "" : "template"}"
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
          >${offline ? "zuletzt " : "Soll "}${fmt(offline ? state.attributes.temperature : card.manual.shown(entityId))}°${
            currentPreset !== "none" && !offline ? ` · ${presetName(currentPreset)}` : ""
          }</span
        >
      </div>
      <div class="status" @click=${toggle}>${renderStatus(card, entityId, view, badges)}</div>
      ${adjustable ? renderQuickStep(card, entityId, "head") : nothing}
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
            : // keeps the slot, so that −/+, switch and chevron line up across the rooms
              html`<span class="icon head-only slot-ph" aria-hidden="true"></span>`
        }
        ${renderSwitch({
          checked: enabled,
          label: `Plan aktiv: ${name}`,
          title: stored
            ? enabled
              ? "Plan pausieren"
              : "Plan aktivieren"
            : "Vorlage als Plan übernehmen und aktivieren",
          disabled: !!card.busy[entityId],
          onChange: () => {
            if (card.stored(entityId)) void setEnabled(card, entityId);
            else void adoptPlan(card, entityId);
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
          : renderWeekView(card, entityId, plan, adjustable)
        : html`<div class="mini" @click=${toggle}>
            ${renderBar(card.timeline, entityId, plan, today, { live: true, big: false, labels: false })}
            ${renderTicks()}
          </div>`
    }
  </div>`;
}

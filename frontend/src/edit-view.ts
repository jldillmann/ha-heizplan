/**
 * Edit mode of an opened room: day tabs, the draggable bar of the selected
 * day, its time slots, exceptions, copying and save/cancel.
 */

import { html, nothing, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { confirmAction, icon } from "./components";
import { renderDayBar } from "./day-bar";
import { renderEditor, renderExceptionList } from "./day-editor";
import { baseSlots, NO_HOLIDAYS } from "./plan";
import { DAYS, DAYS_LONG, dateForWeekday, fromIso, weekday } from "./time";
import type { RoomPlan } from "./types";

export function renderEditView(
  card: HeizplanCard,
  entityId: string,
  plan: RoomPlan,
  entities: string[],
): TemplateResult {
  const target = card.edit[entityId];
  if (!target) return html``;
  const today = card.now;
  const stored = card.data?.rooms[entityId];
  const dirty = !!card.drafts[entityId];
  const busy = card.busy[entityId] ?? false;
  const date = target.date ? fromIso(target.date) : dateForWeekday(target.day, today);
  const slots = target.date
    ? (plan.exceptions[target.date] ?? baseSlots(plan, date, card.holidays))
    : (plan.days[target.day] ?? []);
  const selectedDay = target.date ? weekday(date) : target.day;
  // a weekly day is drawn as its own plan, even if its next date is a holiday or has an exception
  const barPlan = target.date ? plan : { ...plan, exceptions: {} };
  const barCtx = target.date ? card.timeline : { ...card.timeline, holidays: NO_HOLIDAYS };
  const leave = (): void => {
    delete card.drafts[entityId];
    card.edit[entityId] = null;
    delete card.dragHint[entityId];
    card.requestUpdate();
  };
  // unsaved changes are only dropped after asking
  const cancel = (): void => {
    if (!dirty) {
      leave();
      return;
    }
    void confirmAction(
      card,
      `Änderungen am Plan für ${card.name(entityId)} verwerfen?`,
      "Änderungen verwerfen",
    ).then((yes) => {
      if (yes) leave();
    });
  };
  return html`<div class="week editing">
    <div class="tabs" role="tablist" aria-label="Wochentag">
      ${DAYS.map(
        (name, d) =>
          html`<button
            role="tab"
            class="tab ${d === selectedDay ? "on" : ""}"
            aria-selected=${d === selectedDay ? "true" : "false"}
            aria-label=${DAYS_LONG[d] ?? name}
            @click=${() => {
              delete card.dragHint[entityId];
              card.edit[entityId] = { day: d, date: null };
              card.requestUpdate();
            }}
          >
            ${name}
          </button>`,
      )}
    </div>
    ${renderDayBar(card, entityId, barPlan, barCtx, date, slots)}
    ${renderEditor(card, entityId, plan)} ${renderExceptionList(card, entityId, plan)}
    <details class="more">
      <summary>${icon("dots-horizontal")}Mehr</summary>
      <div class="morebody">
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
        ${
          stored && card.isAdmin
            ? html`<button
                class="btn danger"
                @click=${() => {
                  void confirmAction(
                    card,
                    `Plan für ${card.name(entityId)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`,
                    "Plan löschen",
                  ).then((yes) => {
                    if (!yes) return;
                    delete card.drafts[entityId];
                    void card.save(entityId, null);
                  });
                }}
              >
                ${icon("delete-outline")}Plan löschen
              </button>`
            : nothing
        }
      </div>
    </details>
    <div class="footbar">
      <button class="btn" @click=${cancel}>Abbrechen</button>
      <button
        class="btn primary savebtn"
        ?disabled=${!(dirty || !stored) || busy}
        @click=${() => void card.save(entityId, card.drafts[entityId] ?? plan)}
      >
        ${busy ? "Speichert …" : stored ? "Speichern" : "Plan anlegen"}
      </button>
    </div>
  </div>`;
}

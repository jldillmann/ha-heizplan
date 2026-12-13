/**
 * The opened room, read-only: the week as seven bars (Monday to Sunday, each
 * the next occurrence of its weekday), the actions and the folds for the
 * history and the manual control. Editing is a separate mode (edit-view.ts).
 */

import { html, nothing, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { icon } from "./components";
import { renderHistory } from "./history-view";
import { canBoost, renderManual } from "./manual";
import { absenceOnDay, upcomingAbsences } from "./plan";
import { renderBar, renderTicks } from "./timeline";
import { addDays, DAYS, DAYS_LONG, isoDate, weekday } from "./time";
import type { RoomPlan } from "./types";
import { rowTooltip, weekRows } from "./week-rows";

const tipId = (entityId: string, day: number): string =>
  `tip-${entityId.replace(/\W/g, "_")}-${day}`;

const GRID_HOURS = [3, 6, 9, 12, 15, 18, 21];

/** A `<details>` whose open state survives re-renders. */
function fold(
  card: HeizplanCard,
  key: string,
  title: TemplateResult,
  body: () => TemplateResult,
): TemplateResult {
  const open = card.folds[key] ?? false;
  return html`<details
    class="fold"
    ?open=${open}
    @toggle=${(e: Event) => {
      const now = (e.currentTarget as HTMLDetailsElement).open;
      if (now !== (card.folds[key] ?? false)) {
        card.folds[key] = now;
        card.requestUpdate();
      }
    }}
  >
    <summary>${title}${icon("chevron-down", "fchev")}</summary>
    ${open ? body() : nothing}
  </details>`;
}

export function renderWeekView(
  card: HeizplanCard,
  entityId: string,
  plan: RoomPlan,
): TemplateResult {
  const today = card.now;
  const stored = card.data?.rooms[entityId];
  const rows = weekRows(today, plan, card.holidays);
  const absences = stored ? upcomingAbsences(card.data?.absences ?? [], today) : [];
  const tomorrow = addDays(today, 1);
  const boostMinutes = card.data?.settings.boost_minutes ?? 30;
  return html`<div class="week">
    <div class="wk">
      ${rows.map((row, i) => {
        const tip = rowTooltip(row, card.holidays);
        const away = absences.some((a) => absenceOnDay(a, row.date));
        return html`<span
            class="d ${row.isToday ? "today" : ""}"
            style="grid-row:${i + 1}"
            tabindex="0"
            role="button"
            aria-label=${DAYS_LONG[row.day] ?? ""}
            aria-describedby=${tipId(entityId, row.day)}
            >${DAYS[row.day]}${
              row.holiday ? html`<span class="mk hol">${icon("calendar-star")}</span>` : nothing
            }${
              row.exception ? html`<span class="mk exc">${icon("pencil")}</span>` : nothing
            }${away ? html`<span class="mk away">${icon("bag-suitcase")}</span>` : nothing}<span
              class="tip"
              id=${tipId(entityId, row.day)}
              role="tooltip"
              >${tip}</span
            ></span
          >
          <div class="b ${row.isToday ? "today" : ""}" style="grid-row:${i + 1}">
            ${renderBar(card.timeline, entityId, plan, row.date, { live: row.isToday, big: true })}
          </div>`;
      })}
      <div class="gridlines" style="grid-row:1 / span 7" aria-hidden="true">
        ${GRID_HOURS.map((h) => html`<i class="gl" style="left:${(h / 24) * 100}%"></i>`)}
      </div>
      <div class="tickrow" style="grid-row:8">${renderTicks()}</div>
    </div>
    <div class="actions">
      <button
        class="btn primary"
        @click=${() => {
          card.openEdit(entityId, weekday(today), null);
        }}
      >
        ${icon("pencil")}${stored ? "Wochenplan bearbeiten" : "Plan anlegen"}
      </button>
      <button
        class="btn"
        @click=${() => {
          card.openEdit(entityId, weekday(today), isoDate(today));
        }}
      >
        Nur heute ändern
      </button>
      <button
        class="btn"
        @click=${() => {
          card.openEdit(entityId, weekday(tomorrow), isoDate(tomorrow));
        }}
      >
        Morgen ändern
      </button>
      ${
        canBoost(card, entityId)
          ? html`<button
              class="btn"
              title="Boost für ${boostMinutes.toFixed(0)} min"
              @click=${() => void card.run(() => card.api.boost(entityId), entityId)}
            >
              ${icon("rocket-launch")}Boost
            </button>`
          : nothing
      }
    </div>
    ${fold(card, `${entityId}|history`, html`${icon("chart-line")}Verlauf Soll/Ist`, () =>
      renderHistory(card, entityId),
    )}
    ${fold(card, `${entityId}|manual`, html`${icon("thermometer")}Jetzt manuell steuern`, () =>
      renderManual(card, entityId),
    )}
  </div>`;
}

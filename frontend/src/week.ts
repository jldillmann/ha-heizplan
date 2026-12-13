/**
 * The opened room, read-only: the week as seven bars (Monday to Sunday, each
 * the next occurrence of its weekday), the actions and the folds for the
 * history and the preset. On narrow cards the −/+ of the target comes first
 * (wide cards have it in the room head). Editing is a separate mode (edit-view.ts).
 */

import { html, nothing, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { icon } from "./components";
import { renderHistory } from "./history-view";
import { canBoost, renderPreset, renderQuickStep } from "./manual";
import { minutesAt, SNAP_MINUTES } from "./drag";
import { describeDay, effectiveAbsences, renderBar, renderTicks } from "./timeline";
import { addDays, DAYS, DAYS_LONG, isoDate, weekday } from "./time";
import type { RoomPlan } from "./types";
import { rowTooltip, segmentInfo, weekRows } from "./week-rows";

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
  adjustable: boolean,
): TemplateResult {
  const today = card.now;
  const stored = card.data?.rooms[entityId];
  const rows = weekRows(today, plan, card.holidays);
  const tomorrow = addDays(today, 1);
  const boostMinutes = card.data?.settings.boost_minutes ?? 30;
  return html`<div class="week">
    ${adjustable ? renderQuickStep(card, entityId, "top") : nothing}
    <div class="wk">
      ${rows.map((row, i) => {
        const tip = rowTooltip(row, card.holidays);
        // what really applies: none for a paused room, none while a boost or manual change holds it
        const dayAbsences = effectiveAbsences(card.timeline, entityId, row.date);
        const away = dayAbsences.length > 0;
        const picked =
          card.weekPick?.entityId === entityId && card.weekPick.day === row.day
            ? card.weekPick
            : null;
        const title = row.isToday ? "Heute" : (DAYS_LONG[row.day] ?? "");
        const detail =
          picked && picked.minute !== null
            ? segmentInfo(
                row,
                plan,
                card.holidays,
                card.presetTemps(entityId),
                dayAbsences,
                entityId,
                picked.minute,
              )
            : null;
        // the pointer position as a fraction: the tip is aligned to it and stays inside the bar
        const at = picked && picked.minute !== null ? picked.minute / 1440 : 0;
        const isPicked = (): boolean =>
          card.weekPick?.entityId === entityId && card.weekPick.day === row.day;
        const setPick = (minute: number | null): void => {
          card.weekPick = { entityId, day: row.day, minute };
          card.requestUpdate();
        };
        const close = (): void => {
          card.weekPick = null;
          card.requestUpdate();
        };
        const pick = (e: PointerEvent): void => {
          const bar = (e.currentTarget as HTMLElement).querySelector(".b");
          const box = bar?.getBoundingClientRect();
          // quarter hours: the tip only redraws when the pointer reaches the next step
          const minute =
            box && e.clientX >= box.left && e.clientX <= box.right
              ? Math.floor(minutesAt(e.clientX, box.left, box.width) / SNAP_MINUTES) * SNAP_MINUTES
              : null;
          if (
            e.type === "pointerdown" &&
            e.pointerType !== "mouse" &&
            isPicked() &&
            minute === null
          )
            close(); // a second tap on the label closes the details
          else if (!(isPicked() && card.weekPick?.minute === minute)) setPick(minute);
        };
        return html`<div
          class="wrow"
          @pointerdown=${pick}
          @pointermove=${(e: PointerEvent) => {
            if (e.pointerType === "mouse") pick(e);
          }}
          @pointerleave=${(e: PointerEvent) => {
            if (e.pointerType === "mouse" && isPicked()) close();
          }}
        >
          <span
            class="d ${row.isToday ? "today" : ""}"
            style="grid-row:${i + 1}"
            tabindex="0"
            role="button"
            aria-label="${title}, ${tip}"
            aria-expanded=${picked ? "true" : "false"}
            @focus=${() => {
              if (!isPicked()) setPick(null);
            }}
            @blur=${() => {
              if (isPicked()) close();
            }}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === "Escape" && card.weekPick) close();
              else if (e.key === "Enter" || e.key === " ") {
                e.preventDefault(); // role=button: Enter and Space toggle the details
                if (isPicked()) close();
                else setPick(null);
              }
            }}
            >${DAYS[row.day]}${
              row.holiday ? html`<span class="mk hol">${icon("calendar-star")}</span>` : nothing
            }${
              row.exception ? html`<span class="mk exc">${icon("pencil")}</span>` : nothing
            }${away ? html`<span class="mk away">${icon("bag-suitcase")}</span>` : nothing}</span
          >
          <div
            class="b ${row.isToday ? "today" : ""}"
            style="grid-row:${i + 1}"
            role="img"
            aria-label=${describeDay(card.timeline, entityId, plan, row.date, title)}
          >
            ${renderBar(card.timeline, entityId, plan, row.date, { live: row.isToday, big: true })}
            ${
              picked
                ? html`<span
                    class="tip rowtip"
                    id=${tipId(entityId, row.day)}
                    role="tooltip"
                    style="left:${at * 100}%;transform:translateX(-${at * 100}%)"
                    >${tip}${detail ? html`<br /><b>${detail}</b>` : nothing}</span
                  >`
                : nothing
            }
          </div>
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
    ${fold(card, `${entityId}|manual`, html`${icon("thermometer")}Preset jetzt wählen`, () =>
      renderPreset(card, entityId),
    )}
  </div>`;
}

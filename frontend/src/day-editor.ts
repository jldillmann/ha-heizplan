/**
 * Editing a day: the slots of a weekday ("Jeden Montag") or of one date
 * (exception: "Nur heute", "Nur morgen", any date), copying a weekday to
 * other days, and the list of exceptions.
 */

import { html, nothing, type TemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import type { HeizplanCard } from "./card";
import { slotColor } from "./colors";
import { icon } from "./components";
import { fmt, isPreset, slotLabel } from "./format";
import { presetModes } from "./entities";
import { baseSlots, clone, holidayName, isHoliday, sortSlots } from "./plan";
import {
  addDays,
  DAYS,
  DAYS_LONG,
  dLabel,
  dShort,
  dateForWeekday,
  fromIso,
  fromMin,
  isoDate,
  pad,
  toMin,
  weekday,
} from "./time";
import type { RoomPlan, Slot } from "./types";

const COPY_GROUPS: Record<string, number[]> = {
  Werktage: [0, 1, 2, 3, 4],
  Wochenende: [5, 6],
  Alle: [0, 1, 2, 3, 4, 5, 6],
};
const DEFAULT_TEMPERATURE = 20;

const clamp = (card: HeizplanCard, v: number): number =>
  Math.max(card.config.min_temp, Math.min(card.config.max_temp, Math.round(v * 10) / 10));

function minuteOptions(current: string): string[] {
  const set = new Set(Array.from({ length: 12 }, (_, i) => pad(i * 5)));
  set.add(current);
  return [...set].sort();
}

/** Change slot `i` of the edited day (in the draft) and keep the day sorted. */
function update(card: HeizplanCard, entityId: string, i: number, slot: Slot | null): void {
  const slots = card.editSlots(entityId);
  if (slot) slots[i] = slot;
  else slots.splice(i, 1);
  sortSlots(slots);
  card.requestUpdate();
}

function renderSlot(card: HeizplanCard, entityId: string, slot: Slot, i: number): TemplateResult {
  const presets = presetModes(card.hass as NonNullable<HeizplanCard["hass"]>, entityId);
  const temps = card.presetTemps(entityId);
  const target = card.edit[entityId];
  const field = `${entityId}|${target?.day}|${target?.date}|${i}|${slot.t}`;
  const [hh = "00", mm = "00"] = slot.t.split(":");
  const setTime = (h: string, m: string): void => {
    update(card, entityId, i, { ...slot, t: `${h}:${m}` });
  };
  const step = (delta: number): void => {
    if (!isPreset(slot))
      update(card, entityId, i, { t: slot.t, temp: clamp(card, slot.temp + delta) });
  };
  const hint = card.dragHint[entityId];
  const undo = (): void => {
    if (!hint) return;
    update(card, entityId, i, { ...slot, t: hint.before });
    delete card.dragHint[entityId];
    card.requestUpdate();
  };
  // fixed columns (dot | time | kind | delete); the temperature and the drag hint get their own rows
  return html`<div class="slot ${isPreset(slot) ? "preset" : ""}">
    <span class="dot" style="background:${slotColor(slot, card.scheme)}"></span>
    <span class="hhmm">
      <select
        aria-label="Stunde"
        @change=${(e: Event) => {
          setTime((e.target as HTMLSelectElement).value, mm);
        }}
      >
        ${Array.from({ length: 24 }, (_, h) => html`<option .selected=${live(pad(h) === hh)}>${pad(h)}</option>`)}
      </select>
      <span class="colon">:</span>
      <select
        aria-label="Minute"
        @change=${(e: Event) => {
          setTime(hh, (e.target as HTMLSelectElement).value);
        }}
      >
        ${minuteOptions(mm).map((m) => html`<option .selected=${live(m === mm)}>${m}</option>`)}
      </select>
    </span>
    ${
      presets.length
        ? html`<select
            class="kind"
            aria-label="Art"
            @change=${(e: Event) => {
              const value = (e.target as HTMLSelectElement).value;
              update(
                card,
                entityId,
                i,
                value === "__temp"
                  ? { t: slot.t, temp: isPreset(slot) ? DEFAULT_TEMPERATURE : slot.temp }
                  : { t: slot.t, preset: value },
              );
            }}
          >
            <option value="__temp" .selected=${live(!isPreset(slot))}>Temperatur</option>
            ${presets.map(
              (p) =>
                html`<option value=${p} .selected=${live(isPreset(slot) && slot.preset === p)}>
                  ${slotLabel({ t: "", preset: p }, temps)}
                </option>`,
            )}
          </select>`
        : nothing
    }
    <button
      class="icon del"
      title="Zeitfenster löschen"
      aria-label="Zeitfenster ${hh}:${mm} löschen"
      @click=${() => {
        update(card, entityId, i, null);
      }}
    >
      ${icon("close")}
    </button>
    ${
      isPreset(slot)
        ? nothing
        : html`<span class="slbl">Temperatur</span>
            <div class="stepper">
              <button
                aria-label="kälter"
                @click=${() => {
                  step(-card.config.step);
                }}
              >
                ${icon("minus")}
              </button>
              <input
                class="tval"
                inputmode="decimal"
                aria-label="Temperatur"
                .value=${live(card.typing?.key === field ? card.typing.text : fmt(slot.temp))}
                @input=${(e: Event) => {
                  card.typing = { key: field, text: (e.target as HTMLInputElement).value };
                }}
                @blur=${() => {
                  card.typing = null;
                  card.requestUpdate();
                }}
                @change=${(e: Event) => {
                  card.typing = null;
                  const v = parseFloat((e.target as HTMLInputElement).value.replace(",", "."));
                  if (!Number.isNaN(v))
                    update(card, entityId, i, { t: slot.t, temp: clamp(card, v) });
                  else card.requestUpdate();
                }}
              /><span class="unit">°C</span>
              <button
                aria-label="wärmer"
                @click=${() => {
                  step(card.config.step);
                }}
              >
                ${icon("plus")}
              </button>
            </div>`
    }
    ${
      hint?.t === slot.t
        ? html`<div class="dhint">
            ${icon("pencil")}<span>gezogen, vorher ${hint.before}</span>
            <button class="link small" @click=${undo}>Rückgängig</button>
          </div>`
        : nothing
    }
  </div>`;
}

function addSlot(card: HeizplanCard, entityId: string): void {
  const slots = card.editSlots(entityId);
  const last = slots[slots.length - 1];
  const t = last ? fromMin(Math.min(toMin(last.t) + 60, 1439)) : "12:00";
  slots.push(
    last && isPreset(last)
      ? { t, preset: last.preset }
      : { t, temp: last && !isPreset(last) ? last.temp : DEFAULT_TEMPERATURE },
  );
  sortSlots(slots);
  card.requestUpdate();
}

function renderCopy(card: HeizplanCard, entityId: string, day: number): TemplateResult {
  const selected = (card.copyTargets[entityId] ??= new Set());
  return html`<div class="copy">
    <span class="lbl">${DAYS[day]} kopieren nach</span>
    <div class="chips">
      ${DAYS.map(
        (name, t) =>
          html`<button
            class="chip ${selected.has(t) ? "on" : ""}"
            ?disabled=${t === day}
            @click=${() => {
              if (selected.has(t)) selected.delete(t);
              else selected.add(t);
              card.requestUpdate();
            }}
          >
            ${name}
          </button>`,
      )}
    </div>
    <div class="chips">
      ${Object.entries(COPY_GROUPS).map(
        ([label, days]) =>
          html`<button
            class="chip"
            @click=${() => {
              card.copyTargets[entityId] = new Set(days.filter((d) => d !== day));
              card.requestUpdate();
            }}
          >
            ${label}
          </button>`,
      )}
      <button
        class="primary small"
        ?disabled=${!selected.size}
        @click=${() => {
          const plan = card.draft(entityId);
          const source = plan.days[day] ?? [];
          for (const t of selected) plan.days[t] = clone(source);
          card.copyTargets[entityId] = new Set();
          card.requestUpdate();
        }}
      >
        Übernehmen
      </button>
    </div>
  </div>`;
}

export function renderEditor(card: HeizplanCard, entityId: string, plan: RoomPlan): TemplateResult {
  const target = card.edit[entityId];
  if (!target) return html``;
  const today = card.now;
  const { day } = target;
  const isException = target.date !== null;
  const date = target.date ? fromIso(target.date) : dateForWeekday(day, today);
  const inWeek = isoDate(dateForWeekday(day, today)) === isoDate(date);
  const holiday = holidayName(date, card.holidays);
  const slots = isException
    ? (plan.exceptions[target.date ?? ""] ?? baseSlots(plan, date, card.holidays))
    : (plan.days[day] ?? []);

  const header = inWeek
    ? html`<div class="seg-ctl">
        <button
          class=${isException ? "" : "on"}
          aria-pressed=${isException ? "false" : "true"}
          @click=${() => {
            card.edit[entityId] = { day, date: null };
            card.requestUpdate();
          }}
        >
          Jeden ${DAYS_LONG[day]}
        </button>
        <button
          class=${isException ? "on" : ""}
          aria-pressed=${isException ? "true" : "false"}
          @click=${() => {
            card.openEdit(entityId, day, isoDate(dateForWeekday(day, today)));
          }}
        >
          Nur ${dLabel(date, today)}
        </button>
      </div>`
    : html`<div class="ed-title">
        Ausnahme ${DAYS_LONG[weekday(date)]}, ${dShort(date)}${date.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${() => {
            card.edit[entityId] = null;
            card.requestUpdate();
          }}
        >
          ${icon("close")}
        </button>
      </div>`;

  const footer = isException
    ? html`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${DAYS_LONG[weekday(date)]},
          ${dShort(date)}${holiday ? ` (Feiertag: ${holiday})` : ""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="btn danger"
            @click=${() => {
              const key = target.date ?? "";
              const exceptions = card.draft(entityId).exceptions;
              delete exceptions[key];
              card.edit[entityId] =
                isoDate(dateForWeekday(day, today)) === key ? { day, date: null } : null;
              card.requestUpdate();
            }}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`
    : renderCopy(card, entityId, day);

  return html`<div class="editor ${isException ? "ex" : ""}">
    ${header}
    ${
      !isException && card.holidays.weekday === day
        ? html`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`
        : nothing
    }
    ${
      slots.length
        ? slots.map((slot, i) => renderSlot(card, entityId, slot, i))
        : html`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`
    }
    <button
      class="btn"
      @click=${() => {
        addSlot(card, entityId);
      }}
    >
      ${icon("plus")}Zeitfenster
    </button>
    ${footer}
  </div>`;
}

/** Exception chips, a date picker for new ones and the editor of an exception outside this week. */
export function renderExceptionList(
  card: HeizplanCard,
  entityId: string,
  plan: RoomPlan,
): TemplateResult {
  const target = card.edit[entityId];
  const keys = Object.keys(plan.exceptions).sort();
  const today = card.now;
  const options = Array.from({ length: 60 }, (_, n) => addDays(today, n)).filter(
    (d) => !keys.includes(isoDate(d)),
  );
  const outOfWeek = target?.date && isoDate(dateForWeekday(target.day, today)) !== target.date;
  return html`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${
        keys.length
          ? keys.map(
              (k) =>
                html`<button
                  class="chip exchip ${target?.date === k ? "on" : ""}"
                  @click=${() => {
                    card.openEdit(entityId, weekday(fromIso(k)), k);
                  }}
                >
                  ${icon("pencil")}${dLabel(fromIso(k), today)}
                </button>`,
            )
          : html`<span class="sub">keine</span>`
      }
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${(e: Event) => {
          const el = e.target as HTMLSelectElement;
          const value = el.value;
          el.value = "";
          if (value) card.openEdit(entityId, weekday(fromIso(value)), value);
        }}
      >
        <option value="">+ Datum wählen …</option>
        ${options.map(
          (d) =>
            html`<option value=${isoDate(d)}>
              ${DAYS[weekday(d)]}, ${dShort(d)}${isHoliday(d, card.holidays) ? " (Feiertag)" : ""}
            </option>`,
        )}
      </select>
    </div>
    ${outOfWeek ? renderEditor(card, entityId, plan) : nothing}`;
}

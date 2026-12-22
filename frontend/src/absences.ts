/** Planned absences (holidays): list, editor with per-room temperatures. */

import { html, nothing, type TemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import type { HeizplanCard } from "./card";
import { icon } from "./components";
import { fmt } from "./format";
import { absenceTemp, upcomingAbsences } from "./plan";
import { renderSwitch } from "./settings-controls";
import {
  addDays,
  DAYS,
  dShort,
  fromIso,
  isoDate,
  localStamp,
  pad,
  stampLabel,
  weekday,
} from "./time";
import type { Absence, CardState } from "./types";

const MIN = 5;
const MAX = 25;
const STEP = 0.5;
const DAYS_AHEAD = 400;

const clamp = (v: number): number => Math.max(MIN, Math.min(MAX, Math.round(v * 10) / 10));

function newDraft(card: HeizplanCard): void {
  const start = addDays(card.now, 1);
  card.absenceDraft = {
    id: "",
    name: "",
    start: `${isoDate(start)}T08:00`,
    end: `${isoDate(addDays(start, 3))}T18:00`,
    temp: 16,
    temps: {},
    isNew: true,
  };
  card.absenceError = null;
  card.showAbsences = true;
  card.requestUpdate();
}

async function save(card: HeizplanCard): Promise<void> {
  const draft = card.absenceDraft;
  if (!draft) return;
  if (!(draft.start < draft.end)) {
    card.absenceError = "Das Ende muss nach dem Beginn liegen.";
  } else if (draft.end <= localStamp(card.now)) {
    card.absenceError = "Das Ende liegt in der Vergangenheit.";
  } else if (
    await card.run(() => card.api.setAbsence({ ...draft, name: draft.name.trim() }, draft.isNew))
  ) {
    card.absenceDraft = null;
  }
  card.requestUpdate();
}

function stepper(value: number, onStep: (delta: number) => void, inherit = false): TemplateResult {
  return html`<span class="stepper ${inherit ? "inherit" : ""}">
    <button
      aria-label="kälter"
      @click=${() => {
        onStep(-STEP);
      }}
    >
      −
    </button>
    <span class="tnow">${fmt(value)} °C</span>
    <button
      aria-label="wärmer"
      @click=${() => {
        onStep(STEP);
      }}
    >
      +
    </button>
  </span>`;
}

/** Date, hour and minute of a local stamp. */
function stampControl(card: HeizplanCard, draft: Absence, field: "start" | "end"): TemplateResult {
  const [day = "", time = "00:00"] = draft[field].split("T");
  const [hh = "00", mm = "00"] = time.split(":");
  const set = (d: string, h: string, m: string): void => {
    draft[field] = `${d}T${h}:${m}`;
    card.absenceError = null;
    card.requestUpdate();
  };
  const dates = new Set(
    Array.from({ length: DAYS_AHEAD }, (_, n) => isoDate(addDays(card.now, n))),
  );
  dates.add(day);
  const minutes = new Set(Array.from({ length: 12 }, (_, i) => pad(i * 5)));
  minutes.add(mm);
  return html`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${(e: Event) => {
        set((e.target as HTMLSelectElement).value, hh, mm);
      }}
    >
      ${[...dates].sort().map((k) => {
        const d = fromIso(k);
        return html`<option value=${k} .selected=${live(k === day)}>
          ${DAYS[weekday(d)]} ${dShort(d)}${d.getFullYear()}
        </option>`;
      })}
    </select>
    <select
      aria-label="Stunde"
      @change=${(e: Event) => {
        set(day, (e.target as HTMLSelectElement).value, mm);
      }}
    >
      ${Array.from({ length: 24 }, (_, h) => html`<option .selected=${live(pad(h) === hh)}>${pad(h)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${(e: Event) => {
        set(day, hh, (e.target as HTMLSelectElement).value);
      }}
    >
      ${[...minutes].sort().map((m) => html`<option .selected=${live(m === mm)}>${m}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`;
}

function renderEditor(card: HeizplanCard, draft: Absence & { isNew: boolean }): TemplateResult {
  const rooms = card.entities.map((entityId) => {
    const custom = draft.temps[entityId] !== undefined;
    const planned = !!card.data?.rooms[entityId];
    return html`<div class="srow uroom">
      <span
        >${card.name(entityId)}${
          planned ? nothing : html` <span class="sub">(kein Plan – wird nicht gesteuert)</span>`
        }</span
      >
      <span class="uval">
        ${
          custom
            ? html`<button
                class="link"
                title="wie alle Räume"
                aria-label="wie alle Räume"
                @click=${() => {
                  draft.temps = Object.fromEntries(
                    Object.entries(draft.temps).filter(([k]) => k !== entityId),
                  );
                  card.requestUpdate();
                }}
              >
                ↺
              </button>`
            : nothing
        }
        ${stepper(
          absenceTemp(draft, entityId),
          (delta) => {
            draft.temps = {
              ...draft.temps,
              [entityId]: clamp(absenceTemp(draft, entityId) + delta),
            };
            card.requestUpdate();
          },
          !custom,
        )}
      </span>
    </div>`;
  });
  return html`<div class="ueditor">
    <div class="shead">
      ${draft.isNew ? "Neue geplante Abwesenheit" : "Geplante Abwesenheit bearbeiten"}
    </div>
    <label class="srow col"
      ><span>Bezeichnung (optional)</span
      ><input
        class="utext"
        placeholder="z. B. Weihnachten bei den Eltern"
        .value=${live(draft.name)}
        @input=${(e: Event) => {
          draft.name = (e.target as HTMLInputElement).value;
        }}
    /></label>
    <div class="srow col"><span>Von</span>${stampControl(card, draft, "start")}</div>
    <div class="srow col"><span>Bis</span>${stampControl(card, draft, "end")}</div>
    <div class="sub">
      Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1–2 Stunden vor der Ankunft wählen, dann
      ist es warm.
    </div>
    <div class="srow">
      <span><b>Temperatur alle Räume</b></span>
      ${stepper(draft.temp, (delta) => {
        draft.temp = clamp(draft.temp + delta);
        card.requestUpdate();
      })}
    </div>
    <div class="sub">Pro Raum abweichend:</div>
    ${rooms}
    ${card.absenceError ? html`<div class="alert" role="alert">${card.absenceError}</div>` : nothing}
    <div class="chips">
      <button class="primary" @click=${() => void save(card)}>
        ${draft.isNew ? "Abwesenheit planen" : "Speichern"}
      </button>
      <button
        class="ghost"
        @click=${() => {
          card.absenceDraft = null;
          card.requestUpdate();
        }}
      >
        Abbrechen
      </button>
    </div>
  </div>`;
}

export function renderAbsencePanel(card: HeizplanCard, data: CardState): TemplateResult {
  const stamp = localStamp(card.now);
  const list = upcomingAbsences(data.absences, card.now);
  const draft = card.absenceDraft;
  const rows = list.map((absence) => {
    const running = absence.start <= stamp;
    const differing = Object.keys(absence.temps).length;
    return html`<div class="urow ${running ? "aktiv" : ""}">
      <div class="uinfo">
        <div>
          <b>${icon("bag-suitcase")} ${absence.name || "Geplante Abwesenheit"}</b>
          <span class="badge ${running ? "away" : "muted"}">${running ? "läuft" : "geplant"}</span>
        </div>
        <div class="sub">
          ${stampLabel(absence.start)} – ${stampLabel(absence.end)} · ${fmt(absence.temp)}
          °C${differing ? ` · ${differing} Raum${differing > 1 ? "e" : ""} abweichend` : ""}
        </div>
      </div>
      <div class="ubtns">
        <button
          class="ghost"
          @click=${() => {
            card.absenceDraft = { ...structuredClone(absence), isNew: false };
            card.absenceError = null;
            card.requestUpdate();
          }}
        >
          Bearbeiten
        </button>
        <button
          class="ghost danger"
          @click=${() => {
            if (
              running ||
              confirm(`Geplante Abwesenheit ${absence.name ? `„${absence.name}“ ` : ""}löschen?`)
            ) {
              if (card.absenceDraft?.id === absence.id) card.absenceDraft = null;
              void card.run(() => card.api.endAbsence(absence.id));
            }
          }}
        >
          ${running ? "Abwesenheit beenden" : "Löschen"}
        </button>
      </div>
    </div>`;
  });
  return html`<div class="upanel">
    <div class="uhead">
      <span class="h2">Geplante Abwesenheit</span>
      ${
        draft
          ? nothing
          : html`<button
              class="primary small"
              @click=${() => {
                newDraft(card);
              }}
            >
              + Abwesenheit planen
            </button>`
      }
    </div>
    ${
      rows.length
        ? rows
        : draft
          ? nothing
          : html`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`
    }
    ${draft ? renderEditor(card, draft) : nothing}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${renderSwitch(card, "absence_ends_on_return", "Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesend automatisch erkennen“.
    </div>
  </div>`;
}

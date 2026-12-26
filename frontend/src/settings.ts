/**
 * Settings dialog: presence, manual changes, preheating, notifications,
 * holidays, boost, room order and backup. Settings are written with
 * `heizplan.set_settings` (administrators only).
 */

import { html, nothing, type TemplateResult } from "lit";
import { renderBackup } from "./backup";
import type { HeizplanCard } from "./card";
import { CARD_VERSION } from "./version";
import {
  calendars,
  entitiesOnActionDevice,
  notifyActions,
  notifyEntities,
  outdoorSensors,
  persons,
  proximitySensors,
} from "./entities";
import { DIRECTIONS, fmt } from "./format";
import { icon } from "./components";
import { rowIndexAt } from "./drag";
import { moveInOrder, moveToIndex } from "./plan";
import {
  renderChoice,
  renderNumber,
  renderSelect,
  renderSwitch,
  setSetting,
} from "./settings-controls";
import { DAYS, dLabel, fromIso, isoDate } from "./time";
import type { CardState, Settings } from "./types";

const OVERRIDE_INFO: Record<string, string> = {
  next_slot: "bis nächstes Fenster",
  unlimited: "bis Reset",
};

function groupInfo(key: string, s: Settings, data: CardState): string {
  const order = data.order;
  const on = (v: boolean): string => (v ? "an" : "aus");
  switch (key) {
    case "abw":
      return `${on(s.presence_auto)} · ${s.away_delay_minutes} min`;
    case "man":
      return OVERRIDE_INFO[s.override_mode] ?? `${fmt(s.override_hours)} h`;
    case "pre":
      return s.preheat ? `an · ${fmt(s.preheat_km)} km` : "aus";
    case "win": {
      const parts = [
        s.window_notice ? "Fenster/Türen" : "",
        s.outage_notice ? "Ausfall" : "",
        data.heat_source && s.boiler_notice ? "Therme" : "",
      ].filter(Boolean);
      return parts.length ? parts.join(" · ") : "aus";
    }
    case "ft":
      return s.holidays ? `an · wie ${DAYS[s.holiday_weekday] ?? ""}` : "aus";
    case "boost":
      return `${s.boost_minutes} min`;
    case "bak":
      return s.backup ? "automatisch" : "manuell";
    case "ord":
      return order.length ? "eigene" : "alphabetisch";
    default:
      return "";
  }
}

function isOpen(card: HeizplanCard, key: string): boolean {
  card.groups[key] ??= card.width >= 600;
  return card.groups[key];
}

function group(
  card: HeizplanCard,
  data: CardState,
  key: string,
  title: string,
  body: TemplateResult,
): TemplateResult {
  const open = isOpen(card, key);
  return html`<div class="sgroup ${open ? "" : "closed"}">
    <button
      class="shead"
      aria-expanded=${open ? "true" : "false"}
      @click=${() => {
        card.groups[key] = !open;
        card.requestUpdate();
      }}
    >
      <span>${title}</span
      ><span class="sinfo">${groupInfo(key, card.settings ?? data.settings, data)}</span
      >${icon("chevron-down", "gchev")}
    </button>
    <div class="sbody">${body}</div>
  </div>`;
}

function presence(card: HeizplanCard, s: Settings): TemplateResult {
  const hass = card.hass;
  const all = hass ? persons(hass) : [];
  const selected = s.persons.filter((p) => all.includes(p));
  const counted = selected.length ? selected : all;
  const toggle = (p: string): void => {
    // the newest selection: two presses may come before the next render
    const stored = (card.settings?.persons ?? []).filter((x) => all.includes(x));
    const counted = stored.length ? stored : all;
    const next = counted.includes(p) ? counted.filter((x) => x !== p) : [...counted, p];
    if (!next.length) return; // at least one person
    setSetting(card, { persons: next.length === all.length ? [] : next }, true);
  };
  return html`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${renderSwitch(card, "presence_auto", "Abwesend automatisch erkennen")}
    </div>
    <div class="srow col ${s.presence_auto ? "" : "dim"}">
      <span>Zählt, wenn diese Personen weg sind <span class="sub">(● = zu Hause)</span></span>
      <div class="chips">
        ${
          all.length
            ? all.map((p) => {
                const on = counted.includes(p);
                return html`<button
                  class="chip person ${on ? "on" : ""}"
                  title=${on ? "zählt für „Abwesend“" : "wird ignoriert"}
                  ?disabled=${!card.isAdmin}
                  @click=${() => {
                    toggle(p);
                  }}
                >
                  <span class="pdot ${hass?.states[p]?.state === "home" ? "home" : ""}"></span>${
                    hass?.states[p]?.attributes.friendly_name ?? p
                  }
                </button>`;
              })
            : html`<span class="hint">Keine person-Entitäten gefunden</span>`
        }
      </div>
      ${selected.length ? nothing : html`<span class="sub">Alle Personen ausgewählt.</span>`}
    </div>
    <div class="srow ${s.presence_auto ? "" : "dim"}">
      <span>Abwesend nach</span>${renderNumber(card, "away_delay_minutes")}
    </div>
    <div class="srow col">
      <span>Wenn abwesend</span>${renderChoice(card, "away_mode", [
        ["away", "Preset Abwesend"],
        ["eco", "Preset Eco"],
        ["temperature", "Absenktemperatur"],
      ])}
    </div>
    ${
      s.away_mode === "temperature"
        ? html`<div class="srow">
            <span>Absenktemperatur</span>${renderNumber(card, "away_temperature")}
          </div>`
        : nothing
    }
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `;
}

function manual(card: HeizplanCard, s: Settings): TemplateResult {
  return html`
    <div class="srow col">
      <span>Gilt</span>${renderChoice(card, "override_mode", [
        ["next_slot", "Bis zum nächsten Zeitfenster"],
        ["duration", "Feste Dauer"],
        ["unlimited", "Bis zum Zurücksetzen"],
      ])}
    </div>
    ${
      s.override_mode === "duration"
        ? html`<div class="srow"><span>Dauer</span>${renderNumber(card, "override_hours")}</div>`
        : nothing
    }
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `;
}

function preheat(card: HeizplanCard, s: Settings): TemplateResult {
  const hass = card.hass;
  const sensors = hass ? proximitySensors(hass) : [];
  const options = sensors.map((e) => ({
    value: e,
    label: hass?.states[e]?.attributes.friendly_name ?? e,
  }));
  const sensor = hass?.states[s.preheat_sensor];
  // The backend detects the direction sensor of the chosen Proximity device.
  const direction = card.data?.preheat_direction_sensor ?? "";
  const dirState = hass?.states[direction]?.state;
  return html`
    <div class="srow">
      <span>Aktiv</span>${renderSwitch(card, "preheat", "Vorheizen bei Heimkehr")}
    </div>
    ${
      s.presence_auto
        ? nothing
        : html`<div class="sub warnt">Wirkt nur mit „Abwesend automatisch erkennen“.</div>`
    }
    <div class="srow col ${s.preheat ? "" : "dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${renderSelect(card, "preheat_sensor", options, "– bitte wählen –")}
      ${
        sensor
          ? html`<span class="sub"
              >Nächste Person: ${sensor.state} ${sensor.attributes.unit_of_measurement ?? ""} ·
              ${DIRECTIONS[dirState ?? ""] ?? dirState ?? "–"}</span
            >`
          : sensors.length
            ? nothing
            : html`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`
      }
      ${direction ? html`<span class="sub">Richtung: <code>${direction}</code></span>` : nothing}
    </div>
    <div class="srow ${s.preheat ? "" : "dim"}">
      <span>Heizen ab</span>${renderNumber(card, "preheat_km")}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `;
}

/** `boiler`: a heat source is set up */
function notifications(card: HeizplanCard, s: Settings, boiler: boolean): TemplateResult {
  const hass = card.hass;
  const entities = hass ? notifyEntities(hass) : [];
  const outdoor = hass ? outdoorSensors(hass) : [];
  const outdoorState = hass?.states[s.outdoor_sensor];
  const outdoorValue = outdoorState
    ? s.outdoor_sensor.startsWith("weather.")
      ? outdoorState.attributes.temperature
      : outdoorState.state
    : undefined;
  const samePhone = hass ? entitiesOnActionDevice(hass, s.notify_action, s.notify_entities) : [];
  return html`
    <div class="sub">
      Aktion: Nachricht mit Tasten, wird zurückgezogen. Entitäten: einfache Nachricht, z. B. für
      Telegram/E-Mail.
    </div>
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${renderSelect(card, "notify_action", hass ? notifyActions(hass) : [], "– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${
          entities.length
            ? entities.map((o) => {
                const on = s.notify_entities.includes(o.value);
                return html`<button
                  class="chip ${on ? "on" : ""}"
                  ?disabled=${!card.isAdmin}
                  @click=${() => {
                    const chosen = card.settings?.notify_entities ?? [];
                    const next = chosen.includes(o.value)
                      ? chosen.filter((e) => e !== o.value)
                      : [...chosen, o.value];
                    setSetting(card, { notify_entities: next }, true);
                  }}
                >
                  ${o.label}
                </button>`;
              })
            : html`<span class="hint">Keine notify-Entitäten gefunden</span>`
        }
      </div>
      ${
        samePhone.length
          ? html`<span class="sub warnt" role="alert"
              >${icon("alert")}
              ${entities
                .filter((o) => samePhone.includes(o.value))
                .map((o) => o.label)
                .join(", ")}
              gehört zum selben Telefon wie die Aktion. Dorthin sendet Heizplan nur die Aktion,
              damit nichts doppelt ankommt.</span
            >`
          : nothing
      }
    </div>
    <div class="sub2">${icon("window-open-variant")} Fenster und Türen offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster oder offener Tür</span
      >${renderSwitch(card, "window_notice", "Hinweis bei offenem Fenster oder offener Tür")}
    </div>
    <div class="srow ${s.window_notice ? "" : "dim"}">
      <span>Hinweis nach</span>${renderNumber(card, "window_minutes")}
    </div>
    <div class="srow ${s.window_notice ? "" : "dim"}">
      <span>Taste „Erinnern“ nach</span>${renderNumber(card, "window_snooze_minutes")}
    </div>
    <div class="srow col ${s.window_notice ? "" : "dim"}">
      <span>Außentemperatur</span
      >${renderSelect(card, "outdoor_sensor", outdoor, "keine – immer melden")}
      ${outdoorValue !== undefined ? html`<span class="sub">aktuell ${fmt(Number(outdoorValue))} °C</span>` : nothing}
    </div>
    ${
      s.outdoor_sensor
        ? html`<div class="srow ${s.window_notice ? "" : "dim"}">
            <span>Nur melden unter</span>${renderNumber(card, "window_outdoor_max")}
          </div>`
        : nothing
    }
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster oder die Tür zu ist.
    </div>
    <div class="sub2">${icon("alert")} Thermostat offline</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${renderSwitch(card, "outage_notice", "Warnung bei Ausfall")}
    </div>
    <div class="srow ${s.outage_notice ? "" : "dim"}">
      <span>Warnen nach</span>${renderNumber(card, "outage_minutes")}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
    ${
      // an older backend does not know the setting
      boiler && (s as Partial<Settings>).boiler_notice !== undefined
        ? html`<div class="sub2">${icon("fire")} Therme</div>
            <div class="srow">
              <span>Warnungen der Therme</span
              >${renderSwitch(card, "boiler_notice", "Warnungen der Therme")}
            </div>
            <div class="sub">
              Meldet eine Störung, zu niedrigen Wasserdruck, eine Überhitzung und wenn Heizplan im
              Modus „Aktiv“ nichts senden kann.
            </div>`
        : nothing
    }
  `;
}

function holidays(card: HeizplanCard, data: CardState): TemplateResult {
  const s = card.settings ?? data.settings;
  const options = card.hass ? calendars(card.hass) : [];
  const today = isoDate(card.now);
  const next = Object.entries(data.holidays)
    .filter(([d]) => d >= today)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, 4)
    .map(([d, name]) => `${dLabel(fromIso(d), card.now)} ${name}`)
    .join(" · ");
  return html`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${renderSwitch(card, "holidays", "Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${s.holidays ? "" : "dim"}">
      <span>Kalender</span>${renderSelect(card, "holiday_calendar", options, "– bitte wählen –")}
      ${
        options.length
          ? nothing
          : html`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`
      }
    </div>
    <div class="srow col ${s.holidays ? "" : "dim"}">
      <span>Feiertage nutzen den Plan von</span>${renderChoice(card, "holiday_weekday", [
        [5, "Samstag"],
        [6, "Sonntag"],
      ])}
    </div>
    ${next ? html`<div class="sub">Nächste: ${next}</div>` : nothing}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `;
}

function boost(card: HeizplanCard): TemplateResult {
  return html`
    <div class="srow"><span>Dauer</span>${renderNumber(card, "boost_minutes")}</div>
    <div class="srow"><span>Temperatur</span>${renderNumber(card, "boost_temperature")}</div>
    <div class="sub">
      Nutzt das Boost-Preset von Better Thermostat, falls vorhanden – sonst diese Temperatur. Danach
      gilt automatisch wieder der Plan.
    </div>
  `;
}

function order(card: HeizplanCard, data: CardState): TemplateResult {
  if (Array.isArray(card.config.entities)) {
    return html`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;
  }
  const drag = card.orderDrag;
  const list = drag?.list ?? card.entities;
  const move = (e: string, delta: number): void => void card.setOrder(moveInOrder(list, e, delta));
  const onPointerDown = (ev: PointerEvent, entityId: string): void => {
    const handle = ev.currentTarget as HTMLElement;
    const container = handle.closest(".olist");
    if (!container || (ev.pointerType === "mouse" && ev.button !== 0)) return;
    ev.preventDefault();
    handle.setPointerCapture(ev.pointerId);
    const original = [...list];
    card.orderDrag = { entityId, list: original };
    card.requestUpdate();
    const onMove = (m: PointerEvent): void => {
      const rows = [...container.querySelectorAll<HTMLElement>(".orow")];
      const centers = rows.map((r) => {
        const box = r.getBoundingClientRect();
        return box.top + box.height / 2;
      });
      const next = moveToIndex(
        card.orderDrag?.list ?? original,
        entityId,
        rowIndexAt(m.clientY, centers),
      );
      if (card.orderDrag && next.some((e, i) => e !== card.orderDrag?.list[i])) {
        card.orderDrag = { entityId, list: next };
        card.requestUpdate();
      }
    };
    const end = (): void => {
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      handle.removeEventListener("lostpointercapture", end);
      if (!card.orderDrag) return;
      const result = card.orderDrag.list;
      card.orderDrag = null;
      if (result.some((e, i) => e !== original[i])) void card.setOrder(result);
      else card.requestUpdate();
    };
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
    handle.addEventListener("lostpointercapture", end);
  };
  return html`<div class="olist" role="list">
      ${list.map(
        (e, i) =>
          html`<div
            class="orow ${drag?.entityId === e ? "lift" : ""}"
            role="listitem"
            data-entity=${e}
          >
            <button
              class="ohandle"
              aria-label="${card.name(e)} verschieben (Pfeiltasten oder ziehen)"
              aria-keyshortcuts="ArrowUp ArrowDown"
              @pointerdown=${(ev: PointerEvent) => {
                onPointerDown(ev, e);
              }}
              @keydown=${(ev: KeyboardEvent) => {
                const delta = ev.key === "ArrowUp" ? -1 : ev.key === "ArrowDown" ? 1 : 0;
                if (!delta) return;
                ev.preventDefault();
                move(e, delta);
              }}
            >
              ${icon("drag")}
            </button>
            <span class="oname">${card.name(e)}</span>
            ${drag?.entityId === e ? html`<span class="sub">wird verschoben …</span>` : nothing}
            <span class="oact">
              <button
                class="icon"
                title="nach oben"
                aria-label="nach oben"
                ?disabled=${i === 0}
                @click=${() => {
                  move(e, -1);
                }}
              >
                ${icon("arrow-up")}
              </button>
              <button
                class="icon"
                title="nach unten"
                aria-label="nach unten"
                ?disabled=${i === list.length - 1}
                @click=${() => {
                  move(e, 1);
                }}
              >
                ${icon("arrow-down")}
              </button>
            </span>
          </div>`,
      )}
    </div>
    <div class="chips">
      <button class="ghost" ?disabled=${!data.order.length} @click=${() => void card.setOrder([])}>
        Alphabetisch sortieren
      </button>
    </div>
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`;
}

export function renderSettings(card: HeizplanCard, data: CardState): TemplateResult {
  const s = card.settings ?? data.settings;
  return html`<div class="settings">
    ${
      card.isAdmin
        ? nothing
        : html`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`
    }
    ${group(card, data, "abw", "Abwesend", presence(card, s))}
    ${group(card, data, "man", "Manuelle Änderungen", manual(card, s))}
    ${group(card, data, "pre", "Vorheizen bei Heimkehr", preheat(card, s))}
    ${group(card, data, "win", "Benachrichtigungen", notifications(card, s, !!data.heat_source))}
    ${group(card, data, "ft", "Feiertage", holidays(card, data))}
    ${group(card, data, "boost", "Boost", boost(card))}
    ${group(card, data, "ord", "Reihenfolge der Räume", order(card, data))}
    ${group(card, data, "bak", "Sicherung", renderBackup(card, data, s))}
    <div class="wide sdone">
      <span class="sub ver">heizplan-card ${CARD_VERSION} · Integration ${data.version}</span>
      <button
        class="btn primary"
        @click=${() => {
          card.showSettings = false;
          card.requestUpdate();
        }}
      >
        ${icon("check")}Fertig
      </button>
    </div>
  </div>`;
}

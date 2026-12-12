/**
 * Settings dialog: presence, manual changes, preheating, notifications,
 * holidays, boost, room order and backup. Settings are written with
 * `heizplan.set_settings` (administrators only).
 */

import { html, nothing, type TemplateResult } from "lit";
import { errorText } from "./api";
import { parseImport } from "./backup";
import type { HeizplanCard } from "./card";
import {
  calendars,
  directionSensorFor,
  fileTargets,
  notifyActions,
  notifyEntities,
  outdoorSensors,
  persons,
  proximitySensors,
} from "./entities";
import { DIRECTIONS, fmt } from "./format";
import { moveInOrder } from "./plan";
import {
  renderChoice,
  renderNumber,
  renderSelect,
  renderSwitch,
  setSetting,
} from "./settings-controls";
import { DAYS, dLabel, dShort, fromIso, hhmmOf, isoDate, toHA } from "./time";
import type { CardState, Settings } from "./types";

const OVERRIDE_INFO: Record<string, string> = {
  next_slot: "bis nächstes Fenster",
  unlimited: "bis Reset",
};

function groupInfo(key: string, s: Settings, order: readonly string[]): string {
  const on = (v: boolean): string => (v ? "an" : "aus");
  switch (key) {
    case "abw":
      return `${on(s.presence_auto)} · ${s.away_delay_minutes} min`;
    case "man":
      return OVERRIDE_INFO[s.override_mode] ?? `${fmt(s.override_hours)} h`;
    case "pre":
      return s.preheat ? `an · ${fmt(s.preheat_km)} km` : "aus";
    case "win": {
      const parts = [s.window_notice ? "Fenster" : "", s.outage_notice ? "Ausfall" : ""].filter(
        Boolean,
      );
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
      <span>${title}</span><span class="sinfo">${groupInfo(key, data.settings, data.order)}</span
      ><span class="gchev">▾</span>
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
    const next = counted.includes(p) ? counted.filter((x) => x !== p) : [...counted, p];
    if (!next.length) return; // at least one person
    setSetting(card, { persons: next.length === all.length ? [] : next });
  };
  return html`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${renderSwitch(card, "presence_auto", "Abwesenheit automatisch erkennen")}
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
                  title=${on ? "zählt für Abwesenheit" : "wird ignoriert"}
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
      <span>Abwesend nach</span>${renderNumber(card, "away_delay_minutes", "min", 5, 0, 240)}
    </div>
    <div class="srow col">
      <span>Bei Abwesenheit</span>${renderChoice(card, "away_mode", [
        ["away", "Preset Abwesend"],
        ["eco", "Preset Eco"],
        ["temperature", "Absenktemperatur"],
      ])}
    </div>
    ${
      s.away_mode === "temperature"
        ? html`<div class="srow">
            <span>Absenktemperatur</span>${renderNumber(card, "away_temperature", "°C", 0.5, 5, 22)}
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
        ? html`<div class="srow">
            <span>Dauer</span>${renderNumber(card, "override_hours", "h", 0.5, 0.5, 48)}
          </div>`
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
  const direction = s.preheat_sensor
    ? s.preheat_direction_sensor || (hass ? directionSensorFor(hass, s.preheat_sensor) : "")
    : "";
  const dirState = hass?.states[direction]?.state;
  return html`
    <div class="srow">
      <span>Aktiv</span>${renderSwitch(card, "preheat", "Vorheizen bei Heimkehr")}
    </div>
    ${
      s.presence_auto
        ? nothing
        : html`<div class="sub warnt">Wirkt nur mit „Abwesenheit automatisch erkennen“.</div>`
    }
    <div class="srow col ${s.preheat ? "" : "dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${renderSelect(card, "preheat_sensor", options, "– bitte wählen –", (value) => {
        setSetting(card, {
          preheat_sensor: value,
          preheat_direction_sensor: value && hass ? directionSensorFor(hass, value) : "",
        });
      })}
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
      <span>Heizen ab</span>${renderNumber(card, "preheat_km", "km", 0.5, 0.5, 50)}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `;
}

function notifications(card: HeizplanCard, s: Settings): TemplateResult {
  const hass = card.hass;
  const entities = hass ? notifyEntities(hass) : [];
  const outdoor = hass ? outdoorSensors(hass) : [];
  const outdoorState = hass?.states[s.outdoor_sensor];
  const outdoorValue = outdoorState
    ? s.outdoor_sensor.startsWith("weather.")
      ? outdoorState.attributes.temperature
      : outdoorState.state
    : undefined;
  return html`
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
                    setSetting(card, {
                      notify_entities: on
                        ? s.notify_entities.filter((e) => e !== o.value)
                        : [...s.notify_entities, o.value],
                    });
                  }}
                >
                  ${o.label}
                </button>`;
              })
            : html`<span class="hint">Keine notify-Entitäten gefunden</span>`
        }
      </div>
    </div>
    <div class="sub2">🪟 Fenster offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster</span
      >${renderSwitch(card, "window_notice", "Hinweis bei offenem Fenster")}
    </div>
    <div class="srow ${s.window_notice ? "" : "dim"}">
      <span>Hinweis nach</span>${renderNumber(card, "window_minutes", "min", 1, 1, 120)}
    </div>
    <div class="srow ${s.window_notice ? "" : "dim"}">
      <span>Taste „Erinnern“ nach</span
      >${renderNumber(card, "window_snooze_minutes", "min", 5, 5, 120)}
    </div>
    <div class="srow col ${s.window_notice ? "" : "dim"}">
      <span>Außentemperatur</span
      >${renderSelect(card, "outdoor_sensor", outdoor, "keine – immer melden")}
      ${outdoorValue !== undefined ? html`<span class="sub">aktuell ${fmt(Number(outdoorValue))} °C</span>` : nothing}
    </div>
    ${
      s.outdoor_sensor
        ? html`<div class="srow ${s.window_notice ? "" : "dim"}">
            <span>Nur melden unter</span
            >${renderNumber(card, "window_outdoor_max", "°C", 1, -20, 30)}
          </div>`
        : nothing
    }
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster zu ist.
    </div>
    <div class="sub2">⚠ Thermostat nicht erreichbar</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${renderSwitch(card, "outage_notice", "Warnung bei Ausfall")}
    </div>
    <div class="srow ${s.outage_notice ? "" : "dim"}">
      <span>Warnen nach</span>${renderNumber(card, "outage_minutes", "min", 15, 15, 720)}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
  `;
}

function holidays(card: HeizplanCard, data: CardState): TemplateResult {
  const s = data.settings;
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
    <div class="srow">
      <span>Dauer</span>${renderNumber(card, "boost_minutes", "min", 5, 5, 180)}
    </div>
    <div class="srow">
      <span>Temperatur</span>${renderNumber(card, "boost_temperature", "°C", 0.5, 15, 30)}
    </div>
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
  const list = card.entities;
  const move = (e: string, delta: number | "top"): void =>
    void card.setOrder(moveInOrder(list, e, delta));
  return html`<div class="olist">
      ${list.map(
        (e, i) =>
          html`<div class="orow">
            <span class="onr">${i + 1}</span><span class="oname">${card.name(e)}</span>
            <button
              class="icon"
              title="ganz nach oben"
              aria-label="ganz nach oben"
              ?disabled=${i === 0}
              @click=${() => {
                move(e, "top");
              }}
            >
              ⤒
            </button>
            <button
              class="icon"
              title="nach oben"
              aria-label="nach oben"
              ?disabled=${i === 0}
              @click=${() => {
                move(e, -1);
              }}
            >
              ↑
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
              ↓
            </button>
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

/* ---------- backup ---------- */

async function exportFile(card: HeizplanCard, copy: boolean): Promise<void> {
  try {
    const data = await card.api.exportData();
    const text = JSON.stringify(data, null, copy ? undefined : 2);
    if (copy) {
      try {
        await navigator.clipboard.writeText(text);
        card.info = "Sicherung in die Zwischenablage kopiert.";
      } catch {
        card.showPaste = true;
        card.pasteText = text;
        card.info = "Kopieren nicht erlaubt – Text unten markieren und kopieren.";
      }
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      a.download = `heizplan-sicherung-${isoDate(card.now)}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 1000);
      card.info = "Sicherung exportiert.";
    }
  } catch (err) {
    card.error = `Export fehlgeschlagen: ${errorText(err)}`;
  }
  card.requestUpdate();
}

function prepareImport(card: HeizplanCard, text: string): void {
  card.importPreview = parseImport(text);
  card.importSettings = true;
  card.error = card.importPreview ? null : "Keine gültige Heizplan-Sicherung gefunden.";
  card.requestUpdate();
}

async function doImport(card: HeizplanCard): Promise<void> {
  const preview = card.importPreview;
  if (!preview) return;
  card.importing = true;
  card.requestUpdate();
  try {
    const result = await card.api.importData(preview.payload, card.importSettings);
    card.info = `${result.rooms} Pläne wiederhergestellt${result.warnings.length ? ` (${result.warnings.join("; ")})` : ""}.`;
    card.importPreview = null;
    card.drafts = {};
  } catch (err) {
    card.error = `Import fehlgeschlagen: ${errorText(err)}`;
  }
  card.importing = false;
  card.requestUpdate();
}

const BACKUP_DIR = "/config/heizplan_backup";
const BACKUP_PATH = `${BACKUP_DIR}/heizplan_sicherung.log`;

async function backupNow(card: HeizplanCard): Promise<void> {
  try {
    const rooms = await card.api.backup();
    card.info = `${rooms} Pläne in die Sicherungsdatei geschrieben.`;
  } catch (err) {
    card.error = `Sichern fehlgeschlagen: ${errorText(err)}`;
  }
  card.requestUpdate();
}

async function copyBackupPath(card: HeizplanCard): Promise<void> {
  try {
    await navigator.clipboard.writeText(BACKUP_PATH);
    card.info = "Pfad kopiert.";
  } catch {
    card.info = `Kopieren nicht erlaubt – Pfad: ${BACKUP_PATH}`;
  }
  card.requestUpdate();
}

function addFileIntegration(): void {
  history.pushState(null, "", "/config/integrations/dashboard/add?domain=file");
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
}

/** One-time set-up of the backup file (File integration); shown while no target exists. */
function backupGuide(card: HeizplanCard): TemplateResult {
  return html`<div class="setup">
    <b>Noch keine Sicherungsdatei eingerichtet.</b> So geht's (einmalig):
    <ol>
      <li>
        In <code>configuration.yaml</code> unter <code>homeassistant:</code> eintragen (eigener
        Ordner, nie unter <code>/config/www</code>) und Home Assistant
        <b>neu starten</b>:<br /><code
          >allowlist_external_dirs:<br />&nbsp;&nbsp;- ${BACKUP_DIR}</code
        >
      </li>
      <li>
        Integration <b>„File“</b> hinzufügen → <b>„Einrichten eines Benachrichtigungsdienstes“</b>
      </li>
      <li>
        Dateipfad: <code>${BACKUP_PATH}</code>
        <button class="link" @click=${() => void copyBackupPath(card)}>kopieren</button> ·
        Zeitstempel <b>aus</b>
      </li>
      <li>Hierher zurück – die Datei erscheint dann zur Auswahl.</li>
    </ol>
    ${
      card.isAdmin
        ? html`<button class="primary small" @click=${addFileIntegration}>
            File-Integration hinzufügen
          </button>`
        : nothing
    }
    <div class="sub">
      Meldung „Zugriff auf den Dateipfad ist nicht zulässig“? Dann fehlt Schritt 1 oder der Neustart
      danach.
    </div>
  </div>`;
}

function lastBackup(iso: string | null): string {
  if (!iso) return "noch keine seit dem Start";
  const d = toHA(iso);
  return Number.isNaN(d.getTime()) ? iso : `${dShort(d)}${d.getFullYear()} ${hhmmOf(iso)}`;
}

function backup(card: HeizplanCard, data: CardState, s: Settings): TemplateResult {
  const preview = card.importPreview;
  const known = new Set(card.entities);
  const targets = card.hass ? fileTargets(card.hass) : [];
  let time = "";
  if (preview?.time) {
    const d = toHA(preview.time);
    time = Number.isNaN(d.getTime())
      ? preview.time
      : ` vom ${dShort(d)}${d.getFullYear()} ${hhmmOf(preview.time)}`;
  }
  return html`
    <div class="chips">
      <button class="chip" @click=${() => void exportFile(card, false)}>⬇ Exportieren</button>
      <button class="chip" @click=${() => void exportFile(card, true)}>⧉ Kopieren</button>
      ${
        card.isAdmin
          ? html`<label class="chip filebtn"
              >⬆ Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${(e: Event) => {
                  const el = e.target as HTMLInputElement;
                  const file = el.files?.[0];
                  el.value = "";
                  if (file)
                    void file.text().then((t) => {
                      prepareImport(card, t);
                    });
                }}
            /></label>`
          : nothing
      }
    </div>
    ${
      card.isAdmin
        ? html`<details ?open=${card.showPaste}>
            <summary class="sub">Text einfügen statt Datei</summary>
            <textarea
              class="paste"
              rows="3"
              placeholder="Export, Sicherungs-JSON oder Inhalt der Sicherungsdatei"
              .value=${card.pasteText}
              @input=${(e: Event) => {
                card.pasteText = (e.target as HTMLTextAreaElement).value;
              }}
            ></textarea>
            <button
              class="ghost"
              @click=${() => {
                prepareImport(card, card.pasteText);
              }}
            >
              Prüfen
            </button>
          </details>`
        : nothing
    }
    ${
      preview
        ? html`<div class="imp">
            <div><b>${preview.rooms.length} Pläne</b>${time}</div>
            <div class="chips">
              ${preview.rooms.map(
                (e) =>
                  html`<span
                    class="chip ${known.has(e) ? "" : "missing"}"
                    title=${known.has(e) ? "" : "Thermostat aktuell nicht gefunden – wird trotzdem übernommen"}
                    >${known.has(e) ? card.name(e) : e}</span
                  >`,
              )}
            </div>
            <div class="sub">
              Ersetzt alle Pläne, Ausnahmen und
              Abwesenheiten${card.importSettings ? " und die Einstellungen" : ""} durch die
              Sicherung.
            </div>
            <label class="srow">
              <span>Einstellungen ebenfalls übernehmen</span>
              <button
                class="switch ${card.importSettings ? "on" : ""}"
                role="switch"
                aria-checked=${card.importSettings ? "true" : "false"}
                aria-label="Einstellungen ebenfalls übernehmen"
                @click=${() => {
                  card.importSettings = !card.importSettings;
                  card.requestUpdate();
                }}
              >
                <span></span>
              </button>
            </label>
            <div class="chips">
              <button
                class="primary small"
                ?disabled=${card.importing}
                @click=${() => void doImport(card)}
              >
                ${card.importing ? "Stelle wieder her …" : "Wiederherstellen"}
              </button>
              <button
                class="ghost"
                @click=${() => {
                  card.importPreview = null;
                  card.requestUpdate();
                }}
              >
                Abbrechen
              </button>
            </div>
          </div>`
        : nothing
    }
    <div class="srow">
      <span>Automatisch in Datei sichern</span
      >${renderSwitch(card, "backup", "Automatisch in Datei sichern")}
    </div>
    ${
      targets.length
        ? html`<div class="srow col ${s.backup ? "" : "dim"}">
            <span>Sicherungsdatei (File-Benachrichtigung)</span>
            ${renderSelect(card, "backup_target", targets, "– bitte wählen –")}
          </div>`
        : backupGuide(card)
    }
    <div class="srow ${s.backup_target ? "" : "dim"}">
      <span class="sub">Letzte: ${lastBackup(data.backup_last)}</span>
      <button
        class="ghost"
        ?disabled=${!card.isAdmin || !s.backup_target || data.mode !== "control"}
        title=${data.mode === "control" ? "" : "Im Beobachtungsmodus sichert das YAML-Paket."}
        @click=${() => void backupNow(card)}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      ${
        data.mode !== "control"
          ? "Im Beobachtungsmodus sichert das YAML-Paket. "
          : s.backup
            ? "Sichert 2 Minuten nach jeder Änderung und täglich um 03:17 Uhr (inkl. Einstellungen). "
            : ""
      }Wiederherstellen:
      Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `;
}

export function renderSettings(card: HeizplanCard, data: CardState): TemplateResult {
  const s = data.settings;
  return html`<div class="settings">
    ${
      card.isAdmin
        ? nothing
        : html`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`
    }
    ${group(card, data, "abw", "Abwesenheit", presence(card, s))}
    ${group(card, data, "man", "Manuelle Änderungen", manual(card, s))}
    ${group(card, data, "pre", "Vorheizen bei Heimkehr", preheat(card, s))}
    ${group(card, data, "win", "Benachrichtigungen", notifications(card, s))}
    ${group(card, data, "ft", "Feiertage", holidays(card, data))}
    ${group(card, data, "boost", "Boost 🚀", boost(card))}
    ${group(card, data, "ord", "Reihenfolge der Räume", order(card, data))}
    ${group(card, data, "bak", "Sicherung", backup(card, data, s))}
  </div>`;
}

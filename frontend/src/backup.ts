/**
 * Backup section of the settings dialog: export, import with preview, the
 * automatic backup file and its set-up guide. Reading a backup for the preview
 * accepts an export of the integration (`heizplan.export`) or the content of
 * its backup file (one JSON line per backup, the newest last). The integration
 * validates again.
 */

import { html, nothing, type TemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import { errorText } from "./api";
import type { HeizplanCard } from "./card";
import { icon } from "./components";
import { fileTargets } from "./entities";
import { renderSelect, renderSwitch } from "./settings-controls";
import { dShort, hhmmOf, isoDate, toHA } from "./time";
import type { CardState, Settings } from "./types";

export interface ImportPreview {
  rooms: string[];
  /** the export to import */
  data: Record<string, unknown>;
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function roomsOf(o: Record<string, unknown>): string[] | null {
  const inner = "version" in o && isObject(o.data) ? o.data : o;
  return isObject(inner.rooms) ? Object.keys(inner.rooms) : null;
}

function tryParse(text: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(text);
    return isObject(value) ? value : null;
  } catch {
    return null;
  }
}

function preview(o: Record<string, unknown> | null): ImportPreview | null {
  const rooms = o ? roomsOf(o) : null;
  return o && rooms ? { rooms, data: o } : null;
}

export function parseImport(text: string): ImportPreview | null {
  const whole = preview(tryParse(text.trim()));
  if (whole) return whole;
  // backup file: the newest valid line wins
  for (const line of text.split(/\r?\n/).reverse()) {
    const start = line.indexOf("{");
    if (start < 0) continue;
    const found = preview(tryParse(line.slice(start)));
    if (found) return found;
  }
  return null;
}

/* ---------- view ---------- */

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
    const result = await card.api.importData(preview.data, card.importSettings);
    card.info = `${result.rooms} Pläne wiederhergestellt.`;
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
  return html`<details class="setup">
    <summary>
      <b>Noch keine Sicherungsdatei eingerichtet.</b> Anleitung zum einmaligen Einrichten
    </summary>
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
  </details>`;
}

function lastBackup(iso: string | null): string {
  if (!iso) return "noch keine seit dem Start";
  const d = toHA(iso);
  return Number.isNaN(d.getTime()) ? iso : `${dShort(d)}${d.getFullYear()} ${hhmmOf(iso)}`;
}

export function renderBackup(card: HeizplanCard, data: CardState, s: Settings): TemplateResult {
  const preview = card.importPreview;
  const known = new Set(card.entities);
  const targets = card.hass ? fileTargets(card.hass) : [];
  return html`
    <div class="chips">
      <button class="chip" @click=${() => void exportFile(card, false)}>
        ${icon("download")}Exportieren
      </button>
      <button class="chip" @click=${() => void exportFile(card, true)}>
        ${icon("content-copy")}Kopieren
      </button>
      ${
        card.isAdmin
          ? html`<label class="chip filebtn"
              >${icon("upload")}Importieren<input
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
              placeholder="Export oder Inhalt der Sicherungsdatei"
              .value=${live(card.pasteText)}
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
            <div><b>${preview.rooms.length} Pläne</b></div>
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
              Ersetzt alle Pläne, Ausnahmen und geplanten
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
        ?disabled=${!card.isAdmin || !s.backup_target}
        @click=${() => void backupNow(card)}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      ${
        s.backup
          ? "Sichert 2 Minuten nach jeder Änderung und täglich um 03:17 Uhr (inkl. Einstellungen). "
          : ""
      }Wiederherstellen:
      Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `;
}

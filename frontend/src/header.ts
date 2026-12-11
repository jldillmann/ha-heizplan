/** Top bar (title, absences, settings, away, master switch) and the alerts below it. */

import { html, nothing, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { runningAbsence, upcomingAbsences } from "./plan";
import { sinceLabel, stampLabel } from "./time";
import type { CardState } from "./types";

export function renderTop(card: HeizplanCard): TemplateResult {
  const data = card.data;
  const now = card.now;
  const upcoming = data ? upcomingAbsences(data.absences, now) : [];
  const running = data ? runningAbsence(data.absences, now) : null;
  const activeSwitch = data?.entities.active;
  const awaySwitch = data?.entities.away;
  return html`<div class="top">
    <div class="h1">${card.config.title}</div>
    <div class="topctl">
      ${
        data
          ? html`<button
                class="icon gear suit ${card.showAbsences ? "on" : ""} ${running ? "active" : ""}"
                title="Abwesenheit planen"
                aria-label="Abwesenheit planen"
                @click=${() => {
                  card.showAbsences = !card.showAbsences;
                  card.requestUpdate();
                }}
              >
                🧳${upcoming.length ? html`<span class="cnt">${upcoming.length}</span>` : nothing}
              </button>
              <button
                class="icon gear ${card.showSettings ? "on" : ""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${() => {
                  card.showSettings = !card.showSettings;
                  card.requestUpdate();
                }}
              >
                ⚙
              </button>`
          : nothing
      }
      ${
        data && awaySwitch
          ? html`<button
              class="pill ${data.away ? "on away" : ""}"
              title="Abwesenheit manuell umschalten"
              aria-label="Abwesend"
              aria-pressed=${data.away ? "true" : "false"}
              @click=${() => void card.run(() => card.api.toggle(awaySwitch))}
            >
              ${data.away ? "🚪 Abwesend" : "🏠 Zuhause"}
            </button>`
          : nothing
      }
      ${
        data && activeSwitch
          ? html`<button
              class="switch big-switch ${data.active ? "on" : ""}"
              role="switch"
              aria-checked=${data.active ? "true" : "false"}
              aria-label="Heizplan aktiv"
              title="Heizplan global ${data.active ? "aus" : "ein"}schalten"
              @click=${() => void card.run(() => card.api.toggle(activeSwitch))}
            >
              <span></span>
            </button>`
          : nothing
      }
    </div>
  </div>`;
}

function closable(text: string, onClose: () => void, kind = ""): TemplateResult {
  return html`<div class="alert ${kind}">
    <span>${text}</span>
    <button class="icon" aria-label="Schließen" @click=${onClose}>✕</button>
  </div>`;
}

const AWAY_SOURCES: Record<string, string> = {
  manual: "von Hand gesetzt",
  presence: "automatisch erkannt",
  preheat: "Vorheizen beendet",
};

/** "Niemand zu Hause (automatisch erkannt, seit 08:15)" */
export function awayText(data: CardState, now: Date): string {
  const parts = [
    data.away_source ? (AWAY_SOURCES[data.away_source] ?? data.away_source) : "",
    data.away_since ? `seit ${sinceLabel(data.away_since, now)}` : "",
  ].filter(Boolean);
  return `Niemand zu Hause${parts.length ? ` (${parts.join(", ")})` : ""}`;
}

export function renderAlerts(card: HeizplanCard, data: CardState): TemplateResult {
  const now = card.now;
  // reported by the integration (with since); thermostats not shown by the card count too
  const offline = Object.keys(data.thermostats_offline);
  const running = runningAbsence(data.absences, now);
  return html`
    ${card.connectionError ? html`<div class="alert">${card.connectionError}</div>` : nothing}
    ${
      data.mode === "observe"
        ? html`<div class="alert info">
            Beobachtungsmodus: Heizplan berechnet die Vorgaben nur, das YAML-Paket steuert die
            Thermostate. Umschalten in den Optionen der Integration.
          </div>`
        : nothing
    }
    ${
      data.legacy_blocking
        ? html`<div class="alert">
            ⚠ Die Automation des YAML-Pakets ist noch eingeschaltet – Heizplan setzt keine
            Thermostate, bis sie aus ist.
          </div>`
        : nothing
    }
    ${
      card.info
        ? closable(
            card.info,
            () => {
              card.info = null;
              card.requestUpdate();
            },
            "ok",
          )
        : nothing
    }
    ${
      card.error
        ? closable(card.error, () => {
            card.error = null;
            card.requestUpdate();
          })
        : nothing
    }
    ${
      offline.length
        ? html`<div class="alert">
            <span
              >⚠ Nicht erreichbar:
              ${offline.map(
                (e, i) =>
                  html`${i ? ", " : ""}<b>${card.name(e)}</b> (seit
                    ${sinceLabel(data.thermostats_offline[e] ?? "", now)})`,
              )}
              – Batterie/Funk prüfen. Der Plan wird nachgeholt, sobald das Thermostat wieder da
              ist.</span
            >
          </div>`
        : nothing
    }
    ${
      data.orphaned.length
        ? html`<div class="alert">
            ⚠ Thermostat fehlt: ${data.orphaned.join(", ")} – siehe Reparaturen in den
            Einstellungen.
          </div>`
        : nothing
    }
    ${
      !data.active
        ? html`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`
        : nothing
    }
    ${
      running
        ? html`<div class="alert info">
            <span
              >🧳 Geplante Abwesenheit${running.name ? ` „${running.name}“` : ""} bis
              ${stampLabel(running.end)} – Räume mit Plan auf Abwesenheitstemperatur.</span
            >
            <button
              class="ghost"
              @click=${() => void card.run(() => card.api.endAbsence(running.id))}
            >
              Jetzt beenden
            </button>
          </div>`
        : nothing
    }
    ${
      data.away && !running
        ? html`<div class="alert info">
            ${awayText(data, now)} – alle Räume mit Plan sind abgesenkt. Sobald jemand
            heimkommt${data.settings.preheat ? " oder sich nähert" : ""}, gilt wieder der Plan.
          </div>`
        : nothing
    }
    ${
      !data.away && data.away_due
        ? html`<div class="alert info">
            Niemand zu Hause – ab ${sinceLabel(data.away_due, now)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`
        : nothing
    }
  `;
}

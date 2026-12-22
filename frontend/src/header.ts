/** Top bar (title, absences, settings, away, master switch) and the alerts below it. */

import { html, nothing, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { icon, renderSwitch } from "./components";
import { renderOffline } from "./notices";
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
  // without any room there is nothing to switch: only the settings stay
  const hasRooms = card.entities.length > 0;
  return html`<div class="top">
    <div class="h1">${card.config.title}</div>
    <div class="topctl">
      ${
        data
          ? html`${
                hasRooms
                  ? html`<button
                      class="icon gear suit ${card.showAbsences ? "on" : ""} ${running ? "active" : ""}"
                      title="Abwesenheit planen"
                      aria-label="Abwesenheit planen${running ? " (läuft gerade)" : upcoming.length ? ` (${upcoming.length} geplant)` : ""}"
                      aria-expanded=${card.showAbsences ? "true" : "false"}
                      @click=${() => {
                        card.showAbsences = !card.showAbsences;
                        card.requestUpdate();
                      }}
                    >
                      ${icon("bag-suitcase")}${running ? html`<span class="dot" aria-hidden="true"></span>` : nothing}
                    </button>`
                  : nothing
              }
              <button
                class="icon gear ${card.showSettings ? "on" : ""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${() => {
                  card.showSettings = !card.showSettings;
                  card.requestUpdate();
                }}
              >
                ${icon("cog")}
              </button>`
          : nothing
      }
      ${
        data && awaySwitch && hasRooms
          ? html`<button
              class="pill ${data.away ? "on away" : ""}"
              title="Zuhause/Abwesend von Hand umschalten"
              aria-label="Abwesend"
              aria-pressed=${data.away ? "true" : "false"}
              @click=${() => void card.run(() => card.api.toggle(awaySwitch))}
            >
              ${icon(data.away ? "home-export-outline" : "home-outline")}${data.away ? "Abwesend" : "Zuhause"}
            </button>`
          : nothing
      }
      ${
        data && activeSwitch && hasRooms
          ? renderSwitch({
              checked: data.active,
              label: "Heizplan aktiv",
              title: `Heizplan global ${data.active ? "aus" : "ein"}schalten`,
              cls: "big-switch",
              onChange: () => void card.run(() => card.api.toggle(activeSwitch)),
            })
          : nothing
      }
    </div>
  </div>`;
}

function closable(text: string, onClose: () => void, kind = ""): TemplateResult {
  return html`<div class="alert ${kind}" role=${kind ? "status" : "alert"}>
    <span>${text}</span>
    <button class="icon" aria-label="Schließen" @click=${onClose}>${icon("close")}</button>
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
    ${renderOffline(card.connectionError)}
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
      // one offline room says so in its own head (badge, grey ring); the banner is for several
      offline.length > 1 || offline.some((e) => !card.entities.includes(e))
        ? html`<div class="alert">
            <span
              >${icon("alert")} Thermostate offline:
              ${offline.map(
                (e, i) =>
                  html`${i ? ", " : ""}<b>${card.name(e)}</b> (seit
                    ${sinceLabel(data.thermostats_offline[e] ?? "", now)})`,
              )}
              – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald sie wieder da sind.</span
            >
          </div>`
        : nothing
    }
    ${
      data.orphaned.length
        ? html`<div class="alert">
            ${icon("alert")} Thermostat fehlt: ${data.orphaned.join(", ")} – siehe Reparaturen in
            den Einstellungen.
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
      // while the absence panel is open it already lists the same absence
      running && !card.showAbsences
        ? html`<div class="alert info">
            <span
              >${icon("bag-suitcase")} Geplante
              Abwesenheit${running.name ? ` „${running.name}“` : ""} bis ${stampLabel(running.end)}
              – Räume mit aktivem Plan auf Abwesenheitstemperatur.</span
            >
            <button
              class="ghost"
              @click=${() => void card.run(() => card.api.endAbsence(running.id))}
            >
              Abwesenheit beenden
            </button>
          </div>`
        : nothing
    }
    ${
      data.away && !running
        ? html`<div class="alert info">
            ${awayText(data, now)} – alle Räume mit aktivem Plan sind abgesenkt. Sobald jemand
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

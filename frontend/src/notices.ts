/** Notices every card shares: errors a reload may fix and version mismatches. */

import { html, nothing, type TemplateResult } from "lit";
import { isCompatible } from "./api";
import { icon } from "./components";
import { API_VERSION, type CardState } from "./types";
import { CARD_VERSION, cardMismatch } from "./version";

const MISMATCH_TEXT = {
  reload: "Neue Version installiert – bitte Seite neu laden.",
  restart: "Neue Version installiert – bitte Home Assistant neu starten.",
};

const APP_HINT = "In der App: Einstellungen → Companion App → Frontend-Cache zurücksetzen.";

/** Something that needs attention: icon and text, announced; never told by colour alone. */
export function renderBanner(level: "error" | "warn", text: string): TemplateResult {
  return html`<div class="alert banner ${level}" role="alert">
    ${icon(level === "error" ? "alert" : "alert-outline")}<span>${text}</span>
  </div>`;
}

/** The quiet note while the shown state is not live. */
export function renderOffline(text: string | null): TemplateResult | typeof nothing {
  return text ? html`<div class="alert info offline-note" role="status">${text}</div>` : nothing;
}

/** An error that a reload may fix, with the button for it. */
export function renderFailure(text: string, withReload = true): TemplateResult {
  return html`<div class="alert" role="alert">
    <span>${text}</span>
    ${
      withReload
        ? html`<button
            class="btn"
            @click=${() => {
              location.reload();
            }}
          >
            ${icon("reload")}Seite neu laden
          </button>`
        : nothing
    }
  </div>`;
}

/**
 * Notice when the card and the running integration are different versions. With another
 * interface version (the card cannot show anything) it says so; otherwise it is only a hint.
 */
export function renderMismatch(
  data: CardState,
  cardVersion = CARD_VERSION,
): TemplateResult | typeof nothing {
  const mismatch = cardMismatch(data.version, cardVersion);
  // a reload does not help when Home Assistant itself has to restart: no button then
  const restart = mismatch === "restart";
  if (isCompatible(data))
    return mismatch ? renderFailure(MISMATCH_TEXT[mismatch], !restart) : nothing;
  const action = restart ? "Bitte Home Assistant neu starten." : `Lade die Seite neu. ${APP_HINT}`;
  return renderFailure(
    `Die Karte passt nicht zur Version der Integration (Schnittstelle ${data.api_version}, erwartet ${API_VERSION}). ${action}`,
    !restart,
  );
}

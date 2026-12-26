/**
 * Home Assistant components with a graceful fallback: `ha-icon` and
 * `ha-switch` are used when the frontend has defined them; otherwise (not
 * loaded yet, test page) an inline SVG and a plain switch button are drawn.
 */

import { html, nothing, type TemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import { ICON_PATHS } from "./icon-paths";

/** Open the Home Assistant dialog of an entity. */
export function moreInfo(element: Element, entityId: string): void {
  element.dispatchEvent(
    new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }),
  );
}

const defined = (tag: string): boolean => customElements.get(tag) !== undefined;

/** ⓘ button with a short explanation (native popover: closes with Escape or a click outside). */
export function info(key: string, [term, text]: readonly [string, string]): TemplateResult {
  return html`<button
      type="button"
      class="info"
      popovertarget="info-${key}"
      aria-label="Erklärung: ${term}"
    >
      ${icon("information-outline")}
    </button>
    <div id="info-${key}" class="pop" popover role="note"><strong>${term}</strong>${text}</div>`;
}

/** Title and close button of a dialog with inputs (styles: `formDialogStyles`). */
export function dialogHead(id: string, title: string, close: () => void): TemplateResult {
  return html`<div class="head">
    <h2 id=${id}>${title}</h2>
    <button type="button" class="icon" aria-label="Schließen" @click=${close}>
      ${icon("close")}
    </button>
  </div>`;
}

/** An mdi icon by name without prefix ("fire", "chevron-down"). */
export function icon(name: string, cls = ""): TemplateResult {
  if (defined("ha-icon"))
    return html`<ha-icon class="ic ${cls}" icon="mdi:${name}" aria-hidden="true"></ha-icon>`;
  const path = ICON_PATHS[name];
  return path
    ? html`<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">
        <path d=${path}></path>
      </svg>`
    : html`<span class="ic ${cls}"></span>`;
}

interface SwitchOptions {
  checked: boolean;
  label: string;
  title?: string;
  disabled?: boolean;
  cls?: string;
  onChange(checked: boolean): void;
}

/**
 * A switch (`ha-switch` when available) with a touch target of at least 40 px.
 * `live`: the switch toggles itself on a click; a write that fails sets it back.
 */
export function renderSwitch(o: SwitchOptions): TemplateResult {
  if (defined("ha-switch")) {
    return html`<span
      class="swwrap ${o.cls ?? ""}"
      @click=${(e: Event) => {
        // the padding around the switch toggles too
        if (e.target === e.currentTarget && !o.disabled) o.onChange(!o.checked);
      }}
      ><ha-switch
        .checked=${live(o.checked)}
        ?disabled=${o.disabled}
        aria-label=${o.label}
        title=${o.title ?? nothing}
        @change=${(e: Event) => {
          o.onChange((e.target as HTMLInputElement).checked);
        }}
      ></ha-switch
    ></span>`;
  }
  return html`<span class="swwrap ${o.cls ?? ""}"
    ><button
      class="switch ${o.checked ? "on" : ""}"
      role="switch"
      aria-checked=${o.checked ? "true" : "false"}
      aria-label=${o.label}
      title=${o.title ?? nothing}
      ?disabled=${o.disabled}
      @click=${() => {
        o.onChange(!o.checked);
      }}
    >
      <span></span></button
  ></span>`;
}

/** Confirmation in a native `<dialog>` inside the card's shadow root (Escape and the backdrop cancel). */
export function confirmAction(
  host: HTMLElement,
  text: string,
  confirmLabel: string,
  /** ms before it can be confirmed: the second click of a double click must not do it */
  wait = 0,
): Promise<boolean> {
  const root = host.shadowRoot;
  if (!root) return Promise.resolve(confirm(text));
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.className = "hpdialog";
    dialog.setAttribute("aria-label", "Bitte bestätigen");
    const message = document.createElement("p");
    message.textContent = text;
    const actions = document.createElement("div");
    actions.className = "actions";
    const button = (label: string, value: boolean, cls: string): HTMLButtonElement => {
      const b = document.createElement("button");
      b.className = `btn ${cls}`;
      b.textContent = label;
      b.addEventListener("click", () => {
        dialog.close(String(value));
      });
      return b;
    };
    const cancel = button("Abbrechen", false, "");
    const ok = button(confirmLabel, true, "danger");
    if (wait) {
      ok.disabled = true;
      setTimeout(() => {
        ok.disabled = false;
      }, wait);
    }
    actions.append(cancel, ok);
    dialog.append(message, actions);
    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(dialog.returnValue === "true");
    });
    // a click on the backdrop (outside the box) cancels
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close("false");
    });
    root.append(dialog);
    dialog.showModal();
    cancel.focus();
  });
}

/** A value as a button that opens its entity; plain text without one. */
export function valueButton(
  value: string,
  entity: string | undefined,
  label?: string,
): TemplateResult | string {
  if (!entity) return value;
  return html`<button
    type="button"
    class="value"
    aria-haspopup="dialog"
    aria-label=${label ? `${label}: ${value}` : value}
    @click=${(e: Event) => {
      moreInfo(e.currentTarget as Element, entity);
    }}
  >
    ${value}
  </button>`;
}

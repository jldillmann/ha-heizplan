/**
 * Home Assistant components with a graceful fallback: `ha-icon` and
 * `ha-switch` are used when the frontend has defined them; otherwise (not
 * loaded yet, test page) an inline SVG and a plain switch button are drawn.
 */

import { html, nothing, type TemplateResult } from "lit";
import { ICON_PATHS } from "./icon-paths";

const defined = (tag: string): boolean => customElements.get(tag) !== undefined;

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

export interface SwitchOptions {
  checked: boolean;
  label: string;
  title?: string;
  disabled?: boolean;
  cls?: string;
  onChange(checked: boolean): void;
}

/** A switch (`ha-switch` when available) with a touch target of at least 40 px. */
export function renderSwitch(o: SwitchOptions): TemplateResult {
  if (defined("ha-switch")) {
    return html`<span
      class="swwrap ${o.cls ?? ""}"
      @click=${(e: Event) => {
        // the padding around the switch toggles too
        if (e.target === e.currentTarget && !o.disabled) o.onChange(!o.checked);
      }}
      ><ha-switch
        .checked=${o.checked}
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

/** Confirmation: `ha-dialog` when available, else the browser's `confirm`. */
export function confirmAction(
  host: HTMLElement,
  text: string,
  confirmLabel: string,
): Promise<boolean> {
  if (!defined("ha-dialog")) return Promise.resolve(confirm(text));
  return new Promise((resolve) => {
    const dialog = document.createElement("ha-dialog") as HTMLElement & {
      open: boolean;
      heading: string;
    };
    dialog.heading = "Bitte bestätigen";
    dialog.open = true;
    const message = document.createElement("div");
    message.textContent = text;
    const mk = (label: string, slot: string, value: boolean, primary = false): HTMLElement => {
      const b = document.createElement(defined("ha-button") ? "ha-button" : "button");
      b.textContent = label;
      b.slot = slot;
      if (primary) b.setAttribute("appearance", "filled");
      b.addEventListener("click", () => {
        dialog.open = false;
        resolve(value);
      });
      return b;
    };
    dialog.append(
      message,
      mk("Abbrechen", "secondaryAction", false),
      mk(confirmLabel, "primaryAction", true, true),
    );
    dialog.addEventListener("closed", () => {
      dialog.remove();
      resolve(false);
    });
    (host.shadowRoot ?? document.body).append(dialog);
  });
}

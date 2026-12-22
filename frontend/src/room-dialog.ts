/**
 * The dialog of a room on the overview card: the card of Better Thermostat in a native
 * `<dialog>`, when that card is installed. Events of the card (`hass-more-info`, …)
 * bubble on to Home Assistant.
 *
 * While open it has its own history entry (same URL), so that "back" of the browser or
 * phone closes the dialog and does not leave the dashboard.
 */

import { render } from "lit";
import { icon, moreInfo } from "./components";
import type { HomeAssistant } from "./hass";

export const BT_CARD = "better-thermostat-normal-climate-card";

interface InnerCard extends HTMLElement {
  hass?: HomeAssistant;
  setConfig(config: object): void;
}

export interface RoomDialog {
  update(hass: HomeAssistant): void;
  close(): void;
}

const button = (cls: string, label: string, onClick: () => void): HTMLButtonElement => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = cls;
  b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
};

/**
 * Open the dialog in `root`; undefined when the card is not there (it may be registered
 * later, so this is asked at every tap) or does not accept the configuration.
 */
export function openRoomDialog(
  root: ShadowRoot,
  hass: HomeAssistant,
  entity: string,
  title: string,
  onClose: () => void,
): RoomDialog | undefined {
  if (!customElements.get(BT_CARD)) return undefined;
  let card: InnerCard;
  try {
    card = document.createElement(BT_CARD) as InnerCard;
    card.setConfig({ type: `custom:${BT_CARD}`, entity });
  } catch (err) {
    console.warn(`Heizplan: <${BT_CARD}> not usable`, err);
    return undefined;
  }
  card.hass = hass;

  const dialog = document.createElement("dialog");
  dialog.className = "hpdialog roomdialog";
  dialog.setAttribute("aria-label", title);
  let open = true;
  const id = `${entity} ${Date.now()} ${Math.random()}`;
  const onTop = (): boolean =>
    (history.state as { heizplanRoom?: string } | null)?.heizplanRoom === id;
  const onPop = (): void => {
    if (!onTop()) close();
  };
  /** `then` runs once our history entry is gone: HA's dialogs push entries themselves. */
  const close = (then?: () => void): void => {
    if (!open) return;
    open = false;
    window.removeEventListener("popstate", onPop);
    dialog.close();
    dialog.remove();
    onClose();
    // not ours on top: "back" already removed it, or something else was opened above
    if (!onTop()) {
      then?.();
      return;
    }
    if (then) window.addEventListener("popstate", then, { once: true });
    history.back();
  };
  const dismiss = (): void => {
    close();
  };

  const head = document.createElement("div");
  head.className = "rhead";
  const heading = document.createElement("h2");
  heading.textContent = title;
  const x = button("icon rclose", "", dismiss);
  x.setAttribute("aria-label", "Schließen");
  render(icon("close"), x);
  head.append(heading, x);

  const info = button("btn rmore", "Weitere Infos", () => {
    close(() => {
      moreInfo(root.host, entity);
    });
  });

  const box = document.createElement("div");
  box.className = "rbox";
  box.append(head, card, info);
  dialog.append(box);
  // HA's dialog would be hidden behind the modal top layer: ours goes first
  dialog.addEventListener("hass-more-info", (e) => {
    // held back until our history entry is gone, then sent on from the card
    e.stopPropagation();
    const { detail } = e as CustomEvent<unknown>;
    close(() => {
      root.host.dispatchEvent(
        new CustomEvent("hass-more-info", { detail, bubbles: true, composed: true }),
      );
    });
  });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    dismiss();
  });
  // the backdrop: pressed and released outside the box (a drag of the dial is no tap)
  let outside = false;
  dialog.addEventListener("pointerdown", (e) => {
    outside = e.target === dialog;
  });
  dialog.addEventListener("click", (e) => {
    if (outside && e.target === dialog) dismiss();
  });
  // closed by the browser itself (e.g. a second Escape)
  dialog.addEventListener("close", dismiss);
  root.append(dialog);
  dialog.showModal();
  history.pushState({ heizplanRoom: id }, "");
  window.addEventListener("popstate", onPop);
  return {
    update: (next) => {
      card.hass = next;
    },
    close: dismiss,
  };
}

/**
 * Pointing at a plot, shared by the charts that show values: the value pointed at (mouse,
 * finger or keys), a tooltip beside its guide that stays inside the plot, and closing by a
 * tap elsewhere. The plot is the host's `.plot` with its `svg`; the tooltip is `.htip`.
 */

import { css, type ReactiveController, type ReactiveControllerHost } from "lit";

export const tipStyles = css`
  .plot {
    position: relative;
  }
  .htip {
    position: absolute;
    top: 0;
    margin: 0 8px;
    padding: 6px 8px;
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    background: var(--hp-surface);
    color: var(--hp-text);
    font-size: var(--hp-fs-s);
    white-space: nowrap;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    pointer-events: none;
  }
`;

/** Beside the guide at `at` (share of the plot's width), on the side with more room. */
export const tipSide = (at: number): string =>
  at > 0.5 ? `right: ${(1 - at) * 100}%` : `left: ${at * 100}%`;

type Host = ReactiveControllerHost & { readonly renderRoot: HTMLElement | DocumentFragment };

export class PlotHover implements ReactiveController {
  /** what is pointed at, in the unit of the x axis; null: nothing */
  value: number | null = null;

  constructor(private readonly host: Host) {
    host.addController(this);
  }

  readonly show = (value: number | null): void => {
    if (value === this.value) return;
    this.value = value;
    this.host.requestUpdate();
  };

  /** Handler of `pointerdown`/`pointermove` on the svg; `valueAt` gets the share of its width. */
  pointer(valueAt: (share: number) => number): (e: PointerEvent) => void {
    return (e) => {
      const box = (e.currentTarget as Element).getBoundingClientRect();
      this.show(valueAt((e.clientX - box.left) / box.width));
    };
  }

  /** `pointerleave`: a lifted finger "leaves" too, the values stay. */
  readonly leave = (e: PointerEvent): void => {
    if (e.pointerType !== "touch") this.show(null);
  };

  /** `pointercancel`: the finger scrolls the page. */
  readonly cancel = (): void => {
    this.show(null);
  };

  /** a tap elsewhere closes the values (a finger that is lifted does not) */
  private readonly outside = (e: Event): void => {
    const plot = this.host.renderRoot.querySelector(".plot svg");
    if (plot && !e.composedPath().includes(plot)) this.show(null);
  };

  hostConnected(): void {
    window.addEventListener("pointerdown", this.outside);
  }

  hostDisconnected(): void {
    window.removeEventListener("pointerdown", this.outside);
  }

  /** A tooltip wider than the room beside the guide moves back into the plot. */
  hostUpdated(): void {
    const tip = this.host.renderRoot.querySelector<HTMLElement>(".htip");
    if (!tip) return;
    tip.style.translate = "";
    const inner = tip.parentElement?.getBoundingClientRect();
    if (!inner) return;
    const box = tip.getBoundingClientRect();
    const shift = Math.max(0, inner.left - box.left) - Math.max(0, box.right - inner.right);
    if (shift) tip.style.translate = `${shift}px`;
  }
}

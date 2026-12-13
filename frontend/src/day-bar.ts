/**
 * The bar of the day being edited: every slot start is a handle that can be
 * dragged (pointer and touch) or moved with the arrow keys. Times snap to 15
 * minutes; exact times stay available in the fields below.
 */

import { html, nothing, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { boundaryLimits, dragBoundary, minutesAt, nudgeBoundary, SNAP_MINUTES } from "./drag";
import { fmt, isPreset, slotLabel } from "./format";
import { renderBar, renderTicks, type TimelineContext } from "./timeline";
import { fromMin, toMin } from "./time";
import type { RoomPlan, Slot } from "./types";

const KEY_STEPS: Record<string, number> = {
  ArrowLeft: -SNAP_MINUTES,
  ArrowDown: -SNAP_MINUTES,
  ArrowRight: SNAP_MINUTES,
  ArrowUp: SNAP_MINUTES,
  PageDown: -60,
  PageUp: 60,
};

const pct = (minutes: number): string => `${(minutes / 1440) * 100}%`;

/** "06:15 · 21,0°" (preset slots: the preset's name and temperature). */
export function handleLabel(slot: Slot, temps: Record<string, number>): string {
  return `${slot.t} · ${isPreset(slot) ? slotLabel(slot, temps) : `${fmt(slot.temp)}°`}`;
}

/** Move the start of slot `i` of the edited day to `minutes` and remember the old time. */
function moveTo(card: HeizplanCard, entityId: string, i: number, minutes: number): void {
  const slots = card.editSlots(entityId);
  const slot = slots[i];
  if (!slot || toMin(slot.t) === minutes) return;
  const previous = card.dragHint[entityId]?.before ?? slot.t;
  slot.t = fromMin(minutes);
  card.dragHint[entityId] = { t: slot.t, before: previous };
  card.requestUpdate();
}

function times(card: HeizplanCard, entityId: string): number[] {
  return card.editSlots(entityId).map((s) => toMin(s.t));
}

export function renderDayBar(
  card: HeizplanCard,
  entityId: string,
  plan: RoomPlan,
  ctx: TimelineContext,
  date: Date,
  slots: readonly Slot[],
): TemplateResult {
  const temps = card.presetTemps(entityId);
  const dragging = card.dragging?.entityId === entityId ? card.dragging.index : -1;

  const onPointerDown = (e: PointerEvent, i: number): void => {
    const knob = e.currentTarget as HTMLElement;
    const track = knob.parentElement?.getBoundingClientRect();
    if (!track || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    knob.setPointerCapture(e.pointerId);
    knob.focus();
    card.dragging = { entityId, index: i };
    card.requestUpdate();
    const move = (ev: PointerEvent): void => {
      const all = times(card, entityId);
      moveTo(
        card,
        entityId,
        i,
        dragBoundary(all, i, minutesAt(ev.clientX, track.left, track.width)),
      );
    };
    // lostpointercapture also fires when the pointer is cancelled or the element is removed
    const end = (): void => {
      knob.removeEventListener("pointermove", move);
      knob.removeEventListener("pointerup", end);
      knob.removeEventListener("pointercancel", end);
      knob.removeEventListener("lostpointercapture", end);
      if (card.dragging) {
        card.dragging = null;
        card.requestUpdate();
      }
    };
    knob.addEventListener("pointermove", move);
    knob.addEventListener("pointerup", end);
    knob.addEventListener("pointercancel", end);
    knob.addEventListener("lostpointercapture", end);
  };

  const onKeyDown = (e: KeyboardEvent, i: number): void => {
    const all = times(card, entityId);
    let next: number | undefined;
    const step = KEY_STEPS[e.key];
    if (step !== undefined) next = nudgeBoundary(all, i, step);
    else if (e.key === "Home") next = boundaryLimits(all, i).min;
    else if (e.key === "End") next = boundaryLimits(all, i).max;
    if (next === undefined) return;
    e.preventDefault();
    moveTo(card, entityId, i, next);
  };

  const active = slots[dragging];
  const showSnap = active ? toMin(active.t) : null;
  return html`<div class="daybar">
    <div class="track">
      ${renderBar(ctx, entityId, plan, date, { live: false, big: true })}
      ${
        showSnap !== null
          ? Array.from({ length: 9 }, (_, k) => showSnap - 60 + k * SNAP_MINUTES)
              .filter((m) => m > 0 && m < 1440)
              .map((m) => html`<i class="snap" style="left:${pct(m)}"></i>`)
          : nothing
      }
      ${slots.map((slot, i) => {
        const minutes = toMin(slot.t);
        if (minutes <= 0) return nothing;
        const { min, max } = boundaryLimits(
          slots.map((s) => toMin(s.t)),
          i,
        );
        const label = handleLabel(slot, temps);
        return html`<div
          class="knob ${dragging === i ? "drag" : ""}"
          role="slider"
          tabindex="0"
          aria-label="Beginn von Zeitfenster ${i + 1}"
          aria-orientation="horizontal"
          aria-valuemin=${min}
          aria-valuemax=${max}
          aria-valuenow=${minutes}
          aria-valuetext="${slot.t} Uhr"
          style="left:${pct(minutes)}"
          @pointerdown=${(e: PointerEvent) => {
            onPointerDown(e, i);
          }}
          @keydown=${(e: KeyboardEvent) => {
            onKeyDown(e, i);
          }}
        >
          <span class="tip live" role="tooltip">${label}</span>
        </div>`;
      })}
    </div>
    ${renderTicks()}
  </div>`;
}

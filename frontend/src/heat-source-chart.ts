/**
 * <heizplan-heat-chart>: the curve of the boiler card as inline SVG, with the values
 * of the time pointed at, lines that can be hidden and a time window that can be
 * zoomed (pinch, drag, Ctrl+wheel, buttons). An element of its own, so that pointer
 * moves redraw only the chart and not the card; the data is averaged once per change
 * of the data, the visible lines or the window.
 */

import { css, html, LitElement, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { pathOf } from "./chart-element";
import {
  bucketSize,
  clampWindow,
  MIN_SPAN,
  panWindow,
  pinchWindow,
  selectWindow,
  timeTicks,
  zoomWindow,
  type TimeWindow,
} from "./chart-window";
import { icon } from "./components";
import {
  bucketLines,
  bucketValue,
  burnerAt,
  chartAxes,
  SERIES,
  smoothPath,
  STATE_NAMES,
  stateAt,
  stepValue,
  withUnit,
  writeHidden,
  type Axis,
  type BucketPoint,
  type CurveEntities,
  type HeatChartData,
  type LineId,
  type Range,
  type Series,
} from "./heat-source-data";
import { PlotHover, tipSide, tipStyles } from "./plot-hover";
import { cardStyles } from "./styles";
import { pad, toHA } from "./time";

const PAD = { left: 34, right: 8, top: 8, bottom: 22 };
/** room for the labels of the outdoor scale */
const PAD_OUTDOOR = 32;
const HEIGHT = 190;
/** the band of the states below the plot, with its gap */
const BAND = 8;
const BAND_SPACE = BAND + 4;
/** px a mouse has to be dragged to select a section */
const DRAG_MIN = 8;

const styles = css`
  :host {
    display: block;
  }
  .csvg {
    -webkit-user-select: none;
    user-select: none;
  }
  .csvg path {
    fill: none;
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .hflow {
    stroke: var(--hp-heat);
    background: var(--hp-heat);
  }
  .hreturn {
    stroke: var(--hp-primary);
    background: var(--hp-primary);
  }
  .hproposal {
    stroke: #43a047;
    background: #43a047;
    stroke-dasharray: 6 3;
  }
  .hforeign {
    stroke: #8e24aa;
    background: #8e24aa;
    stroke-dasharray: 2 3;
  }
  .hcontrol {
    stroke: var(--hp-text-2);
    background: var(--hp-text-2);
  }
  .csvg path.hcontrol {
    stroke-width: 1.5;
  }
  .houtdoor {
    stroke: #e91e63;
    background: #e91e63;
  }
  .csvg .cy.cright {
    fill: color-mix(in srgb, #e91e63 80%, var(--hp-text));
  }
  .hflame {
    fill: var(--hp-soll);
    background: color-mix(in srgb, var(--hp-soll) 35%, transparent);
    fill-opacity: 0.2;
  }
  .hsel {
    fill: var(--hp-primary);
    fill-opacity: 0.2;
    stroke: var(--hp-primary);
  }
  /* Okabe-Ito and a red: told apart without colour vision, named in the key and tip */
  .s-heating {
    fill: #e69f00;
    background: #e69f00;
  }
  .s-waiting {
    fill: #56b4e9;
    background: #56b4e9;
  }
  .s-blocked {
    fill: #0072b2;
    background: #0072b2;
  }
  .s-silent {
    fill: #a0a0a0;
    background: #a0a0a0;
  }
  .s-fault {
    fill: #cc3333;
    background: #cc3333;
  }
  .legend i.hstate {
    height: 8px;
    background: linear-gradient(90deg, #e69f00 33%, #56b4e9 33% 66%, #0072b2 66%);
  }
  .states {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 12px;
    padding: 0 6px;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .states i {
    display: inline-block;
    width: 10px;
    height: 10px;
    margin-right: 4px;
    border-radius: 2px;
  }
  .tools {
    display: flex;
    justify-content: flex-end;
    gap: 4px;
    margin-bottom: 2px;
  }
  .tools button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 32px;
    padding: 0;
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    color: var(--hp-text-2);
    --hp-ic: 18px;
    --mdc-icon-size: 18px;
  }
  .tools button[aria-disabled="true"] {
    cursor: default;
    opacity: 0.4;
  }
  .legend {
    gap: 0 4px;
  }
  .legend button {
    display: inline-flex;
    align-items: center;
    min-height: 32px;
    padding: 0 6px;
    border-radius: var(--hp-r-s);
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .legend button[aria-pressed="false"] i {
    opacity: 0.25;
  }
  .legend i {
    display: inline-block;
    width: 14px;
    height: 3px;
    margin-right: 4px;
    vertical-align: middle;
  }
  .legend i.hflame {
    height: 10px;
  }
`;

/** What is derived from the data, the visible lines and the window. */
interface View {
  window: TimeWindow;
  size: number;
  lines: Partial<Record<Series, BucketPoint[][]>>;
  left: Axis | null;
  right: Axis | null;
  plotW: number;
  ticks: number[];
}

export class HeizplanHeatChart extends LitElement {
  static override styles = [cardStyles, styles, tipStyles];

  static override get properties() {
    return {
      data: { attribute: false },
      curve: { attribute: false },
      off: { attribute: false },
      range: { attribute: false },
      width: { type: Number },
      zoom: { state: true },
      selection: { state: true },
    };
  }

  data?: HeatChartData;
  curve: CurveEntities = {};
  /** the hidden lines; owned by the card, which outlives this element */
  off = new Set<LineId>();
  range: Range = 4;
  width = 300;
  /** the zoomed window; null: the whole range */
  zoom: TimeWindow | null = null;
  /** the section being dragged, as times */
  selection: [number, number] | null = null;
  /** the time pointed at */
  private readonly pointed = new PlotHover(this);
  private view?: View;

  /** the fingers on the plot: pointer id and x as share of the plot */
  private readonly fingers = new Map<number, number>();
  private pinch: { window: TimeWindow; ids: [number, number]; at: [number, number] } | null = null;
  /** two fingers were down: no values until all are lifted */
  private pinched = false;
  /** the last pointer was a finger */
  private touched = false;
  private drag: { id: number; x: number } | null = null;

  private shown(): { id: Series; label: string; smooth: boolean }[] {
    return SERIES.filter((s) => this.curve[s.id] && !this.off.has(s.id));
  }

  protected override willUpdate(changed: PropertyValues): void {
    const data = this.data;
    if (!data) return;
    if (changed.has("range")) this.zoom = null;
    // a zoomed window stays at its times while it is inside the range
    else if (this.zoom && changed.has("data")) this.zoom = clampWindow(this.zoom, data);
    if (!["data", "curve", "off", "zoom", "width"].some((key) => changed.has(key))) return;
    const window = this.zoom ?? { from: data.from, to: data.to };
    const size = bucketSize(window.to - window.from);
    const shown = this.shown();
    const axes = chartAxes(
      data,
      shown.map((s) => s.id),
      window,
    );
    const plotW = this.width - PAD.left - (axes.right ? PAD_OUTDOOR : PAD.right);
    this.view = {
      window,
      size,
      lines: Object.fromEntries(
        shown.map((s) => [
          s.id,
          s.id === "control"
            ? data.lines.control
            : bucketLines(data.lines[s.id], window.from, window.to, size),
        ]),
      ),
      ...axes,
      plotW,
      ticks: timeTicks(window, plotW, toHA),
    };
  }

  private setZoom(window: TimeWindow): void {
    const data = this.data;
    if (!data) return;
    const whole = window.to - window.from >= data.to - data.from - 1000;
    if (whole) this.reset();
    else this.zoom = window;
  }

  private reset(): void {
    // the button that was used goes away: keep the keyboard in the toolbar
    const focused = this.shadowRoot?.activeElement?.closest(".tools");
    this.zoom = null;
    if (focused)
      void this.updateComplete.then(() => {
        this.renderRoot.querySelector<HTMLElement>(".zoom-in")?.focus();
      });
  }

  /** x of the pointer as share of the plot (not of the whole svg). */
  private share(e: { clientX: number; currentTarget: EventTarget | null }): number {
    const box = (e.currentTarget as Element).getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * this.width;
    return (x - PAD.left) / (this.view?.plotW ?? 1);
  }

  private timeAt(share: number): number {
    const { from, to } = this.view?.window ?? { from: 0, to: 0 };
    return from + Math.max(0, Math.min(1, share)) * (to - from);
  }

  private readonly point = (e: PointerEvent): void => {
    this.pointed.show(this.timeAt(this.share(e)));
  };

  private readonly down = (e: PointerEvent): void => {
    this.touched = e.pointerType === "touch";
    if (e.pointerType !== "touch") {
      if (e.button !== 0 || e.ctrlKey) return; // Ctrl+click: context menu on a Mac
      // no text selection while dragging
      e.preventDefault();
      this.drag = { id: e.pointerId, x: e.clientX };
      capture(e);
      this.point(e);
      return;
    }
    if (e.isPrimary) {
      this.fingers.clear();
      this.pinched = false;
    }
    this.fingers.set(e.pointerId, this.share(e));
    capture(e);
    const [a, b] = [...this.fingers];
    if (a && b && this.view) {
      this.pinch = { window: this.view.window, ids: [a[0], b[0]], at: [a[1], b[1]] };
      this.pinched = true;
      this.pointed.show(null);
    } else this.point(e);
  };

  private readonly move = (e: PointerEvent): void => {
    if (e.pointerType === "touch") {
      if (this.fingers.has(e.pointerId)) this.fingers.set(e.pointerId, this.share(e));
      const pinch = this.pinch;
      if (pinch && this.data) {
        const now = pinch.ids.map((id) => this.fingers.get(id) ?? 0) as [number, number];
        this.setZoom(pinchWindow(pinch.window, pinch.at, now, this.data));
      } else if (!this.pinched) this.point(e);
      return;
    }
    // released where we did not hear of it
    if (e.buttons === 0) this.drag = this.selection = null;
    const drag = this.drag;
    if (drag?.id === e.pointerId && (this.selection || Math.abs(e.clientX - drag.x) >= DRAG_MIN)) {
      const box = (e.currentTarget as Element).getBoundingClientRect();
      const start = this.share({ clientX: drag.x, currentTarget: e.currentTarget });
      const x = Math.max(box.left, Math.min(box.right, e.clientX));
      this.selection = [
        this.timeAt(start),
        this.timeAt(this.share({ clientX: x, currentTarget: e.currentTarget })),
      ];
      this.pointed.show(null);
    } else this.point(e);
  };

  private readonly up = (e: PointerEvent): void => {
    this.fingers.delete(e.pointerId);
    if (this.pinch?.ids.includes(e.pointerId)) this.pinch = null;
    const drag = this.drag;
    if (drag?.id !== e.pointerId) return;
    const selection = this.selection;
    this.drag = this.selection = null;
    // a movement back to the start selects nothing
    if (selection && this.data && Math.abs(e.clientX - drag.x) >= DRAG_MIN)
      this.setZoom(selectWindow(...selection, this.data));
  };

  private readonly cancel = (e: PointerEvent): void => {
    this.fingers.delete(e.pointerId);
    this.pinch = this.drag = this.selection = null;
    this.pointed.cancel();
  };

  /** Ctrl+wheel (and the pinch of a touchpad) zooms; the plain wheel scrolls the page. */
  private readonly wheel = {
    handleEvent: (e: WheelEvent): void => {
      const view = this.view;
      if (!e.ctrlKey || !view || !this.data) return;
      e.preventDefault();
      const factor = Math.exp(Math.max(-100, Math.min(100, e.deltaY)) * 0.004);
      this.setZoom(zoomWindow(view.window, factor, this.data, this.timeAt(this.share(e))));
    },
    passive: false,
  };

  /** Two fingers zoom the chart, not the page. */
  private readonly touchMove = {
    handleEvent: (e: TouchEvent): void => {
      if (e.touches.length > 1) e.preventDefault();
    },
    passive: false,
  };

  private toggle(id: LineId): void {
    if (!this.off.delete(id)) this.off.add(id);
    writeHidden(this.off);
    this.requestUpdate("off");
  }

  protected override render(): TemplateResult {
    const data = this.data;
    const view = this.view;
    if (!data || !view) return html``;
    const { from, to } = view.window;
    const { left, right, plotW } = view;
    const W = this.width;
    const plotH = HEIGHT - PAD.top - PAD.bottom;
    const x = (t: number): number => PAD.left + ((t - from) / (to - from)) * plotW;
    const yOn = (axis: Axis | null): ((v: number) => number) => {
      const { lo, hi } = axis ?? { lo: 0, hi: 1 };
      return (v) => PAD.top + (1 - (v - lo) / (hi - lo)) * plotH;
    };
    const yLeft = yOn(left);
    const yRight = yOn(right);
    const flame = this.curve.flame && !this.off.has("flame");
    const band = data.states.length > 0 && !this.off.has("state");
    const height = HEIGHT + (band ? BAND_SPACE : 0);
    const bandY = PAD.top + plotH + 4;
    // the states seen in the window, in the order of the key
    const seen = band
      ? Object.entries(STATE_NAMES).filter(([id]) =>
          data.states.some((s) => s.state === id && s.to > from && s.from < to),
        )
      : [];
    const names = [
      ...this.shown().map((s) => s.label),
      ...(flame ? ["Brenner"] : []),
      ...(seen.length ? [`Steuerung (${seen.map(([, n]) => n[2]).join(", ")})`] : []),
    ];
    // the window moves on while the values are shown
    const at = this.pointed.value;
    const hover = at === null || at < from ? null : Math.min(to, at);
    const hours = this.range === 1 ? "der letzten Stunde" : `der letzten ${this.range} Stunden`;
    const section = this.zoom ? `, Ausschnitt ${clock(from)} bis ${clock(to)}` : "";
    return html`<div class="chart">
      ${this.renderTools(data, view.window)}
      <div class="plot">
        <svg
          class="csvg"
          viewBox="0 0 ${W} ${height}"
          width=${W}
          height=${height}
          role="img"
          aria-label="Verlauf ${hours}${section}: ${names.join(", ") || "alle Linien ausgeblendet"}"
          @pointerdown=${this.down}
          @pointermove=${this.move}
          @pointerup=${this.up}
          @pointerleave=${this.pointed.leave}
          @pointercancel=${this.cancel}
          @touchmove=${this.touchMove}
          @wheel=${this.wheel}
          @dblclick=${() => {
            // two quick taps read two values
            if (!this.touched) this.reset();
          }}
        >
          <clipPath id="plot">
            <rect x=${PAD.left} y="0" width=${plotW} height=${height} />
          </clipPath>
          ${view.ticks.map((t) => {
            // the label of a time at the edge stays inside the card
            const label = Math.max(17, Math.min(W - 17, x(t)));
            return svg`<line class="cg" x1=${x(t)} x2=${x(t)} y1=${PAD.top} y2=${PAD.top + plotH} />
              <text class="cx" x=${label} y=${height - 6} text-anchor="middle">${clock(t)}</text>`;
          })}
          ${left?.ticks.map(
            (v) =>
              svg`<text class="cy" x=${PAD.left - 6} y=${yLeft(v) + 3.5} text-anchor="end">${v}°</text>`,
          )}
          ${right?.ticks.map(
            (v) =>
              svg`<text class="cy cright" x=${PAD.left + plotW + 6} y=${yRight(v) + 3.5}>${v}°</text>`,
          )}
          <g clip-path="url(#plot)">
            ${
              flame
                ? data.flame.map(
                    ([a, b]) =>
                      svg`<rect class="hflame" x=${x(a)} y=${PAD.top} width=${x(b) - x(a)} height=${plotH} />`,
                  )
                : nothing
            }
            ${this.shown().map((s) =>
              (view.lines[s.id] ?? []).map((line) => {
                const y = s.id === "outdoor" ? yRight : yLeft;
                const points = line.map((p) => ({ x: x(p.t), y: y(p.v) }));
                return svg`<path class="h${s.id}" d=${s.smooth ? smoothPath(points) : pathOf(points)} />`;
              }),
            )}
            ${
              band
                ? data.states.map(
                    (s) =>
                      svg`<rect class="hband s-${s.state}" x=${x(s.from)} y=${bandY} width=${x(s.to) - x(s.from)} height=${BAND} />`,
                  )
                : nothing
            }
          </g>
          ${
            this.selection
              ? svg`<rect class="hsel" x=${x(Math.min(...this.selection))} y=${PAD.top} width=${Math.abs(x(this.selection[1]) - x(this.selection[0]))} height=${plotH} />`
              : nothing
          }
          ${
            hover === null
              ? nothing
              : svg`<line class="chover" x1=${x(hover)} x2=${x(hover)} y1=${PAD.top} y2=${band ? bandY + BAND : PAD.top + plotH} />`
          }
        </svg>
        ${hover === null ? nothing : this.renderTip(data, view, hover, x(hover) / W)}
      </div>
      <div class="legend" role="group" aria-label="Linien ein- und ausblenden">
        ${SERIES.filter((s) => this.curve[s.id]).map((s) => this.renderToggle(s.id, s.label))}
        ${this.curve.flame ? this.renderToggle("flame", "Brenner an") : nothing}
        ${data.states.length ? this.renderToggle("state", "Steuerung") : nothing}
      </div>
      ${
        seen.length
          ? html`<div class="states">
              ${seen.map(([id, n]) => html`<span><i class="s-${id}"></i>${n[2]}</span>`)}
            </div>`
          : nothing
      }
    </div>`;
  }

  private renderToggle(id: LineId, label: string): TemplateResult {
    return html`<button
      type="button"
      aria-pressed=${this.off.has(id) ? "false" : "true"}
      @click=${() => {
        this.toggle(id);
      }}
    >
      <i class="h${id}"></i>${label}
    </button>`;
  }

  /** Zooming in is always possible; the other buttons while zoomed. */
  private renderTools(data: HeatChartData, window: TimeWindow): TemplateResult {
    const span = window.to - window.from;
    const button = (
      name: string,
      symbol: string,
      enabled: boolean,
      action: () => void,
      cls = "",
    ): TemplateResult =>
      html`<button
        type="button"
        class=${cls}
        title=${name}
        aria-label=${name}
        aria-disabled=${enabled ? "false" : "true"}
        @click=${() => {
          if (enabled) action();
        }}
      >
        ${icon(symbol)}
      </button>`;
    const zoomBy = (factor: number) => () => {
      this.setZoom(zoomWindow(window, factor, data));
    };
    const panBy = (by: number) => () => {
      this.setZoom(panWindow(window, by, data));
    };
    return html`<div class="tools">
      ${
        this.zoom
          ? html`${button("Zoom zurücksetzen", "close", true, () => {
              this.reset();
            })}
            ${button("Früher", "arrow-left", window.from > data.from, panBy(-span / 2))}
            ${button("Später", "arrow-right", window.to < data.to - 1000, panBy(span / 2))}
            ${button("Verkleinern", "minus", true, zoomBy(2))}`
          : nothing
      }
      ${button("Vergrößern", "plus", span > MIN_SPAN, zoomBy(0.5), "zoom-in")}
    </div>`;
  }

  /** The values at `t`, beside the marker on the side with more room. */
  private renderTip(data: HeatChartData, view: View, t: number, at: number): TemplateResult {
    // at the very end `t` may already belong to the next bucket
    const within = Math.min(t, view.window.to - 1);
    const flame = this.off.has("flame") ? null : burnerAt(data.burner, t);
    return html`<div class="htip" role="tooltip" style=${tipSide(at)}>
      <strong>${clock(t)}</strong>
      ${this.shown().map((s) => {
        const value =
          s.id === "control"
            ? stepValue(data.lines.control, t)
            : bucketValue(view.lines[s.id] ?? [], within, view.size);
        return value === undefined ? nothing : html`<div>${s.label} ${withUnit(value, "°C")}</div>`;
      })}
      ${flame === null ? nothing : html`<div>Brenner ${flame ? "an" : "aus"}</div>`}
      ${this.off.has("state") ? nothing : html`<div>${stateAt(data, t) ?? nothing}</div>`}
    </div>`;
  }
}

/** "HH:MM" in the Home Assistant time zone. */
function clock(t: number): string {
  const d = toHA(t);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** The pointer stays with the chart when it leaves it or the line under it goes. */
function capture(e: PointerEvent): void {
  try {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  } catch {
    // not an active pointer (synthetic events)
  }
}

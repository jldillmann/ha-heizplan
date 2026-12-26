/**
 * The collapsible sections of the boiler card: which are open is remembered per browser.
 * The heading is a button; the content of a closed section is not rendered.
 */

import { css, html, nothing, type TemplateResult } from "lit";
import { icon } from "./components";

export const SECTION_DEFAULTS = {
  flow: false,
  values: true,
  chart: true,
  gas: true,
  days: false,
  stats: false,
  device: false,
} as const;
export type SectionId = keyof typeof SECTION_DEFAULTS;
export type OpenSections = Record<SectionId, boolean>;

const KEY = "heizplan-heat-sections";

/** The defaults, overridden by what was chosen; unknown content is ignored. */
export function readSections(): OpenSections {
  const open: OpenSections = { ...SECTION_DEFAULTS };
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (typeof stored === "object" && stored !== null)
      for (const id of Object.keys(open) as SectionId[]) {
        const value = (stored as Record<string, unknown>)[id];
        if (typeof value === "boolean") open[id] = value;
      }
  } catch {
    // no storage or not ours: the defaults
  }
  return open;
}

export function writeSections(open: OpenSections): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(open));
  } catch {
    // private mode or full: the choice lasts as long as the card
  }
}

export const collapseStyles = css`
  .section {
    border-top: 1px solid var(--hp-divider);
    margin-top: 8px;
  }
  .shd {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .shd h3 {
    flex: 1;
    min-width: 0;
    margin: 0;
  }
  .shd h3 button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    min-height: 44px;
    padding: 0;
    text-align: left;
    font-weight: inherit;
  }
  .shd .chev {
    --hp-ic: 22px;
    --mdc-icon-size: 22px;
    color: var(--hp-text-2);
    transition: transform 0.2s;
  }
  @media (prefers-reduced-motion: reduce) {
    .shd .chev {
      transition: none;
    }
  }
  .shd [aria-expanded="true"] .chev {
    transform: rotate(180deg);
  }
  .secbody {
    padding-bottom: 4px;
  }
`;

export function renderSection(o: {
  id: SectionId;
  title: string;
  open: boolean;
  toggle: (id: SectionId) => void;
  body: () => TemplateResult | typeof nothing;
  /** an info button beside the heading */
  extra?: TemplateResult;
}): TemplateResult {
  return html`<section class="section" data-section=${o.id}>
    <div class="shd">
      <h3>
        <button
          type="button"
          aria-expanded=${o.open ? "true" : "false"}
          aria-controls="sec-${o.id}"
          @click=${() => {
            o.toggle(o.id);
          }}
        >
          <span>${o.title}</span>${icon("chevron-down", "chev")}
        </button>
      </h3>
      ${o.extra ?? nothing}
    </div>
    <div class="secbody" id="sec-${o.id}" ?hidden=${!o.open}>${o.open ? o.body() : nothing}</div>
  </section>`;
}

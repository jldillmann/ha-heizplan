// A stand-in for Home Assistant's <ha-icon>/<ha-svg-icon> with the same
// structure and styles as the frontend's (inline host, inline-flex inner icon
// with vertical-align: middle). Real icons in HA go through it, so layout
// checks must not rely on the card's own SVG fallback. Paths come from
// src/icon-paths.ts. Disabled with ?fallback.
if (!location.search.includes("fallback")) {
  const src = await (await fetch("/frontend/src/icon-paths.ts")).text();
  const paths = {};
  for (const m of src.matchAll(/"?([a-z][\w-]*)"?:\s*"(M[^"]+)"/g)) paths[m[1]] = m[2];

  class HaSvgIcon extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" }).innerHTML = `<style>
        :host {
          display: var(--ha-icon-display, inline-flex);
          align-items: center;
          justify-content: center;
          position: relative;
          vertical-align: middle;
          fill: var(--icon-primary-color, currentcolor);
          width: var(--mdc-icon-size, 24px);
          height: var(--mdc-icon-size, 24px);
        }
        svg { width: 100%; height: 100%; pointer-events: none; display: block; }
      </style><svg viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet" focusable="false"><path></path></svg>`;
    }
    set path(d) {
      this.shadowRoot.querySelector("path").setAttribute("d", d ?? "");
    }
  }
  class HaIcon extends HTMLElement {
    static observedAttributes = ["icon"];
    constructor() {
      super();
      this.attachShadow({ mode: "open" }).innerHTML =
        `<style>:host { fill: currentcolor; }</style><ha-svg-icon></ha-svg-icon>`;
    }
    attributeChangedCallback() {
      const name = (this.getAttribute("icon") ?? "").replace(/^mdi:/, "");
      this.shadowRoot.querySelector("ha-svg-icon").path = paths[name];
    }
  }
  customElements.define("ha-svg-icon", HaSvgIcon);
  customElements.define("ha-icon", HaIcon);
}

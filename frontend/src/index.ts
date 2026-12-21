/** Entry point: registers the dashboard strategy, the cards and the tile feature. */

import { CARD_VERSION, HeizplanCard } from "./card";
import { HeizplanChart } from "./chart-element";
import { HeizplanCardEditor } from "./editor";
import { FEATURE_TYPE, featureSupported } from "./feature-support";
import { HeizplanHeatSourceCard } from "./heat-source-card";
import { registerElements } from "./register";
import { STRATEGY_ELEMENT, STRATEGY_TYPE } from "./strategy";
import { HeizplanDashboardStrategy } from "./strategy-element";
import { HeizplanTimelineFeature } from "./tile-feature";

// Only once per page, even if the bundle is loaded twice (an old resource next to the new one).
if (!window.__heizplanRegistered) {
  window.__heizplanRegistered = true;

  // The strategy first: Home Assistant waits only 5 s for it when a dashboard opens. Each
  // element is re-checked for a while, in case Home Assistant swaps the registry later.
  registerElements(
    [
      [STRATEGY_ELEMENT, HeizplanDashboardStrategy],
      ["heizplan-card", HeizplanCard],
      ["heizplan-heat-source-card", HeizplanHeatSourceCard],
      [FEATURE_TYPE, HeizplanTimelineFeature],
      ["heizplan-card-editor", HeizplanCardEditor],
      ["heizplan-chart", HeizplanChart],
    ],
    () => window.customElements,
  );

  // dashboard strategy: `strategy: { type: custom:heizplan }`, listed under "Dashboard hinzufügen"
  // pushes skip an entry an older bundle (without the guard above) already made
  window.customStrategies = window.customStrategies ?? [];
  if (!window.customStrategies.some((e) => e.type === STRATEGY_TYPE))
    window.customStrategies.push({
      type: STRATEGY_TYPE,
      strategyType: "dashboard",
      name: "Heizplan",
      description: "Heizung mit Wochenplan und allen Räumen",
      documentationURL: "https://github.com/jldillmann/ha-heizplan",
    });

  window.customCards = window.customCards ?? [];
  if (!window.customCards.some((e) => e.type === "heizplan-card"))
    window.customCards.push({
      type: "heizplan-card",
      name: "Heizplan",
      description: "Wochenplan-Editor für Better Thermostat",
      preview: false,
      documentationURL: "https://github.com/jldillmann/ha-heizplan",
    });

  if (!window.customCards.some((e) => e.type === "heizplan-heat-source-card"))
    window.customCards.push({
      type: "heizplan-heat-source-card",
      name: "Heizplan Therme",
      description: "Vorlauf-Vorschlag und Werte der Therme",
      preview: false,
      documentationURL: "https://github.com/jldillmann/ha-heizplan",
    });

  // tile card feature: `features: [{ type: custom:heizplan-timeline }]` on a climate tile
  window.customCardFeatures = window.customCardFeatures ?? [];
  if (!window.customCardFeatures.some((e) => e.type === FEATURE_TYPE))
    window.customCardFeatures.push({
      type: FEATURE_TYPE,
      name: "Heizplan-Zeitstrahl",
      supported: featureSupported,
      configurable: false,
    });

  console.info(
    `%c HEIZPLAN-CARD %c ${CARD_VERSION} `,
    "background:#ff6f00;color:#fff;font-weight:700",
    "",
  );
}

/** Entry point: registers the dashboard strategy, <heizplan-card> and the tile feature. */

import { CARD_VERSION, HeizplanCard } from "./card";
import "./editor";
import { FEATURE_TYPE, featureSupported } from "./feature-support";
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
      [FEATURE_TYPE, HeizplanTimelineFeature],
    ],
    () => window.customElements,
  );

  // dashboard strategy: `strategy: { type: custom:heizplan }`, listed under "Dashboard hinzufügen"
  window.customStrategies = window.customStrategies ?? [];
  window.customStrategies.push({
    type: STRATEGY_TYPE,
    strategyType: "dashboard",
    name: "Heizplan",
    description: "Heizung mit Wochenplan und allen Räumen",
    documentationURL: "https://github.com/jldillmann/ha-heizplan",
  });

  window.customCards = window.customCards ?? [];
  window.customCards.push({
    type: "heizplan-card",
    name: "Heizplan",
    description: "Wochenplan-Editor für Better Thermostat",
    preview: false,
    documentationURL: "https://github.com/jldillmann/ha-heizplan",
  });

  // tile card feature: `features: [{ type: custom:heizplan-timeline }]` on a climate tile
  window.customCardFeatures = window.customCardFeatures ?? [];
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

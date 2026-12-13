/** Entry point: registers <heizplan-card> and its entry in the card picker. */

import { CARD_VERSION, HeizplanCard } from "./card";
import "./editor";
import { FEATURE_TYPE, featureSupported } from "./feature-support";
import { HeizplanTimelineFeature } from "./tile-feature";

if (!customElements.get("heizplan-card")) {
  customElements.define("heizplan-card", HeizplanCard);
  window.customCards = window.customCards ?? [];
  window.customCards.push({
    type: "heizplan-card",
    name: "Heizplan",
    description: "Wochenplan-Editor für Better Thermostat",
    preview: false,
    documentationURL: "https://github.com/jldillmann/ha-heizplan",
  });
  console.info(
    `%c HEIZPLAN-CARD %c ${CARD_VERSION} `,
    "background:#ff6f00;color:#fff;font-weight:700",
    "",
  );
}

// tile card feature: `features: [{ type: custom:heizplan-timeline }]` on a climate tile
if (!customElements.get(FEATURE_TYPE)) {
  customElements.define(FEATURE_TYPE, HeizplanTimelineFeature);
  window.customCardFeatures = window.customCardFeatures ?? [];
  window.customCardFeatures.push({
    type: FEATURE_TYPE,
    name: "Heizplan-Zeitstrahl",
    supported: featureSupported,
    configurable: false,
  });
}

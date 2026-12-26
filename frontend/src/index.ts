/** Entry point: registers the dashboard strategy, the cards and the tile feature. */

import { CARD_VERSION, HeizplanCard } from "./card";
import { HeizplanChart } from "./chart-element";
import { HeizplanCardEditor } from "./editor";
import { FEATURE_TYPE, featureSupported } from "./feature-support";
import { HeizplanHeatChart } from "./heat-source-chart";
import { HeizplanFlowForm } from "./flow-form";
import { HeizplanFlowPreview } from "./flow-preview";
import { HeizplanHeatSourceCard } from "./heat-source-card";
import { HeizplanGas } from "./heat-source-gas";
import { HeizplanBoilerParams } from "./heat-source-params";
import { HeizplanOverviewCard } from "./overview-card";
import { HeizplanDays } from "./heat-source-days";
import { registerElements, warnOtherVersion } from "./register";
import { STRATEGY_ELEMENT, STRATEGY_TYPE } from "./strategy";
import { HeizplanDashboardStrategy } from "./strategy-element";
import { HeizplanTimelineFeature } from "./tile-feature";

// Only once per page, even if the bundle is loaded twice (an old resource next to the new one).
if (!window.__heizplanRegistered) {
  window.__heizplanRegistered = true;
  window.__heizplanVersion = CARD_VERSION;

  // The strategy first: Home Assistant waits only 5 s for it when a dashboard opens. Each
  // element is re-checked for a while, in case Home Assistant swaps the registry later.
  registerElements(
    [
      [STRATEGY_ELEMENT, HeizplanDashboardStrategy],
      ["heizplan-card", HeizplanCard],
      ["heizplan-heat-source-card", HeizplanHeatSourceCard],
      ["heizplan-overview-card", HeizplanOverviewCard],
      [FEATURE_TYPE, HeizplanTimelineFeature],
      ["heizplan-card-editor", HeizplanCardEditor],
      ["heizplan-chart", HeizplanChart],
      ["heizplan-heat-chart", HeizplanHeatChart],
      ["heizplan-flow-form", HeizplanFlowForm],
      ["heizplan-gas", HeizplanGas],
      ["heizplan-days", HeizplanDays],
      ["heizplan-boiler-params", HeizplanBoilerParams],
      ["heizplan-flow-preview", HeizplanFlowPreview],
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
  for (const [type, name, description] of [
    ["heizplan-card", "Heizplan", "Wochenplan-Editor für Better Thermostat"],
    ["heizplan-heat-source-card", "Heizplan Therme", "Vorlauf-Vorschlag und Werte der Therme"],
    ["heizplan-overview-card", "Heizplan Übersicht", "Therme und Räume: was gerade passiert"],
  ] as const) {
    if (window.customCards.some((e) => e.type === type)) continue;
    window.customCards.push({
      type,
      name,
      description,
      preview: false,
      documentationURL: "https://github.com/jldillmann/ha-heizplan",
    });
  }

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
} else {
  warnOtherVersion(window, CARD_VERSION);
}

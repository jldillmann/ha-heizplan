/** Which climate entities get the tile feature (pure, no DOM). */

import type { HomeAssistant } from "./hass";
import { storeFor } from "./store";

export const FEATURE_TYPE = "heizplan-timeline";

export interface FeatureContext {
  entity_id?: string;
}

/** `supported` of the feature: a climate entity; once the plans are known, one with a plan. */
export function featureSupported(hass: unknown, context: unknown): boolean {
  const entityId =
    (context as FeatureContext | undefined)?.entity_id ??
    (hass as { entity_id?: string } | undefined)?.entity_id;
  if (!entityId?.startsWith("climate.")) return false;
  const connection = (hass as Partial<HomeAssistant> | undefined)?.connection;
  if (!connection) return true;
  const state = storeFor(hass as HomeAssistant).current.state;
  return state ? entityId in state.rooms : true;
}

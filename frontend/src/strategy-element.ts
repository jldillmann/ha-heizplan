/** The element of the dashboard strategy `custom:heizplan` (see strategy.ts). */

import { fetchState } from "./api";
import { roomName } from "./entities";
import type { EntityRegistryDisplayEntry, HomeAssistant } from "./hass";
import { buildDashboard, type Lovelace, type StrategyConfig } from "./strategy";
import type { CardState } from "./types";

export class HeizplanDashboardStrategy extends HTMLElement {
  /** the only option (show_rooms) is set in YAML */
  static noEditor = true;

  static getCreateSuggestions(): { title: string; icon: string } {
    return { title: "Heizung", icon: "mdi:radiator" };
  }

  static async generate(config: StrategyConfig, hass: HomeAssistant): Promise<Lovelace> {
    // null: Heizplan is not set up or not loaded
    const state: CardState | null = await fetchState(hass).catch(() => null);
    const registry = Object.values(hass.entities).filter(
      (e): e is EntityRegistryDisplayEntry => e !== undefined,
    );
    return buildDashboard(
      state,
      registry,
      {
        exists: (e) => hass.states[e] !== undefined,
        name: (e) => roomName(hass, e),
        hasPresets: (e) => (hass.states[e]?.attributes.preset_modes ?? []).length > 0,
      },
      config,
    );
  }
}

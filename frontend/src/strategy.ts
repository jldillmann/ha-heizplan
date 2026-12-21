/**
 * Dashboard strategy `custom:heizplan`: builds the "Heizung" dashboard
 * (the overview first, then heading with badges, the Heizplan card, one tile per room with a plan)
 * from the state of the integration, so no YAML and no entity id has to be
 * typed; plus a view "Therme" if a heat source is set up. Listed under "Dashboard hinzufügen" (Home Assistant 2026.5+).
 * This module is the pure part; the element is in strategy-element.ts.
 */

import { heizplanEntity, plannedRooms } from "./entities";
import type { EntityRegistryDisplayEntry } from "./hass";
import type { CardState } from "./types";

export const STRATEGY_TYPE = "heizplan";
export const STRATEGY_ELEMENT = `ll-strategy-dashboard-${STRATEGY_TYPE}`;

export interface StrategyConfig {
  type: string;
  /** one tile per room with a plan (default true) */
  show_rooms?: boolean;
}

export type Lovelace = Record<string, unknown>;

/** What the generated dashboard needs to know about a room besides the state. */
export interface RoomInfo {
  /** the climate entity exists in Home Assistant */
  exists(entityId: string): boolean;
  name(entityId: string): string;
  /** the thermostat offers presets */
  hasPresets(entityId: string): boolean;
}

const switchBadge = (entity: string, name: string, color: string): Lovelace => ({
  type: "entity",
  entity,
  name,
  show_state: true,
  show_icon: true,
  color,
  tap_action: { action: "toggle" },
});

/** A badge that is only visible while the sensor counts more than zero. */
const countBadge = (entity: string, name: string, color: string): Lovelace => ({
  type: "entity",
  entity,
  name,
  show_state: true,
  show_icon: true,
  color,
  visibility: [{ condition: "numeric_state", entity, above: 0 }],
});

/** What happens right now, over the whole width. */
const overviewView = (): Lovelace => ({
  title: "Übersicht",
  path: "uebersicht",
  icon: "mdi:home-thermometer",
  type: "panel",
  cards: [{ type: "custom:heizplan-overview-card" }],
});

/** The boiler, only when one is set up. */
const heatSourceView = (): Lovelace => ({
  title: "Therme",
  path: "therme",
  icon: "mdi:water-boiler",
  type: "sections",
  max_columns: 2,
  sections: [
    {
      type: "grid",
      column_span: 2,
      cards: [{ type: "custom:heizplan-heat-source-card", grid_options: { columns: "full" } }],
    },
  ],
});

function notLoadedView(): Lovelace {
  return {
    title: "Heizplan",
    path: "heizplan",
    icon: "mdi:calendar-clock",
    type: "sections",
    max_columns: 2,
    sections: [
      {
        type: "grid",
        cards: [
          {
            type: "markdown",
            content:
              "## Heizplan ist nicht eingerichtet oder nicht geladen\n\n" +
              "Dieses Dashboard braucht die Integration **Heizplan**. Prüfe unter " +
              "**Einstellungen → Geräte & Dienste → Heizplan**, ob sie eingerichtet und geladen " +
              "ist ([Integration öffnen](/config/integrations/integration/heizplan)), und lade " +
              "diese Seite danach neu.",
          },
        ],
      },
    ],
  };
}

/**
 * The dashboard: pure, from the state of the integration (`null`: not loaded)
 * and the entity registry. Equivalent to examples/dashboard.yaml.
 */
export function buildDashboard(
  state: CardState | null,
  registry: readonly EntityRegistryDisplayEntry[],
  rooms: RoomInfo,
  config: Partial<StrategyConfig> = {},
): Lovelace {
  if (!state) return { title: "Heizung", views: [notLoadedView()] };
  const badges: Lovelace[] = [];
  if (state.entities.active) badges.push(switchBadge(state.entities.active, "Aktiv", "green"));
  if (state.entities.away) badges.push(switchBadge(state.entities.away, "Abwesend", "blue-grey"));
  const windows = heizplanEntity(registry, "sensor", "window_open");
  if (windows) badges.push(countBadge(windows, "Fenster offen", "light-blue"));
  const doors = heizplanEntity(registry, "sensor", "doors_open");
  if (doors) badges.push(countBadge(doors, "Türen offen", "cyan"));
  const offline = heizplanEntity(registry, "sensor", "thermostats_offline");
  if (offline) badges.push(countBadge(offline, "Offline", "red"));

  const sections: Lovelace[] = [
    {
      type: "grid",
      column_span: 2,
      cards: [
        {
          type: "heading",
          heading: "Heizung",
          heading_style: "title",
          icon: "mdi:radiator",
          grid_options: { columns: "full" },
          badges,
        },
        { type: "custom:heizplan-card", title: "Wochenplan", grid_options: { columns: "full" } },
      ],
    },
  ];

  const withPlan = plannedRooms(
    state,
    (e) => rooms.exists(e),
    (e) => rooms.name(e),
  );
  if ((config.show_rooms ?? true) && withPlan.length) {
    sections.push({
      type: "grid",
      cards: [
        { type: "heading", heading: "Räume", heading_style: "subtitle" },
        ...withPlan.map((entity) => ({
          type: "tile",
          entity,
          grid_options: { columns: 6 },
          features: [
            { type: "target-temperature" },
            { type: "custom:heizplan-timeline" },
            ...(rooms.hasPresets(entity)
              ? [{ type: "climate-preset-modes", style: "dropdown" }]
              : []),
          ],
        })),
      ],
    });
  }

  return {
    title: "Heizung",
    views: [
      overviewView(),
      {
        title: "Heizplan",
        path: "heizplan",
        icon: "mdi:calendar-clock",
        type: "sections",
        max_columns: 2,
        sections,
      },
      ...(state.heat_source ? [heatSourceView()] : []),
    ],
  };
}

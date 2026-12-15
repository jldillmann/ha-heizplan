/** Version of the card bundle (set by the build, "dev" in tests). */
declare const __CARD_VERSION__: string;
export const CARD_VERSION = typeof __CARD_VERSION__ === "string" ? __CARD_VERSION__ : "dev";

/**
 * The page still runs an older (or other) card bundle than the installed
 * integration: the browser cached the old `heizplan-card.js`. Never in
 * development builds, where the version is unknown.
 */
export function isStaleCard(integrationVersion: string, cardVersion = CARD_VERSION): boolean {
  return cardVersion !== "dev" && integrationVersion !== "" && integrationVersion !== cardVersion;
}

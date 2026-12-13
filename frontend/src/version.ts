/** Version of the card bundle (set by the build, "dev" in tests). */
declare const __CARD_VERSION__: string;
export const CARD_VERSION = typeof __CARD_VERSION__ === "string" ? __CARD_VERSION__ : "dev";

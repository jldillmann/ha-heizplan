/** Version of the card bundle (set by the build, "dev" in tests). */
declare const __CARD_VERSION__: string;
export const CARD_VERSION = typeof __CARD_VERSION__ === "string" ? __CARD_VERSION__ : "dev";

interface Parsed {
  core: [number, number, number];
  pre: string[]; // prerelease identifiers, empty for a release
}

function parse(version: string): Parsed | null {
  const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/.exec(version.trim());
  if (!m) return null;
  return { core: [Number(m[1]), Number(m[2]), Number(m[3])], pre: m[4] ? m[4].split(".") : [] };
}

/** Semver order of two versions (negative: a is older); null when one is unreadable. */
function compareVersions(a: string, b: string): number | null {
  const x = parse(a);
  const y = parse(b);
  if (!x || !y) return null;
  for (let i = 0; i < 3; i++) {
    const p = x.core[i] ?? 0;
    const q = y.core[i] ?? 0;
    if (p !== q) return p < q ? -1 : 1;
  }
  if (x.pre.length === 0 || y.pre.length === 0) {
    // a prerelease is older than its release
    return x.pre.length === y.pre.length ? 0 : x.pre.length === 0 ? 1 : -1;
  }
  for (let i = 0; i < Math.max(x.pre.length, y.pre.length); i++) {
    const p = x.pre[i];
    const q = y.pre[i];
    if (p === undefined) return -1;
    if (q === undefined) return 1;
    if (p === q) continue;
    const numeric = /^\d+$/.test(p) && /^\d+$/.test(q);
    return (numeric ? Number(p) < Number(q) : p < q) ? -1 : 1;
  }
  return 0;
}

/**
 * Which action fixes a card that does not match the installed integration:
 * - `reload`: the page runs an older card than the integration (browser cache),
 * - `restart`: the card is newer than the running integration (HACS updated both,
 *   Home Assistant has not restarted yet).
 * `null` in development builds, without a version, with the same version or when
 * a version cannot be read (no guess).
 */
export function cardMismatch(
  integrationVersion: string,
  cardVersion = CARD_VERSION,
): "reload" | "restart" | null {
  if (cardVersion === "dev" || integrationVersion === "") return null;
  const order = compareVersions(cardVersion, integrationVersion);
  if (order === null || order === 0) return null;
  return order < 0 ? "reload" : "restart";
}

/**
 * Robust registration of the card's custom elements.
 *
 * Home Assistant's app installs a scoped custom element registry and replaces
 * `window.customElements` with it. On a slow device (the Companion app with an
 * empty cache) the card's bundle can run before that happens: the elements then sit
 * in the old registry, where Home Assistant never looks, and a dashboard strategy
 * fails with "Timeout waiting for strategy element … to be registered" (Home
 * Assistant waits 5 s). So each element is defined at once and then checked every
 * {@link RECHECK_MS} for {@link RECHECK_FOR_MS}: whenever the registry Home Assistant
 * uses lacks it, it is defined there again (as a subclass, since a constructor may be
 * used only once per registry).
 */

export const RECHECK_MS = 250;
export const RECHECK_FOR_MS = 60_000;

type Registry = Pick<CustomElementRegistry, "get" | "define">;
type Elements = readonly (readonly [string, CustomElementConstructor])[];

/** Define what `registry` lacks; how many were defined. Never throws: one failing element
 * must not keep the others (or the card's announcements) from being registered. */
export function defineMissing(registry: Registry, elements: Elements): number {
  let defined = 0;
  for (const [tag, ctor] of elements) {
    try {
      if (registry.get(tag)) continue;
      try {
        registry.define(tag, ctor);
      } catch {
        // this constructor is already used in this registry (or another one): a subclass is new
        registry.define(tag, class extends ctor {});
      }
      defined += 1;
    } catch (err) {
      console.warn(`Heizplan: could not register <${tag}>`, err);
    }
  }
  return defined;
}

/**
 * Define `elements` in the current registry now and keep them there while Home
 * Assistant may still swap the registry. `registry` returns the current one
 * (`window.customElements`). Returns a function that stops the checks.
 */
export function registerElements(
  elements: Elements,
  registry: () => Registry,
  timers: Pick<typeof globalThis, "setInterval" | "clearInterval"> = globalThis,
): () => void {
  defineMissing(registry(), elements);
  let elapsed = 0;
  const handle = timers.setInterval(() => {
    elapsed += RECHECK_MS;
    defineMissing(registry(), elements);
    if (elapsed >= RECHECK_FOR_MS) timers.clearInterval(handle);
  }, RECHECK_MS);
  return () => {
    timers.clearInterval(handle);
  };
}

/** A second Heizplan bundle of another version on the page (an old resource next to the new one). */
export function warnOtherVersion(
  page: { __heizplanVersion?: string; __heizplanWarned?: boolean },
  version: string,
): void {
  // without a version: a bundle older than this check
  const other = page.__heizplanVersion ?? "unbekannt";
  if (other === version || page.__heizplanWarned) return;
  page.__heizplanWarned = true;
  console.warn(
    `Heizplan: Die Karte ist doppelt eingebunden (Version ${other} ist aktiv, ${version} wird ignoriert). Prüfe die Dashboard-Ressourcen.`,
  );
}

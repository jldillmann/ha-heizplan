/*
 * Heizplan-Loader – einmalig als Dashboard-Ressource eintragen:
 *   URL: /local/heizplan/heizplan-loader.js   Typ: JavaScript-Modul
 * Lädt die Karte immer in der Version aus version.json (ohne Browser-Cache),
 * damit nach Updates nichts mehr von Hand hochgezählt werden muss.
 */
(async () => {
  let v = String(Date.now());
  try {
    const r = await fetch(`/local/heizplan/version.json?t=${Date.now()}`, { cache: "no-store" });
    if (r.ok) v = (await r.json()).version || v;
  } catch (e) {
    /* offline o. Ä.: mit Zeitstempel laden */
  }
  await import(`/local/heizplan/heizplan-card.js?v=${encodeURIComponent(v)}`);
})();

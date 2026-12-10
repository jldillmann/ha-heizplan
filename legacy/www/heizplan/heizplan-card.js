/*
 * heizplan-card v5 \u2013 Wochenplan-Editor f\u00fcr Better Thermostat
 * Wird \u00fcber /local/heizplan/heizplan-loader.js geladen (Ressource nur einmal anlegen).
 *
 * Konfiguration (alles optional):
 *   type: custom:heizplan-card
 *   title: Heizplan
 *   entities: [climate.a, climate.b]   # feste Liste statt Auto-Erkennung
 *   exclude: [climate.x]
 *   all_climate: false                 # true = alle climate-Entit\u00e4ten
 *   min_temp: 5
 *   max_temp: 30
 *   step: 0.5
 *   farbschema: nord (Standard: sanft, aktive Phase kr\u00e4ftig) | nord_kraeftig | nord_sanft | regenbogen | glut | ozean | pastell | mono
 */

const VERSION = "5.5.0";
const PKG_COMPAT = "5";
const STORE = "sensor.heizplan_speicher";
const PKG_VERSION = "sensor.heizplan_version";
const MASTER = "input_boolean.heizplan_aktiv";
const AWAY = "input_boolean.heizplan_abwesend";
const SCRIPT_SAVE = "heizplan_speichern";
const SCRIPT_SET = "heizplan_einstellungen";
const SCRIPT_RESET = "heizplan_zuruecksetzen";
const SCRIPT_BOOST = "heizplan_boost";
const SCRIPT_BACKUP = "heizplan_sichern";
const SCRIPT_URLAUB_ENDE = "heizplan_urlaub_beenden";

const DEFAULTS = {
  anwesenheit_auto: true,
  personen: [],
  abwesend_verzoegerung: 20,
  abwesend_modus: "away",
  abwesend_temperatur: 17,
  override_modus: "naechstes",
  override_stunden: 3,
  vorheizen: false,
  vorheizen_sensor: "",
  vorheizen_richtung: "",
  vorheizen_km: 5,
  fenster_hinweis: false,
  benachrichtigung: "",
  fenster_minuten: 10,
  fenster_erinnern: 10,
  aussen_entity: "",
  fenster_aussen_max: 12,
  feiertage: false,
  feiertage_kalender: "",
  feiertage_wie: 6,
  boost_minuten: 30,
  boost_temperatur: 24,
  urlaube: [],
  urlaub_ende_bei_heimkehr: true,
  stoerung_hinweis: false,
  stoerung_minuten: 60,
  reihenfolge: [],
  sicherung: false,
  sicherung_ziel: "",
  sicherung_letzte: "",
};

const DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const DAYS_LONG = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const PRESETS = {
  none: "Kein Preset",
  eco: "Eco",
  away: "Abwesend",
  boost: "Boost",
  comfort: "Komfort",
  home: "Zuhause",
  sleep: "Schlafen",
  activity: "Aktivit\u00e4t",
  baby: "Baby",
};
const PRESET_COLORS = {
  eco: "#43a047",
  away: "#78909c",
  boost: "#e53935",
  comfort: "#fb8c00",
  home: "#26a69a",
  sleep: "#5c6bc0",
  activity: "#f9a825",
  baby: "#ec407a",
};
const DIRS = { towards: "n\u00e4hert sich", away_from: "entfernt sich", stationary: "unver\u00e4ndert", arrived: "angekommen", unknown: "unbekannt" };

/* ---------- Hilfsfunktionen ---------- */

const pad = (n) => String(n).padStart(2, "0");

/* Zeitzone von Home Assistant: alle "Wanduhr"-Berechnungen (heute, jetzt, Wochentag)
   laufen in dieser Zone \u2013 auch wenn Handy/Browser gerade in einer anderen Zeitzone sind. */
let HA_TZ = null;
let _fmtTZ = null;
let _fmtKey = null;
const toHA = (inst) => {
  const d = inst instanceof Date ? inst : new Date(inst);
  if (!HA_TZ || isNaN(d)) return new Date(d);
  try {
    if (_fmtKey !== HA_TZ) {
      _fmtTZ = new Intl.DateTimeFormat("en-CA", {
        timeZone: HA_TZ, year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
      });
      _fmtKey = HA_TZ;
    }
    const parts = {};
    for (const x of _fmtTZ.formatToParts(d)) parts[x.type] = x.value;
    return new Date(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute, +parts.second);
  } catch (e) {
    return new Date(d);
  }
};
const NOW = () => toHA(new Date());
const clone = (o) => JSON.parse(JSON.stringify(o));
const toMin = (t) => {
  const [h, m] = String(t).split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};
const fromMin = (m) => {
  m = Math.max(0, Math.min(1439, m));
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
};
const fmt = (t) => (t == null || t === "" || isNaN(t) ? "\u2013" : Number(t).toFixed(1).replace(".", ","));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const wd = (d) => (d.getDay() + 6) % 7;
const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const dateForWeekday = (w) => addDays(NOW(), (w - wd(NOW()) + 7) % 7);
const dShort = (d) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.`;
const dLabel = (d) => {
  const diff = Math.round((fromIso(isoDate(d)) - fromIso(isoDate(NOW()))) / 86400000);
  const rel = diff === 0 ? "heute" : diff === 1 ? "morgen" : DAYS[wd(d)];
  return `${rel}, ${dShort(d)}`;
};
const presetName = (p) => PRESETS[p] || (p ? p.charAt(0).toUpperCase() + p.slice(1) : "");
const hhmmOf = (iso) => {
  const d = toHA(new Date(iso));
  return isNaN(d) ? "" : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/* ---------- Farbschemata ---------- */
/* stops: [Temperatur, Farbe] \u2013 dazwischen wird interpoliert */
const SCHEMES = {
  regenbogen: {
    name: "Regenbogen",
    stops: [[16, "#2f7fe0"], [18, "#1fb5c9"], [19.5, "#3cc77a"], [21, "#d9c62b"], [23, "#e2552a"]],
    presets: { eco: "#43a047", away: "#78909c", boost: "#e53935", comfort: "#fb8c00", home: "#26a69a", sleep: "#5c6bc0", activity: "#f9a825", baby: "#ec407a" },
  },
  nord: {
    name: "Nordisch",
    // inaktiv: sanft
    stops: [[16, "#5e81ac"], [18, "#81a1c1"], [19.5, "#a3c4bc"], [21, "#ebcb8b"], [22.5, "#d08770"], [24, "#bf616a"]],
    presets: { eco: "#a3be8c", away: "#9aa5b1", boost: "#bf616a", comfort: "#d08770", home: "#8fbcbb", sleep: "#6d7fa3", activity: "#ebcb8b", baby: "#b48ead" },
    // aktive Phase: kr\u00e4ftig
    active: {
      stops: [[16, "#3d6fae"], [18, "#5a8fc8"], [19.5, "#5fae9f"], [21, "#e3b34a"], [22.5, "#d9703c"], [24, "#c0434c"]],
      presets: { eco: "#78ad5e", away: "#8794a6", boost: "#c0434c", comfort: "#d9703c", home: "#47a39c", sleep: "#5565a8", activity: "#e3b34a", baby: "#a8749a" },
    },
  },
  nord_kraeftig: {
    name: "Nordisch (kr\u00e4ftig)",
    stops: [[16, "#3d6fae"], [18, "#5a8fc8"], [19.5, "#5fae9f"], [21, "#e3b34a"], [22.5, "#d9703c"], [24, "#c0434c"]],
    presets: { eco: "#78ad5e", away: "#8794a6", boost: "#c0434c", comfort: "#d9703c", home: "#47a39c", sleep: "#5565a8", activity: "#e3b34a", baby: "#a8749a" },
  },
  nord_sanft: {
    name: "Nordisch (sanft)",
    stops: [[16, "#5e81ac"], [18, "#81a1c1"], [19.5, "#a3c4bc"], [21, "#ebcb8b"], [22.5, "#d08770"], [24, "#bf616a"]],
    presets: { eco: "#a3be8c", away: "#9aa5b1", boost: "#bf616a", comfort: "#d08770", home: "#8fbcbb", sleep: "#6d7fa3", activity: "#ebcb8b", baby: "#b48ead" },
  },
  glut: {
    name: "Glut",
    stops: [[16, "#fbe9d0"], [18, "#fcc98a"], [20, "#f8994a"], [21.5, "#ec6a2c"], [23, "#c8341f"], [25, "#8a1c16"]],
    presets: { eco: "#8aa88d", away: "#b0b3b8", boost: "#8a1c16", comfort: "#e86a1c", home: "#c9a678", sleep: "#6f7396", activity: "#e0a93b", baby: "#cf8aa5" },
  },
  ozean: {
    name: "Ozean",
    stops: [[16, "#1b5e7a"], [18, "#2f8f9d"], [19.5, "#78c2b5"], [21, "#e9d8a6"], [22.5, "#ee9b6b"], [24, "#d1495b"]],
    presets: { eco: "#5fa777", away: "#94a3ab", boost: "#d1495b", comfort: "#ee9b6b", home: "#2f8f9d", sleep: "#4a5a8c", activity: "#e9c46a", baby: "#e5989b" },
  },
  pastell: {
    name: "Pastell",
    stops: [[16, "#a9c8ec"], [18, "#b5e0dc"], [19.5, "#cfe8b8"], [21, "#f7e1a1"], [22.5, "#f6bd9b"], [24, "#ef9a9a"]],
    presets: { eco: "#b9dfb0", away: "#d3d7dc", boost: "#ef9a9a", comfort: "#f6c79b", home: "#a8dcd6", sleep: "#c4c6ea", activity: "#f8de9c", baby: "#f4c2d7" },
  },
  mono: {
    name: "Monochrom",
    stops: [[16, "#dfe7ee"], [18, "#b7c8d6"], [20, "#7f9bb3"], [22, "#4d6f8c"], [24, "#25445f"]],
    presets: { eco: "#8fa89a", away: "#c4c8cc", boost: "#25445f", comfort: "#5f7f99", home: "#9db2c2", sleep: "#6b6f8a", activity: "#a39a7a", baby: "#a58d9b" },
  },
};
let SCHEME = SCHEMES.nord;

const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const tempColor = (t, pal = SCHEME) => {
  if (t == null) return "var(--divider-color, #ccc)";
  const st = pal.stops;
  if (t <= st[0][0]) return st[0][1];
  if (t >= st[st.length - 1][0]) return st[st.length - 1][1];
  for (let i = 1; i < st.length; i++) {
    if (t <= st[i][0]) {
      const [t0, c0] = st[i - 1];
      const [t1, c1] = st[i];
      const f = (t - t0) / (t1 - t0);
      const a = hex2rgb(c0);
      const b = hex2rgb(c1);
      return rgb2hex(a.map((v, k) => v + (b[k] - v) * f));
    }
  }
  return st[st.length - 1][1];
};
const slotColor = (s, pal = SCHEME) => (!s ? tempColor(null) : s.preset ? pal.presets[s.preset] || "#8d6e63" : tempColor(s.temp, pal));
/** Farbe der aktiven Phase: eigene Palette des Schemas, sonst kr\u00e4ftiger gemachte Grundfarbe */
const activeColor = (s) => (!s ? tempColor(null) : SCHEME.active ? slotColor(s, SCHEME.active) : vivid(slotColor(s)));
/** Farbe f\u00fcr die aktuelle Phase: S\u00e4ttigung kr\u00e4ftig anheben, minimal abdunkeln */
const vivid = (hex) => {
  if (!hex || !hex.startsWith("#")) return hex;
  let [r, g, b] = hex2rgb(hex).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, sat = 0;
  const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    sat = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  const s2 = Math.min(1, sat * 1.45 + 0.12);
  const l2 = Math.max(0.28, Math.min(0.62, l * 0.94));
  const q = l2 < 0.5 ? l2 * (1 + s2) : l2 + s2 - l2 * s2;
  const p2 = 2 * l2 - q;
  const f = (t) => {
    t = (t + 1) % 1;
    return t < 1 / 6 ? p2 + (q - p2) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p2 + (q - p2) * (2 / 3 - t) * 6 : p2;
  };
  return rgb2hex([f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => v * 255));
};

/** Lesbare Schriftfarbe (hell/dunkel) zur Hintergrundfarbe */
const textOn = (bg) => {
  if (!bg || !bg.startsWith("#")) return "#fff";
  const [r, g, b] = hex2rgb(bg).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.42 ? "#2b2b2b" : "#fff";
};
const slotLabel = (s) => (!s ? "\u2013" : s.preset ? presetName(s.preset) : `${fmt(s.temp)}\u00b0`);

const defaultPlan = () => ({
  enabled: true,
  days: Array.from({ length: 7 }, (_, i) =>
    i < 5
      ? [
          { t: "06:00", temp: 21 },
          { t: "08:30", temp: 18 },
          { t: "16:30", temp: 21 },
          { t: "22:00", temp: 17 },
        ]
      : [
          { t: "08:00", temp: 21 },
          { t: "23:00", temp: 17 },
        ]
  ),
  ausnahmen: {},
});

const normSlots = (d) =>
  (Array.isArray(d) ? d : [])
    .map((s) => (s.preset ? { t: String(s.t).slice(0, 5), preset: String(s.preset) } : { t: String(s.t).slice(0, 5), temp: Number(s.temp) }))
    .filter((s) => /^\d\d:\d\d$/.test(s.t) && (s.preset || !isNaN(s.temp)))
    .sort((a, b) => a.t.localeCompare(b.t));

const normPlan = (plan) => {
  const p = clone(plan || defaultPlan());
  p.enabled = p.enabled !== false;
  if (!Array.isArray(p.days) || p.days.length !== 7) p.days = defaultPlan().days;
  p.days = p.days.map(normSlots);
  const today = isoDate(NOW());
  const ex = {};
  for (const [k, v] of Object.entries(p.ausnahmen || {})) if (k >= today) ex[k] = normSlots(v);
  p.ausnahmen = ex;
  return p;
};

/* Geplante Abwesenheit: Zeitpunkte als lokale Zeit "YYYY-MM-DDTHH:MM" */
const localStamp = (d) => `${isoDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const parseStamp = (s) => {
  const [d, t] = String(s).split("T");
  const x = fromIso(d);
  const [h, m] = (t || "00:00").split(":").map(Number);
  x.setHours(h || 0, m || 0, 0, 0);
  return x;
};
const stampLabel = (s) => {
  const d = parseStamp(s);
  return `${DAYS[wd(d)]} ${dShort(d)} ${String(s).slice(11, 16)}`;
};
const OFFLINE = ["unavailable", "unknown"];
const fmtDur = (ms) => {
  const m = Math.round(ms / 60000);
  return `${Math.floor(m / 60)}:${pad(m % 60)} h`;
};
const seitLabel = (iso) => {
  const d = toHA(new Date(iso));
  if (isNaN(d)) return "";
  return isoDate(d) === isoDate(NOW()) ? hhmmOf(iso) : `${DAYS[wd(d)]} ${dShort(d)} ${hhmmOf(iso)}`;
};
const uTemp = (u, eid) => Number(u?.temps?.[eid] ?? u?.temp ?? 16);

/* Feiertage \u2013 werden bei jedem Rendern aus dem Speicher gesetzt */
let HOLI = {};
let HOLI_WD = null;
const holidayOf = (date) => (HOLI_WD != null ? HOLI[isoDate(date)] : undefined);
const baseSlots = (p, date) => (holidayOf(date) ? p.days[HOLI_WD] : p.days[wd(date)]);
const slotsOn = (p, date) => {
  const ex = p.ausnahmen?.[isoDate(date)];
  return ex != null ? ex : baseSlots(p, date);
};

/** Liest Export-JSON oder eine Sicherungs-Logdatei (eine JSON-Zeile pro Sicherung, neueste zuletzt) */
const parseBackup = (text) => {
  const tryObj = (t) => {
    try {
      const o = JSON.parse(t);
      if (o && typeof o === "object" && o.plans && typeof o.plans === "object") return o;
    } catch (e) {}
    return null;
  };
  const whole = tryObj(String(text).trim());
  if (whole) return whole;
  for (const l of String(text).split(/\r?\n/).reverse()) {
    const i = l.indexOf("{");
    if (i < 0) continue;
    const o = tryObj(l.slice(i));
    if (o) return o;
  }
  return null;
};

/* ---------- Karte ---------- */

class HeizplanCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._drafts = {};
    this._expanded = {};
    this._edit = {}; // eid -> {d: Wochentag, date: ISO | null}
    this._copy = {};
    this._busy = {};
    this._error = null;
    this._info = null;
    this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
    this.shadowRoot.addEventListener("change", (e) => this._onChange(e));
    this.shadowRoot.addEventListener("input", (e) => {
      if (e.target.classList?.contains("paste")) this._pasteText = e.target.value;
    });
  }

  setConfig(config) {
    this._config = { title: "Heizplan", min_temp: 5, max_temp: 30, step: 0.5, ...(config || {}) };
    if (this._hass) this._render();
  }

  static getStubConfig() {
    return {};
  }

  getCardSize() {
    return 3 + this._entities().length * 2;
  }

  getGridOptions() {
    return { columns: "full", min_columns: 6 };
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    HA_TZ = hass.config?.time_zone || null;
    const ents = this._entities();
    const sig = [
      hass.states[STORE],
      hass.states[MASTER]?.state,
      hass.states[AWAY]?.state,
      hass.states[PKG_VERSION]?.state,
      ents.join(","),
      ents.map((e) => `${hass.states[e]?.attributes?.preset_mode}/${hass.states[e]?.attributes?.window_open}`).join(","),
      this._showSettings ? Object.keys(hass.states).filter((e) => e.startsWith("person.")).map((e) => hass.states[e].state).join("|") : "",
      this._showSettings ? this._preInfo() + this._outdoorInfo() : "",
    ];
    const changed = first || !this._sig || sig.some((v, i) => v !== this._sig[i]);
    this._sig = sig;
    if (changed && !this._isTyping()) this._render();
    else this._updateLive();
    if (!this._timer) this._timer = setInterval(() => !this._isTyping() && this._render(), 60000);
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    this._timer = null;
  }

  _isTyping() {
    const a = this.shadowRoot.activeElement;
    return a && ["INPUT", "SELECT", "TEXTAREA"].includes(a.tagName);
  }

  /* ---------- Daten ---------- */

  _E(key) {
    const e = this._hass.states[STORE]?.attributes?.einstellungen || {};
    return e[key] !== undefined ? e[key] : DEFAULTS[key];
  }

  /** geplante Abwesenheiten, die noch nicht vorbei sind, nach Beginn sortiert */
  _urlaube() {
    const jetzt = localStamp(NOW());
    return (this._E("urlaube") || []).filter((u) => u && u.bis > jetzt).sort((a, b) => a.von.localeCompare(b.von));
  }

  _urlaubAktiv() {
    const jetzt = localStamp(NOW());
    return (this._E("urlaube") || []).find((u) => u && u.von <= jetzt && jetzt < u.bis) || null;
  }

  /** Heizdauer (hvac_action = heating) pro Tag der letzten 7 Tage aus dem Verlauf */
  async _loadStats(eid) {
    if (!this._stats) this._stats = {};
    const c = this._stats[eid];
    if (c && (c.loading || Date.now() - c.t < 10 * 60e3)) return;
    this._stats[eid] = { ...(c || {}), loading: true };
    try {
      const nowI = Date.now();
      const w = NOW();
      const seitMitternacht = ((w.getHours() * 60 + w.getMinutes()) * 60 + w.getSeconds()) * 1000;
      const startI = nowI - seitMitternacht - 6 * 86400e3;
      const res = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(startI).toISOString(),
        end_time: new Date(nowI).toISOString(),
        entity_ids: [eid],
        minimal_response: false,
        no_attributes: false,
        significant_changes_only: false,
      });
      const rows = (res && res[eid]) || [];
      const days = {};
      const add = (a, b) => {
        a = Math.max(a, startI);
        while (a < b) {
          const wa = toHA(new Date(a));
          const bisMitternacht = 86400e3 - ((wa.getHours() * 60 + wa.getMinutes()) * 60 + wa.getSeconds()) * 1000;
          const e = Math.min(b, a + Math.max(bisMitternacht, 1000));
          const k = isoDate(wa);
          days[k] = (days[k] || 0) + (e - a);
          a = e;
        }
      };
      let prevT = null;
      let prevHeat = false;
      let lastAction = null;
      for (const r of rows) {
        const t = r.lu != null ? r.lu * 1000 : Date.parse(r.last_updated || r.last_changed);
        const attrs = r.a || r.attributes;
        if (attrs && "hvac_action" in attrs) lastAction = attrs.hvac_action;
        const state = r.s ?? r.state;
        const heat = lastAction === "heating" && !OFFLINE.includes(state) && state !== "off";
        if (prevT != null && prevHeat) add(prevT, t);
        prevT = t;
        prevHeat = heat;
      }
      if (prevT != null && prevHeat) add(prevT, nowI);
      this._stats[eid] = { t: Date.now(), days, n: rows.length };
    } catch (e) {
      this._stats[eid] = { t: Date.now(), error: String(e?.message || e) };
    }
    this._render();
  }

  _statsBlock(eid) {
    this._loadStats(eid);
    const c = this._stats?.[eid];
    if (!c || (c.loading && !c.days)) return `<div class="stats sub">\u{1f525} Heizdauer wird geladen \u2026</div>`;
    if (c.error) return `<div class="stats sub">\u{1f525} Heizdauer nicht verf\u00fcgbar (${esc(c.error)})</div>`;
    if (!c.n) return `<div class="stats sub">\u{1f525} Keine Verlaufsdaten \u2013 ist der Thermostat im Recorder ausgeschlossen?</div>`;
    const heute = NOW();
    const keys = Array.from({ length: 7 }, (_, i) => isoDate(addDays(heute, i - 6)));
    const vals = keys.map((k) => c.days[k] || 0);
    const max = Math.max(...vals, 3600e3);
    const sum = vals.reduce((a, b) => a + b, 0);
    const bars = keys
      .map((k, i) => {
        const d = fromIso(k);
        const hgt = Math.round((vals[i] / max) * 100);
        const col = activeColor({ temp: 22 });
        return `<div class="sbar" title="${DAYS_LONG[wd(d)]}, ${dShort(d)}: ${fmtDur(vals[i])}">
          <div class="sfill ${i === 6 ? "today" : ""}" style="height:${Math.max(hgt, vals[i] ? 4 : 0)}%;background:${col}"></div>
          <span>${DAYS[wd(d)]}</span></div>`;
      })
      .join("");
    return `<div class="stats">
      <div class="stxt">\u{1f525} Heizdauer heute <b>${fmtDur(vals[6])}</b> \u00b7 7 Tage <b>${fmtDur(sum)}</b> <span class="sub">(\u00d8 ${fmtDur(sum / 7)}/Tag)</span></div>
      <div class="sbars">${bars}</div>
    </div>`;
  }

  _set(werte) {
    return this._call("script", SCRIPT_SET, { werte });
  }

  _entities() {
    const h = this._hass;
    if (!h) return [];
    const c = this._config || {};
    if (Array.isArray(c.entities)) return c.entities.filter((e) => h.states[e]);
    const reg = h.entities || {};
    const excl = c.exclude || [];
    return Object.keys(h.states)
      .filter((e) => e.startsWith("climate."))
      .filter((e) => c.all_climate || reg[e]?.platform === "better_thermostat")
      .filter((e) => !excl.includes(e) && !reg[e]?.hidden)
      .sort((a, b) => {
        const ord = this._order();
        const ia = ord.indexOf(a);
        const ib = ord.indexOf(b);
        return (ia < 0 ? 1e6 : ia) - (ib < 0 ? 1e6 : ib) || this._name(a).localeCompare(this._name(b), "de");
      });
  }

  /** gespeicherte Reihenfolge (lokal sofort \u00fcbernommen, bis der Speicher sie best\u00e4tigt) */
  _order() {
    const gespeichert = (this._hass?.states[STORE]?.attributes?.einstellungen || {}).reihenfolge || [];
    if (this._localOrder && JSON.stringify(this._localOrder) === JSON.stringify(gespeichert)) this._localOrder = null;
    return this._localOrder || gespeichert;
  }

  _name(eid) {
    const h = this._hass;
    const r = h.entities?.[eid];
    let area = r?.area_id;
    if (!area && r?.device_id) area = h.devices?.[r.device_id]?.area_id;
    return (area && h.areas?.[area]?.name) || h.states[eid]?.attributes?.friendly_name || eid;
  }

  /** Temperaturen der BT-Presets: Attribut bt_preset_temperatures oder number-Entit\u00e4ten des Ger\u00e4ts */
  _presetTemps(eid) {
    const h = this._hass;
    if (!this._ptCache || this._ptCache.h !== h) this._ptCache = { h, m: {} };
    if (this._ptCache.m[eid]) return this._ptCache.m[eid];
    const out = {};
    const st = h.states[eid];
    let raw = st?.attributes?.bt_preset_temperatures;
    if (typeof raw === "string") {
      try { raw = JSON.parse(raw); } catch (e) { raw = null; }
    }
    if (raw && typeof raw === "object") {
      for (const [k, v] of Object.entries(raw)) if (!isNaN(Number(v))) out[String(k).toLowerCase()] = Number(v);
    }
    const reg = h.entities || {};
    const dev = reg[eid]?.device_id;
    if (dev) {
      const namen = { eco: ["eco"], away: ["away", "abwesend"], boost: ["boost"], comfort: ["comfort", "komfort"], home: ["home", "zuhause"], sleep: ["sleep", "schlaf"], activity: ["activity", "aktiv"], baby: ["baby"] };
      for (const e of Object.keys(h.states)) {
        if (!e.startsWith("number.") || reg[e]?.device_id !== dev) continue;
        const txt = `${e} ${reg[e]?.translation_key || ""} ${h.states[e].attributes?.friendly_name || ""}`.toLowerCase();
        if (!txt.includes("preset") && !txt.includes("voreinstellung")) continue;
        for (const [k, keys] of Object.entries(namen)) {
          if (out[k] == null && keys.some((n) => txt.includes(n)) && !isNaN(Number(h.states[e].state))) out[k] = Number(h.states[e].state);
        }
      }
    }
    this._ptCache.m[eid] = out;
    return out;
  }

  /** Beschriftung eines Zeitfensters: Temperatur bzw. "Eco 18\u00b0" */
  _lbl(s, eid) {
    if (!s) return "\u2013";
    if (!s.preset) return `${fmt(s.temp)}\u00b0`;
    const t = eid ? this._presetTemps(eid)[s.preset] : undefined;
    return t != null ? `${presetName(s.preset)} ${fmt(t)}\u00b0` : presetName(s.preset);
  }

  _presets(eid) {
    return (this._hass.states[eid]?.attributes?.preset_modes || []).filter((p) => p && p !== "none");
  }

  _stored(eid) {
    const plans = this._hass.states[STORE]?.attributes?.plans || {};
    return plans[eid] ? normPlan(plans[eid]) : null;
  }

  _override(eid) {
    const o = this._hass.states[STORE]?.attributes?.overrides?.[eid];
    if (!o) return null;
    if (o.bis === "" || o.bis == null) return { ...o, unbegrenzt: true };
    const bis = new Date(o.bis);
    return bis > new Date() ? { ...o, bisDate: toHA(bis) } : null;
  }

  _plan(eid) {
    return this._drafts[eid] || this._stored(eid) || defaultPlan();
  }

  _draft(eid) {
    if (!this._drafts[eid]) this._drafts[eid] = clone(this._plan(eid));
    if (!this._drafts[eid].ausnahmen) this._drafts[eid].ausnahmen = {};
    return this._drafts[eid];
  }

  /** Slot-Array, das der Editor gerade bearbeitet */
  _editSlots(eid) {
    const ed = this._edit[eid];
    const p = this._draft(eid);
    if (ed.date) {
      if (!p.ausnahmen[ed.date]) p.ausnahmen[ed.date] = clone(baseSlots(p, fromIso(ed.date)));
      return p.ausnahmen[ed.date];
    }
    return p.days[ed.d];
  }

  _openEdit(eid, d, date) {
    this._expanded[eid] = true;
    this._edit[eid] = { d, date: date || null };
    this._copy[eid] = new Set();
    if (date) this._editSlots(eid); // Ausnahme anlegen
  }

  _segments(p, date) {
    let carry = null;
    for (let i = 1; i <= 7; i++) {
      const s = slotsOn(p, addDays(date, -i));
      if (s.length) {
        carry = s[s.length - 1];
        break;
      }
    }
    const segs = [];
    let start = 0;
    let cur = carry;
    for (const s of slotsOn(p, date)) {
      const m = toMin(s.t);
      if (m > start) segs.push({ from: start, to: m, s: cur });
      start = Math.max(start, m);
      cur = s;
    }
    segs.push({ from: start, to: 1440, s: cur });
    return segs.filter((x) => x.to > x.from);
  }

  _now(p) {
    const now = NOW();
    const m = now.getHours() * 60 + now.getMinutes();
    const seg = this._segments(p, now).find((x) => m >= x.from && m < x.to);
    let next = slotsOn(p, now).find((s) => toMin(s.t) > m);
    let nextDay = null;
    if (!next) {
      for (let i = 1; i <= 7 && !next; i++) {
        const s = slotsOn(p, addDays(now, i));
        if (s.length) {
          next = s[0];
          nextDay = i;
        }
      }
    }
    return { cur: seg?.s, next, nextDay };
  }

  /* ---------- Aktionen ---------- */

  async _call(domain, service, data, eid) {
    if (eid) this._busy[eid] = true;
    this._error = null;
    try {
      await this._hass.callService(domain, service, data);
      return true;
    } catch (err) {
      this._error = `${domain}.${service} fehlgeschlagen: ${err?.message || err}`;
      return false;
    } finally {
      if (eid) this._busy[eid] = false;
      this._render();
    }
  }

  async _save(eid, plan) {
    this._busy[eid] = true;
    this._render();
    const ok = await this._call("script", SCRIPT_SAVE, { thermostat: eid, plan: plan ? normPlan(plan) : null }, eid);
    if (ok) {
      delete this._drafts[eid];
      this._render();
    }
  }

  _exportData() {
    const a = this._hass.states[STORE]?.attributes || {};
    return { heizplan_backup: 5, zeit: new Date().toISOString(), plans: clone(a.plans || {}), einstellungen: clone(a.einstellungen || {}) };
  }

  _export() {
    const data = this._exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `heizplan-sicherung-${isoDate(NOW())}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1000);
    this._info = `${Object.keys(data.plans).length} Pl\u00e4ne exportiert.`;
    this._render();
  }

  async _copyExport() {
    const txt = JSON.stringify(this._exportData());
    try {
      await navigator.clipboard.writeText(txt);
      this._info = "Sicherung in die Zwischenablage kopiert.";
    } catch (e) {
      this._showPaste = true;
      this._pasteText = txt;
      this._info = "Kopieren nicht erlaubt \u2013 Text unten markieren und kopieren.";
    }
    this._render();
  }

  _prepareImport(text) {
    const o = parseBackup(text);
    if (!o) {
      this._error = "Keine g\u00fcltige Heizplan-Sicherung gefunden.";
      this._import = null;
    } else {
      const plans = {};
      for (const [k, v] of Object.entries(o.plans)) if (k.startsWith("climate.")) plans[k] = normPlan(v);
      const einst = o.einstellungen && typeof o.einstellungen === "object" ? { ...o.einstellungen } : null;
      if (einst) delete einst.sicherung_letzte;
      this._import = { zeit: o.zeit, plans, einst, mitEinst: !!einst };
      this._error = null;
    }
    this._render();
  }

  async _doImport() {
    const imp = this._import;
    if (!imp) return;
    const entries = Object.entries(imp.plans);
    this._importing = true;
    this._render();
    let ok = 0;
    for (const [eid, plan] of entries) {
      try {
        await this._hass.callService("script", SCRIPT_SAVE, { thermostat: eid, plan });
        delete this._drafts[eid];
        ok++;
      } catch (e) {
        this._error = `Import bei ${eid} fehlgeschlagen: ${e?.message || e}`;
      }
    }
    if (imp.einst && imp.mitEinst) await this._hass.callService("script", SCRIPT_SET, { werte: imp.einst }).catch(() => {});
    this._importing = false;
    this._import = null;
    this._info = `${ok} von ${entries.length} Pl\u00e4nen wiederhergestellt${imp.einst && imp.mitEinst ? " (inkl. Einstellungen)" : ""}.`;
    this._render();
  }

  _onClick(e) {
    const el = e.target.closest("[data-a]");
    if (!el || el.disabled) return;
    const { a, e: eid } = el.dataset;
    const d = el.dataset.d != null ? Number(el.dataset.d) : null;
    const i = el.dataset.i != null ? Number(el.dataset.i) : null;
    const cfg = this._config;

    switch (a) {
      /* global */
      case "master":
        this._call("input_boolean", "toggle", { entity_id: MASTER });
        return;
      case "away":
        this._call("input_boolean", "toggle", { entity_id: AWAY });
        return;
      case "settings":
        this._showSettings = !this._showSettings;
        break;
      case "urlaub":
        this._showUrlaub = !this._showUrlaub;
        break;
      case "unew": {
        const t = addDays(NOW(), 1);
        this._uDraft = {
          id: `u${Date.now()}`,
          name: "",
          von: `${isoDate(t)}T08:00`,
          bis: `${isoDate(addDays(t, 3))}T18:00`,
          temp: 16,
          temps: {},
          neu: true,
        };
        this._uErr = null;
        this._showUrlaub = true;
        break;
      }
      case "uedit": {
        const u = (this._E("urlaube") || []).find((x) => x.id === el.dataset.id);
        if (u) this._uDraft = { temps: {}, ...clone(u) };
        this._uErr = null;
        break;
      }
      case "ucancel":
        this._uDraft = null;
        break;
      case "ustep": {
        const k = el.dataset.k;
        const d = this._uDraft;
        const cur = k === "__all" ? Number(d.temp) : uTemp(d, k);
        const v = Math.max(5, Math.min(25, Math.round((cur + Number(el.dataset.v)) * 10) / 10));
        if (k === "__all") d.temp = v;
        else d.temps[k] = v;
        break;
      }
      case "ureset":
        delete this._uDraft.temps[el.dataset.k];
        break;
      case "usave": {
        const d = this._uDraft;
        const jetzt = localStamp(NOW());
        if (!(d.von < d.bis)) {
          this._uErr = "Das Ende muss nach dem Beginn liegen.";
          break;
        }
        if (d.bis <= jetzt) {
          this._uErr = "Das Ende liegt in der Vergangenheit.";
          break;
        }
        const eintrag = { id: d.id, name: (d.name || "").trim(), von: d.von, bis: d.bis, temp: Number(d.temp), temps: d.temps || {} };
        const liste = (this._E("urlaube") || []).filter((u) => u.id !== d.id && u.bis > jetzt);
        liste.push(eintrag);
        liste.sort((a, b) => a.von.localeCompare(b.von));
        this._uDraft = null;
        this._set({ urlaube: liste });
        return;
      }
      case "udel": {
        const u = (this._E("urlaube") || []).find((x) => x.id === el.dataset.id);
        if (u && confirm(`Abwesenheit ${u.name ? "\u201e" + u.name + "\u201c " : ""}l\u00f6schen?`)) {
          this._set({ urlaube: (this._E("urlaube") || []).filter((x) => x.id !== el.dataset.id) });
          if (this._uDraft?.id === el.dataset.id) this._uDraft = null;
        }
        return;
      }
      case "uend":
        this._call("script", SCRIPT_URLAUB_ENDE, {});
        return;
      case "ord": {
        const list = this._entities();
        const i = list.indexOf(eid);
        const j = el.dataset.v === "top" ? 0 : i + Number(el.dataset.v);
        if (i < 0 || j < 0 || j >= list.length || i === j) return;
        const [x] = list.splice(i, 1);
        list.splice(j, 0, x);
        this._localOrder = list;
        this._render();
        this._set({ reihenfolge: list });
        return;
      }
      case "ordreset":
        this._localOrder = [];
        this._render();
        this._set({ reihenfolge: [] });
        return;
      case "sgrp":
        this._groups[el.dataset.g] = !this._gOpen(el.dataset.g);
        break;
      case "close-error":
        this._error = null;
        break;
      case "close-info":
        this._info = null;
        break;

      /* Einstellungen */
      case "sbool":
        this._set({ [el.dataset.k]: !this._E(el.dataset.k) });
        return;
      case "sopt":
        this._set({ [el.dataset.k]: isNaN(el.dataset.v) ? el.dataset.v : Number(el.dataset.v) });
        return;
      case "snum": {
        const k = el.dataset.k;
        const v = Math.round((Number(this._E(k)) + Number(el.dataset.v)) * 10) / 10;
        this._set({ [k]: Math.max(Number(el.dataset.min), Math.min(Number(el.dataset.max), v)) });
        return;
      }
      case "person": {
        const all = Object.keys(this._hass.states).filter((x) => x.startsWith("person."));
        let sel = (this._E("personen") || []).filter((x) => all.includes(x));
        if (!sel.length) sel = [...all];
        sel = sel.includes(el.dataset.p) ? sel.filter((x) => x !== el.dataset.p) : [...sel, el.dataset.p];
        if (!sel.length) return; // mindestens eine Person
        this._set({ personen: sel.length === all.length ? [] : sel });
        return;
      }
      case "export":
        this._export();
        return;
      case "copy":
        this._copyExport();
        return;
      case "pasteimport":
        this._prepareImport(this.shadowRoot.querySelector("textarea.paste")?.value || "");
        return;
      case "impeinst":
        if (this._import) this._import.mitEinst = !this._import.mitEinst;
        break;
      case "doimport":
        this._doImport();
        return;
      case "cancelimport":
        this._import = null;
        break;
      case "addfile":
        history.pushState(null, "", "/config/integrations/dashboard/add?domain=file");
        window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
        return;
      case "copypath":
        navigator.clipboard?.writeText("/config/heizplan_sicherung.log").then(
          () => { this._info = "Pfad kopiert."; this._render(); },
          () => {}
        );
        return;
      case "backupnow":
        this._call("script", SCRIPT_BACKUP, {});
        return;

      /* Raum */
      case "expand":
        this._expanded[eid] = !this._expanded[eid];
        break;
      case "enabled": {
        const base = this._stored(eid) || defaultPlan();
        base.enabled = !base.enabled;
        if (this._drafts[eid]) this._drafts[eid].enabled = base.enabled;
        this._save(eid, base);
        return;
      }
      case "reset":
        this._call("script", SCRIPT_RESET, { thermostat: eid }, eid);
        return;
      case "boost":
        this._call("script", SCRIPT_BOOST, { thermostat: eid }, eid);
        return;
      case "tgt": {
        const cur = Number(this._hass.states[eid].attributes.temperature);
        if (isNaN(cur)) return;
        const v = Math.max(cfg.min_temp, Math.min(cfg.max_temp, Math.round((cur + Number(el.dataset.v)) * 10) / 10));
        this._call("climate", "set_temperature", { entity_id: eid, temperature: v });
        return;
      }
      case "day": {
        const ed = this._edit[eid];
        const date = dateForWeekday(d);
        const key = isoDate(date);
        if (ed && ed.d === d && (ed.date === null || ed.date === key)) {
          this._edit[eid] = null;
        } else {
          this._openEdit(eid, d, this._plan(eid).ausnahmen?.[key] ? key : null);
        }
        break;
      }
      case "onlydate": {
        const date = fromIso(el.dataset.date);
        this._openEdit(eid, wd(date), el.dataset.date);
        break;
      }
      case "mode": {
        const ed = this._edit[eid];
        if (el.dataset.m === "woche") this._edit[eid] = { d: ed.d, date: null };
        else this._openEdit(eid, ed.d, isoDate(dateForWeekday(ed.d)));
        break;
      }
      case "drop-ex": {
        const ed = this._edit[eid];
        delete this._draft(eid).ausnahmen[ed.date];
        this._edit[eid] = isoDate(dateForWeekday(ed.d)) === ed.date ? { d: ed.d, date: null } : null;
        break;
      }
      case "close-ed":
        this._edit[eid] = null;
        break;
      case "add": {
        const day = this._editSlots(eid);
        const last = day[day.length - 1];
        const t = last ? fromMin(Math.min(toMin(last.t) + 60, 1439)) : "12:00";
        day.push(last?.preset ? { t, preset: last.preset } : { t, temp: last ? last.temp : 20 });
        day.sort((x, y) => x.t.localeCompare(y.t));
        break;
      }
      case "del":
        this._editSlots(eid).splice(i, 1);
        break;
      case "step": {
        const s = this._editSlots(eid)[i];
        s.temp = Math.max(cfg.min_temp, Math.min(cfg.max_temp, Math.round((s.temp + Number(el.dataset.v)) * 10) / 10));
        break;
      }
      case "copyday": {
        const set = this._copy[eid] || (this._copy[eid] = new Set());
        const t = Number(el.dataset.t);
        set.has(t) ? set.delete(t) : set.add(t);
        break;
      }
      case "preset": {
        const map = { werktage: [0, 1, 2, 3, 4], wochenende: [5, 6], alle: [0, 1, 2, 3, 4, 5, 6] };
        this._copy[eid] = new Set(map[el.dataset.p].filter((x) => x !== this._edit[eid].d));
        break;
      }
      case "apply": {
        const p = this._draft(eid);
        const src = p.days[this._edit[eid].d];
        for (const t of this._copy[eid] || []) p.days[t] = clone(src);
        this._copy[eid] = new Set();
        break;
      }
      case "save":
        this._save(eid, this._drafts[eid] || this._plan(eid));
        return;
      case "discard":
        delete this._drafts[eid];
        this._edit[eid] = null;
        break;
      case "delete":
        if (confirm(`Plan f\u00fcr ${this._name(eid)} wirklich l\u00f6schen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`)) {
          delete this._drafts[eid];
          this._save(eid, null);
        }
        return;
      default:
        return;
    }
    this._render();
  }

  _onChange(e) {
    const el = e.target;
    const { a, e: eid } = el.dataset || {};
    const i = Number(el.dataset?.i);
    if (a === "hh" || a === "mm") {
      const day = this._editSlots(eid);
      const [hh, mm] = day[i].t.split(":");
      day[i].t = a === "hh" ? `${el.value}:${mm}` : `${hh}:${el.value}`;
      day.sort((x, y) => x.t.localeCompare(y.t));
    } else if (a === "temp") {
      const v = parseFloat(String(el.value).replace(",", "."));
      const c = this._config;
      if (!isNaN(v)) this._editSlots(eid)[i].temp = Math.max(c.min_temp, Math.min(c.max_temp, v));
    } else if (a === "kind") {
      const day = this._editSlots(eid);
      const s = day[i];
      day[i] = el.value === "__temp" ? { t: s.t, temp: s.temp ?? 20 } : { t: s.t, preset: el.value };
    } else if (a === "copyfrom" && el.value) {
      this._draft(eid).days = clone(this._plan(el.value).days);
    } else if (a === "newdate" && el.value) {
      const date = fromIso(el.value);
      this._openEdit(eid, wd(date), el.value);
    } else if (a === "nowpreset") {
      el.blur();
      this._call("climate", "set_preset_mode", { entity_id: eid, preset_mode: el.value });
      return;
    } else if (a === "uname" && this._uDraft) {
      this._uDraft.name = el.value;
      return;
    } else if ((a === "udate" || a === "uhh" || a === "umm") && this._uDraft) {
      const f = el.dataset.f;
      const [dpart, tpart] = this._uDraft[f].split("T");
      const [hh, mm] = tpart.split(":");
      if (a === "udate" && /^\d{4}-\d\d-\d\d$/.test(el.value)) this._uDraft[f] = `${el.value}T${hh}:${mm}`;
      if (a === "uhh") this._uDraft[f] = `${dpart}T${el.value}:${mm}`;
      if (a === "umm") this._uDraft[f] = `${dpart}T${hh}:${el.value}`;
      this._uErr = null;
    } else if (a === "sprox") {
      el.blur();
      this._set({ vorheizen_sensor: el.value, vorheizen_richtung: el.value ? this._directionFor(el.value) : "" });
      return;
    } else if (a === "stxt") {
      el.blur();
      this._set({ [el.dataset.k]: el.value });
      return;
    } else if (a === "importfile") {
      const f = el.files?.[0];
      if (f) f.text().then((t) => this._prepareImport(t));
      el.value = "";
      return;
    } else {
      return;
    }
    el.blur();
    this._render();
  }

  /* ---------- Rendering: Bausteine ---------- */

  _updateLive() {
    const root = this.shadowRoot;
    for (const eid of this._entities()) {
      const st = this._hass.states[eid];
      const box = root.querySelector(`[data-room="${CSS.escape(eid)}"]`);
      if (!box || !st) continue;
      box.querySelectorAll(".live-cur").forEach((n) => (n.textContent = fmt(st.attributes.current_temperature)));
      box.querySelectorAll(".live-tgt").forEach((n) => (n.textContent = fmt(st.attributes.temperature)));
      box.querySelector(".live-act")?.classList.toggle("heating", st.attributes.hvac_action === "heating");
    }
  }

  _bar(p, date, showNow, eid, grid = false) {
    const now = NOW();
    const cw = this.getBoundingClientRect().width || 800;
    const barPx = Math.max(200, cw - (cw < 560 ? 76 : 110));
    const nowM = now.getHours() * 60 + now.getMinutes();
    const uJetzt = showNow && eid && this._stored(eid) && !!this._urlaubAktiv();
    const segs = this._segments(p, date)
      .map((x) => {
        const w = ((x.to - x.from) / 1440) * 100;
        const lbl = this._lbl(x.s, eid);
        const isCur = showNow && !uJetzt && nowM >= x.from && nowM < x.to;
        // Beschriftung nach tats\u00e4chlicher Breite w\u00e4hlen: voll -> kompakt -> nichts
        const px = (w / 100) * barPx;
        const passt = (txt, fs = 6.6) => px >= txt.length * fs + 8;
        const pt = x.s?.preset ? this._presetTemps(eid)[x.s.preset] : undefined;
        const kompaktT = (t) => `${Number.isInteger(Number(t)) ? Number(t) : fmt(t)}\u00b0`;
        const varianten = !x.s
          ? []
          : x.s.preset
            ? [lbl, pt != null ? `${presetName(x.s.preset)} ${kompaktT(pt)}` : null, pt != null ? kompaktT(pt) : null, presetName(x.s.preset)]
            : [lbl, kompaktT(x.s.temp)];
        const text = varianten.find((t) => t && passt(t)) || "";
        const zeit = x.from > 0 && grid && passt("00:00", 5.6) ? `<small>${fromMin(x.from)}</small>` : "";
        const label = text ? `<span class="sl">${zeit}<b>${esc(text)}</b></span>` : "";
        const bg = isCur && x.s ? activeColor(x.s) : slotColor(x.s);
        const fg = textOn(bg);
        const cls = [x.s ? "" : "none", x.s?.preset ? "pre" : "", fg === "#fff" ? "" : "dark", showNow ? (isCur ? "cur" : "rest") : ""].join(" ");
        return `<div class="seg ${cls}" style="left:${(x.from / 1440) * 100}%;width:${w}%;background:${bg};color:${fg}" title="${fromMin(x.from)}\u2013${x.to === 1440 ? "24:00" : fromMin(x.to)} \u00b7 ${esc(lbl)}${isCur ? " (jetzt)" : ""}">${label}</div>`;
      })
      .join("");
    const tagA = `${isoDate(date)}T00:00`;
    const tagE = `${isoDate(addDays(date, 1))}T00:00`;
    const jetzt = localStamp(now);
    const ov = eid && this._stored(eid)
      ? this._urlaube()
          .filter((u) => u.von < tagE && u.bis > tagA)
          .map((u) => {
            const from = u.von > tagA ? toMin(u.von.slice(11)) : 0;
            const to = u.bis < tagE ? toMin(u.bis.slice(11)) : 1440;
            if (to <= from) return "";
            const w = ((to - from) / 1440) * 100;
            const t = uTemp(u, eid);
            const aktiv = u.von <= jetzt && jetzt < u.bis && showNow;
            const bg = aktiv ? activeColor({ temp: t }) : slotColor({ temp: t });
            return `<div class="seg uov ${textOn(bg) === "#fff" ? "" : "dark"} ${aktiv ? "cur" : ""}" style="left:${(from / 1440) * 100}%;width:${w}%;background-color:${bg};color:${textOn(bg)}" title="\u{1f9f3} ${esc(u.name || "Abwesenheit")} \u00b7 ${fmt(t)} \u00b0C">${w > 9 ? `<span>\u{1f9f3} ${fmt(t)}\u00b0</span>` : ""}</div>`;
          })
          .join("")
      : "";
    const raster = grid ? [3, 6, 9, 12, 15, 18, 21].map((hh) => `<i class="gl ${hh % 6 ? "" : "maj"}" style="left:${(hh / 24) * 100}%"></i>`).join("") : "";
    return `<div class="bar ${showNow ? "live" : ""} ${grid ? "big" : ""}">${segs}${ov}${raster}${showNow ? `<div class="now" style="left:${(nowM / 1440) * 100}%"></div>` : ""}</div>`;
  }

  _minuteOpts(cur) {
    const set = new Set(Array.from({ length: 12 }, (_, i) => pad(i * 5)));
    set.add(cur);
    return [...set].sort().map((m) => `<option ${m === cur ? "selected" : ""}>${m}</option>`).join("");
  }

  _editor(eid, p) {
    const c = this._config;
    const ed = this._edit[eid];
    const d = ed.d;
    const isEx = !!ed.date;
    const date = isEx ? fromIso(ed.date) : dateForWeekday(d);
    const inWeek = isoDate(dateForWeekday(d)) === isoDate(date);
    const slotsArr = isEx ? p.ausnahmen?.[ed.date] || baseSlots(p, date) : p.days[d];
    const presets = this._presets(eid);
    const hol = holidayOf(date);
    const slots = slotsArr
      .map((s, i) => {
        const at = `data-e="${eid}" data-i="${i}"`;
        const kind = presets.length
          ? `<select class="kind" data-a="kind" ${at}>
              <option value="__temp" ${s.preset ? "" : "selected"}>Temperatur</option>
              ${presets.map((pr) => `<option value="${esc(pr)}" ${s.preset === pr ? "selected" : ""}>${esc(this._lbl({ preset: pr }, eid))}</option>`).join("")}
            </select>`
          : "";
        const val = s.preset
          ? ""
          : `<div class="stepper">
              <button data-a="step" data-v="-${c.step}" ${at} aria-label="k\u00e4lter">\u2212</button>
              <input class="tval" inputmode="decimal" value="${fmt(s.temp)}" data-a="temp" ${at}><span class="unit">\u00b0C</span>
              <button data-a="step" data-v="${c.step}" ${at} aria-label="w\u00e4rmer">+</button>
            </div>`;
        return `
        <div class="slot">
          <span class="dot" style="background:${slotColor(s)}"></span>
          <span class="hhmm">
            <select data-a="hh" ${at} aria-label="Stunde">${Array.from({ length: 24 }, (_, h) => `<option ${pad(h) === s.t.slice(0, 2) ? "selected" : ""}>${pad(h)}</option>`).join("")}</select>
            <span class="colon">:</span>
            <select data-a="mm" ${at} aria-label="Minute">${this._minuteOpts(s.t.slice(3, 5))}</select>
            <span class="uhr">Uhr</span>
          </span>
          ${kind}${val}
          <button class="icon del" data-a="del" ${at} title="Zeitfenster l\u00f6schen">\u2715</button>
        </div>`;
      })
      .join("");

    const sel = this._copy[eid] || new Set();
    const footer = !isEx
      ? `<div class="copy">
          <span class="lbl">${DAYS[d]} kopieren nach</span>
          <div class="chips">${DAYS.map(
            (n, t) => `<button class="chip ${sel.has(t) ? "on" : ""}" ${t === d ? "disabled" : ""} data-a="copyday" data-e="${eid}" data-t="${t}">${n}</button>`
          ).join("")}</div>
          <div class="chips">
            <button class="chip" data-a="preset" data-p="werktage" data-e="${eid}">Werktage</button>
            <button class="chip" data-a="preset" data-p="wochenende" data-e="${eid}">Wochenende</button>
            <button class="chip" data-a="preset" data-p="alle" data-e="${eid}">Alle</button>
            <button class="primary small" ${sel.size ? "" : "disabled"} data-a="apply" data-e="${eid}">\u00dcbernehmen</button>
          </div>
        </div>`
      : `<div class="copy">
          <span class="lbl">Gilt nur am ${DAYS_LONG[wd(date)]}, ${dShort(date)}${hol ? ` (Feiertag: ${esc(hol)})` : ""} \u2013 danach wieder der normale Plan. Wird mit \u201eSpeichern\u201c \u00fcbernommen.</span>
          <div class="chips"><button class="ghost danger" data-a="drop-ex" data-e="${eid}">Ausnahme entfernen</button></div>
        </div>`;

    const header = inWeek
      ? `<div class="seg-ctl">
          <button class="${!isEx ? "on" : ""}" data-a="mode" data-m="woche" data-e="${eid}">Jeden ${DAYS_LONG[d]}</button>
          <button class="${isEx ? "on" : ""}" data-a="mode" data-m="datum" data-e="${eid}">Nur ${dLabel(date)}</button>
        </div>`
      : `<div class="ed-title">Ausnahme ${DAYS_LONG[wd(date)]}, ${dShort(date)}${date.getFullYear()} <button class="icon" data-a="close-ed" data-e="${eid}">\u2715</button></div>`;

    return `
      <div class="editor ${isEx ? "ex" : ""}">
        ${header}
        ${!isEx && hol === undefined && HOLI_WD === d ? `<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>` : ""}
        ${slots || `<div class="hint">Keine Zeitfenster \u2013 es gilt die letzte Vorgabe vom Vortag.</div>`}
        <button class="ghost" data-a="add" data-e="${eid}">+ Zeitfenster</button>
        ${footer}
      </div>`;
  }

  _exceptionList(eid, p) {
    const ed = this._edit[eid];
    const keys = Object.keys(p.ausnahmen || {}).sort();
    const today = NOW();
    const opts = Array.from({ length: 60 }, (_, n) => addDays(today, n))
      .filter((dt) => !keys.includes(isoDate(dt)))
      .map((dt) => `<option value="${isoDate(dt)}">${DAYS[wd(dt)]}, ${dShort(dt)}${holidayOf(dt) ? " \u{1f389}" : ""}</option>`)
      .join("");
    const outOfWeek = ed?.date && isoDate(dateForWeekday(ed.d)) !== ed.date;
    return `
      <div class="exlist">
        <span class="lbl">Einmalige Ausnahmen:</span>
        ${keys.map((k) => `<button class="chip exchip ${ed?.date === k ? "on" : ""}" data-a="onlydate" data-e="${eid}" data-date="${k}">\u2605 ${dLabel(fromIso(k))}</button>`).join("") || `<span class="sub">keine</span>`}
        <select class="newdate" data-a="newdate" data-e="${eid}">
          <option value="">+ Datum w\u00e4hlen \u2026</option>${opts}
        </select>
      </div>
      ${outOfWeek ? this._editor(eid, p) : ""}`;
  }

  _room(eid, ents) {
    const h = this._hass;
    const st = h.states[eid];
    const stored = this._stored(eid);
    const p = this._plan(eid);
    const dirty = !!this._drafts[eid];
    const open = !!this._expanded[eid];
    const today = NOW();
    const tomorrow = addDays(today, 1);
    const ed = this._edit[eid];
    const enabled = stored ? stored.enabled : false;
    const heating = st.attributes.hvac_action === "heating";
    const away = h.states[AWAY]?.state === "on";
    const ovr = stored && enabled ? this._override(eid) : null;
    const { cur, next, nextDay } = this._now(p);
    const presets = this._presets(eid);
    const curPreset = st.attributes.preset_mode || "none";
    const holToday = holidayOf(today);

    let status;
    const offline = OFFLINE.includes(st.state);
    if (offline) status = `<span class="badge offline">\u26a0 nicht erreichbar seit ${seitLabel(st.last_changed)}</span>`;
    else if (!stored) status = `<span class="badge muted">kein Plan</span>`;
    else if (!enabled) status = `<span class="badge muted">pausiert</span>`;
    else if (ovr && ovr.art === "boost")
      status = `<span class="badge boost">\u{1f680} Boost bis ${hhmmOf(ovr.bis)}</span><button class="link" data-a="reset" data-e="${eid}">Beenden</button>`;
    else if (ovr)
      status = `<span class="badge hand">\u270b Manuell ${ovr.unbegrenzt ? "bis Zur\u00fccksetzen" : `bis ${ovr.bisDate.toDateString() === today.toDateString() ? "" : DAYS[wd(ovr.bisDate)] + " "}${hhmmOf(ovr.bis)}`}</span>
        <button class="link" data-a="reset" data-e="${eid}">Zur\u00fcck zum Plan</button>`;
    else if (this._urlaubAktiv()) {
      const u = this._urlaubAktiv();
      status = `<span class="badge away">\u{1f9f3} bis ${stampLabel(u.bis)}</span><span class="curpill" style="background:${activeColor({ temp: uTemp(u, eid) })};color:${textOn(activeColor({ temp: uTemp(u, eid) }))}">${fmt(uTemp(u, eid))}\u00b0</span>`;
    } else if (away) status = `<span class="badge away">Abwesend</span>`;
    else
      status = `<span class="curpill" style="background:${activeColor(cur)};color:${textOn(activeColor(cur))}">${esc(this._lbl(cur, eid))}</span><span class="sub">${next ? `\u2192 ${nextDay ? DAYS[wd(addDays(today, nextDay))] + " " : "ab "}${next.t} ${esc(this._lbl(next, eid))}` : ""}</span>`;

    const exToday = p.ausnahmen?.[isoDate(today)] != null;

    const week = open
      ? `<div class="week">
          ${this._statsBlock(eid)}
          <div class="nowctl">
            <span class="lbl">Jetzt manuell:</span>
            <div class="stepper">
              <button data-a="tgt" data-v="-${this._config.step}" data-e="${eid}">\u2212</button>
              <span class="tnow"><span class="live-tgt">${fmt(st.attributes.temperature)}</span> \u00b0C</span>
              <button data-a="tgt" data-v="${this._config.step}" data-e="${eid}">+</button>
            </div>
            ${presets.length
              ? `<select data-a="nowpreset" data-e="${eid}">
                  ${["none", ...presets].map((pr) => `<option value="${esc(pr)}" ${curPreset === pr ? "selected" : ""}>${esc(pr === "none" ? presetName(pr) : this._lbl({ preset: pr }, eid))}</option>`).join("")}
                </select>`
              : ""}
            ${stored && enabled && !offline && !(ovr && ovr.art === "boost") ? `<button class="chip" data-a="boost" data-e="${eid}">\u{1f680} Boost ${Number(this._E("boost_minuten")).toFixed(0)} min</button>` : ""}
          </div>
          <div class="row ruler top"><span class="dn"></span><div class="ticks2">${Array.from({ length: 9 }, (_, i) => `<span class="${i % 2 ? "minor" : ""}" style="left:${(i / 8) * 100}%">${pad(i * 3)}</span>`).join("")}</div></div>
          ${DAYS.map((n, d) => {
            const date = dateForWeekday(d);
            const isT = d === wd(today);
            const key = isoDate(date);
            const ex = p.ausnahmen?.[key] != null;
            const hol = holidayOf(date);
            const sel = ed && ed.d === d && (ed.date === null || ed.date === key);
            return `
            <div class="row ${isT ? "today" : ""} ${sel ? "sel" : ""} ${ex ? "hasex" : ""} ${hol && !ex ? "hol" : ""}" data-a="day" data-e="${eid}" data-d="${d}">
              <span class="dn" title="${DAYS_LONG[d]}, ${dShort(date)}${ex ? " \u2013 Ausnahme" : ""}${hol ? " \u2013 " + esc(hol) : ""}">${n}<small>${date.getDate()}.</small>${ex ? "\u2605" : hol ? "\u{1f389}" : ""}${this._urlaube().some((u) => u.von < `${isoDate(addDays(date, 1))}T00:00` && u.bis > `${isoDate(date)}T00:00`) && stored ? "\u{1f9f3}" : ""}</span>${this._bar(p, date, isT, eid, true)}
            </div>
            ${sel ? this._editor(eid, p) : ""}`;
          }).join("")}
          <div class="row ruler"><span class="dn"></span><div class="ticks2">${Array.from({ length: 9 }, (_, i) => `<span class="${i % 2 ? "minor" : ""}" style="left:${(i / 8) * 100}%">${pad(i * 3)}</span>`).join("")}</div></div>
          ${this._exceptionList(eid, p)}
          <div class="actions">
            <button class="ghost" data-a="onlydate" data-e="${eid}" data-date="${isoDate(today)}">${exToday ? "\u2605 " : ""}Nur heute anpassen</button>
            <button class="ghost" data-a="onlydate" data-e="${eid}" data-date="${isoDate(tomorrow)}">${p.ausnahmen?.[isoDate(tomorrow)] ? "\u2605 " : ""}Nur morgen anpassen</button>
            <select data-a="copyfrom" data-e="${eid}">
              <option value="">Wochenplan \u00fcbernehmen von \u2026</option>
              ${ents.filter((x) => x !== eid).map((x) => `<option value="${x}">${esc(this._name(x))}</option>`).join("")}
            </select>
            <span class="spacer"></span>
            ${stored ? `<button class="ghost danger" data-a="delete" data-e="${eid}">Plan l\u00f6schen</button>` : ""}
            ${dirty ? `<button class="ghost" data-a="discard" data-e="${eid}">Verwerfen</button>` : ""}
            <button class="primary savebtn" ${(dirty || !stored) && !this._busy[eid] ? "" : "disabled"} data-a="save" data-e="${eid}">
              ${this._busy[eid] ? "Speichert \u2026" : stored ? "Speichern" : "Plan anlegen"}
            </button>
          </div>
        </div>`
      : `<div class="mini" data-a="expand" data-e="${eid}">${this._bar(p, today, true, eid)}</div>`;

    return `
      <div class="room ${open ? "open" : ""} ${stored && !enabled ? "paused" : ""}" data-room="${eid}">
        <div class="head">
          <div class="title" data-a="expand" data-e="${eid}">
            <span class="live-act act ${heating ? "heating" : ""}">\u{1f525}</span>
            <div class="tt">
              <div class="name">${esc(this._name(eid))}${dirty ? ` <span class="badge warn">ungespeichert</span>` : ""}${exToday ? ` <span class="badge ex">\u2605 heute ge\u00e4ndert</span>` : holToday && stored ? ` <span class="badge ex">\u{1f389} ${esc(holToday)}</span>` : ""}${st.attributes.window_open ? ` <span class="badge win">\u{1fa9f} Fenster offen</span>` : ""}</div>
              <div class="status">${status}</div>
            </div>
          </div>
          <div class="temps" data-a="expand" data-e="${eid}">
            <span class="big"><span class="live-cur">${fmt(st.attributes.current_temperature)}</span>\u00b0</span>
            <span class="sub">Soll <span class="live-tgt">${fmt(st.attributes.temperature)}</span>\u00b0${curPreset !== "none" ? ` \u00b7 ${esc(presetName(curPreset))}` : ""}</span>
          </div>
          ${stored && enabled && !offline && !(ovr && ovr.art === "boost") ? `<button class="icon boostbtn head-only" data-a="boost" data-e="${eid}" title="Boost f\u00fcr ${Number(this._E("boost_minuten")).toFixed(0)} min">\u{1f680}</button>` : ""}
          <button class="switch ${enabled ? "on" : ""}" ${stored ? "" : "disabled"} data-a="enabled" data-e="${eid}" title="${stored ? (enabled ? "Plan pausieren" : "Plan aktivieren") : "Erst Plan anlegen"}"><span></span></button>
          <button class="icon chev" data-a="expand" data-e="${eid}" aria-label="aufklappen">${open ? "\u25b4" : "\u25be"}</button>
        </div>
        ${week}
      </div>`;
  }

  /* ---------- Einstellungen ---------- */

  _sw(k) {
    return `<button class="switch ${this._E(k) ? "on" : ""}" data-a="sbool" data-k="${k}"><span></span></button>`;
  }

  _seg(k, opts) {
    const cur = this._E(k);
    return `<div class="seg-ctl wrap">${opts
      .map(([v, l]) => `<button class="${String(v) === String(cur) ? "on" : ""}" data-a="sopt" data-k="${k}" data-v="${esc(v)}">${esc(l)}</button>`)
      .join("")}</div>`;
  }

  _num(k, unit, step, min, max) {
    const v = Number(this._E(k));
    const at = `data-a="snum" data-k="${k}" data-min="${min}" data-max="${max}"`;
    return `<div class="stepper">
      <button ${at} data-v="-${step}">\u2212</button>
      <span class="tnow">${Number.isInteger(step) ? v.toFixed(0) : fmt(v)} ${unit}</span>
      <button ${at} data-v="${step}">+</button>
    </div>`;
  }

  _sel(k, options, emptyLabel) {
    const cur = String(this._E(k) || "");
    const opts = [...options];
    if (cur && !opts.some((o) => o.value === cur)) opts.unshift({ value: cur, label: `${cur} (nicht gefunden)` });
    return `<select class="wide" data-a="stxt" data-k="${k}">
      <option value="" ${cur ? "" : "selected"}>${esc(emptyLabel)}</option>
      ${opts.map((o) => `<option value="${esc(o.value)}" ${o.value === cur ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
    </select>`;
  }

  /** Entfernungssensoren der Proximity-Integration \u2013 unabh\u00e4ngig von Sprache und Entity-ID */
  _proximitySensors() {
    const h = this._hass;
    const reg = h.entities || {};
    const isProx = (e) => reg[e]?.platform === "proximity";
    const isDist = (e) => {
      const tk = reg[e]?.translation_key;
      if (tk) return tk === "nearest_dist_to_zone" || tk === "dist_to_zone";
      const a = h.states[e]?.attributes || {};
      return a.device_class === "distance" || ["km", "m", "mi", "ft"].includes(a.unit_of_measurement);
    };
    let list = Object.keys(h.states).filter((e) => e.startsWith("sensor.") && isProx(e) && isDist(e));
    // Fallback ohne Registry-Infos: bisherige Namenskonvention (englisch)
    if (!list.length) list = Object.keys(h.states).filter((e) => e.startsWith("sensor.") && e.endsWith("_distance") && e.includes("nearest"));
    // "n\u00e4chstgelegene Person" zuerst
    const rank = (e) => (reg[e]?.translation_key === "nearest_dist_to_zone" || e.includes("nearest") || e.includes("nachstgelegen") ? 0 : 1);
    return list.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  }

  /** passender Richtungssensor zum Entfernungssensor (gleiches Proximity-Ger\u00e4t) */
  _directionFor(dist) {
    const h = this._hass;
    const reg = h.entities || {};
    const dev = reg[dist]?.device_id;
    const isDir = (e) => (h.states[e]?.attributes?.options || []).includes("towards") || ["nearest_dir_of_travel", "dir_of_travel"].includes(reg[e]?.translation_key);
    const nearestDist = reg[dist]?.translation_key === "nearest_dist_to_zone" || dist.includes("nearest") || dist.includes("nachstgelegen");
    const cands = Object.keys(h.states).filter((e) => e.startsWith("sensor.") && e !== dist && isDir(e) && (!dev || reg[e]?.device_id === dev));
    const pick =
      cands.find((e) => (nearestDist ? reg[e]?.translation_key === "nearest_dir_of_travel" : reg[e]?.translation_key === "dir_of_travel")) ||
      cands.find((e) => (nearestDist ? e.includes("nearest") || e.includes("nachstgelegen") : !e.includes("nearest") && !e.includes("nachstgelegen"))) ||
      cands[0];
    return pick || dist.replace("_distance", "_direction_of_travel");
  }

  _preInfo() {
    if (!this._hass?.states[STORE]) return "";
    const e = this._E("vorheizen_sensor");
    const st = this._hass.states[e];
    if (!st) return "";
    const dir = this._hass.states[this._E("vorheizen_richtung") || this._directionFor(e)]?.state;
    return `${st.state} ${st.attributes.unit_of_measurement || ""} \u00b7 ${DIRS[dir] || dir || "\u2013"}`;
  }

  _outdoorInfo() {
    if (!this._hass?.states[STORE]) return "";
    const e = this._E("aussen_entity");
    const st = this._hass.states[e];
    if (!st) return "";
    const v = e.startsWith("weather.") ? st.attributes.temperature : st.state;
    return `aktuell ${fmt(Number(v))} \u00b0C`;
  }

  _gOpen(k) {
    if (!this._groups) this._groups = {};
    if (this._groups[k] === undefined) this._groups[k] = (this.getBoundingClientRect().width || 800) >= 600;
    return this._groups[k];
  }

  _gInfo(k) {
    const on = (x) => (this._E(x) ? "an" : "aus");
    switch (k) {
      case "abw": return `${on("anwesenheit_auto")} \u00b7 ${this._E("abwesend_verzoegerung")} min`;
      case "man": return { naechstes: "bis n\u00e4chstes Fenster", dauer: `${fmt(this._E("override_stunden"))} h`, unbegrenzt: "bis Reset" }[this._E("override_modus")] || "";
      case "pre": return this._E("vorheizen") ? `an \u00b7 ${fmt(this._E("vorheizen_km"))} km` : "aus";
      case "win": {
        const t = [this._E("fenster_hinweis") ? "Fenster" : "", this._E("stoerung_hinweis") ? "Ausfall" : ""].filter(Boolean);
        return t.length ? t.join(" \u00b7 ") : "aus";
      }
      case "ft": return this._E("feiertage") ? `an \u00b7 wie ${DAYS[this._E("feiertage_wie")]}` : "aus";
      case "boost": return `${this._E("boost_minuten")} min`;
      case "bak": return this._E("sicherung") ? "automatisch" : "manuell";
      case "ord": return (this._E("reihenfolge") || []).length ? "eigene" : "alphabetisch";
      default: return "";
    }
  }

  _dateOpts(cur) {
    const heute = NOW();
    const keys = new Set(Array.from({ length: 400 }, (_, n) => isoDate(addDays(heute, n))));
    keys.add(cur);
    return [...keys]
      .sort()
      .map((k) => {
        const d = fromIso(k);
        return `<option value="${k}" ${k === cur ? "selected" : ""}>${DAYS[wd(d)]} ${dShort(d)}${d.getFullYear()}</option>`;
      })
      .join("");
  }

  _stampCtl(f) {
    const v = this._uDraft[f];
    const [d, t] = v.split("T");
    return `<span class="dtsel">
      <select class="udate" data-a="udate" data-f="${f}" aria-label="Datum">${this._dateOpts(d)}</select>
      <select data-a="uhh" data-f="${f}" aria-label="Stunde">${Array.from({ length: 24 }, (_, h) => `<option ${pad(h) === t.slice(0, 2) ? "selected" : ""}>${pad(h)}</option>`).join("")}</select>
      <span class="colon">:</span>
      <select data-a="umm" data-f="${f}" aria-label="Minute">${this._minuteOpts(t.slice(3, 5))}</select>
      <span class="uhr">Uhr</span>
    </span>`;
  }

  _urlaubPanel() {
    const jetzt = localStamp(NOW());
    const liste = this._urlaube();
    const d = this._uDraft;
    const rows = liste
      .map((u) => {
        const aktiv = u.von <= jetzt;
        const abw = Object.keys(u.temps || {}).length;
        return `<div class="urow ${aktiv ? "aktiv" : ""}">
          <div class="uinfo">
            <div><b>\u{1f9f3} ${esc(u.name || "Abwesenheit")}</b> <span class="badge ${aktiv ? "away" : "muted"}">${aktiv ? "l\u00e4uft" : "geplant"}</span></div>
            <div class="sub">${stampLabel(u.von)} \u2013 ${stampLabel(u.bis)} \u00b7 ${fmt(u.temp)} \u00b0C${abw ? ` \u00b7 ${abw} Raum${abw > 1 ? "e" : ""} abweichend` : ""}</div>
          </div>
          <div class="ubtns">
            <button class="ghost" data-a="uedit" data-id="${esc(u.id)}">Bearbeiten</button>
            ${aktiv ? `<button class="ghost danger" data-a="uend">Beenden</button>` : `<button class="ghost danger" data-a="udel" data-id="${esc(u.id)}">L\u00f6schen</button>`}
          </div>
        </div>`;
      })
      .join("");

    let editor = "";
    if (d) {
      const ents = this._entities();
      const raeume = ents
        .map((eid) => {
          const custom = d.temps?.[eid] != null;
          const geplant = !!this._stored(eid);
          return `<div class="srow uroom">
            <span>${esc(this._name(eid))}${geplant ? "" : ` <span class="sub">(kein Plan \u2013 wird nicht gesteuert)</span>`}</span>
            <span class="uval">
              ${custom ? `<button class="link" data-a="ureset" data-k="${eid}" title="wie alle R\u00e4ume">\u21ba</button>` : ""}
              <span class="stepper ${custom ? "" : "inherit"}">
                <button data-a="ustep" data-k="${eid}" data-v="-0.5">\u2212</button>
                <span class="tnow">${fmt(uTemp(d, eid))} \u00b0C</span>
                <button data-a="ustep" data-k="${eid}" data-v="0.5">+</button>
              </span>
            </span>
          </div>`;
        })
        .join("");
      editor = `<div class="ueditor">
        <div class="shead">${d.neu ? "Neue Abwesenheit" : "Abwesenheit bearbeiten"}</div>
        <label class="srow col"><span>Bezeichnung (optional)</span><input class="utext" data-a="uname" placeholder="z. B. Weihnachten bei den Eltern" value="${esc(d.name || "")}"></label>
        <div class="srow col"><span>Von</span>${this._stampCtl("von")}</div>
        <div class="srow col"><span>Bis</span>${this._stampCtl("bis")}</div>
        <div class="sub">Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1\u20132 Stunden vor der Ankunft w\u00e4hlen, dann ist es warm.</div>
        <div class="srow"><span><b>Temperatur alle R\u00e4ume</b></span>
          <span class="stepper">
            <button data-a="ustep" data-k="__all" data-v="-0.5">\u2212</button>
            <span class="tnow">${fmt(d.temp)} \u00b0C</span>
            <button data-a="ustep" data-k="__all" data-v="0.5">+</button>
          </span></div>
        <div class="sub">Pro Raum abweichend:</div>
        ${raeume}
        ${this._uErr ? `<div class="alert">${esc(this._uErr)}</div>` : ""}
        <div class="chips">
          <button class="primary" data-a="usave">${d.neu ? "Abwesenheit planen" : "Speichern"}</button>
          <button class="ghost" data-a="ucancel">Abbrechen</button>
        </div>
      </div>`;
    }

    return `<div class="upanel">
      <div class="uhead"><span class="h2">Geplante Abwesenheit</span>
        ${d ? "" : `<button class="primary small" data-a="unew">+ Abwesenheit planen</button>`}</div>
      ${rows || (d ? "" : `<div class="sub">Noch nichts geplant. W\u00e4hrend einer geplanten Abwesenheit heizt jeder Raum mit Plan auf seine Abwesenheitstemperatur \u2013 unabh\u00e4ngig von Wochenplan, Feiertagen und Anwesenheit.</div>`)}
      ${editor}
      <div class="srow"><span>Bei fr\u00fcherer Heimkehr automatisch beenden</span>${this._sw("urlaub_ende_bei_heimkehr")}</div>
      <div class="sub">Endet, sobald eine der gez\u00e4hlten Personen nach Hause kommt \u2013 mit \u201eVorheizen bei Heimkehr\u201c schon auf dem Heimweg. Ben\u00f6tigt \u201eAbwesenheit automatisch erkennen\u201c.</div>
    </div>`;
  }

  _settingsPanel() {
    const h = this._hass;
    const auto = this._E("anwesenheit_auto");
    const all = Object.keys(h.states).filter((e) => e.startsWith("person."));
    const sel = (this._E("personen") || []).filter((x) => all.includes(x));
    const counts = sel.length ? sel : all;
    const personChips = all
      .map((p) => {
        const st = h.states[p];
        const on = counts.includes(p);
        return `<button class="chip person ${on ? "on" : ""}" data-a="person" data-p="${p}" title="${on ? "z\u00e4hlt f\u00fcr Abwesenheit" : "wird ignoriert"}">
          <span class="pdot ${st.state === "home" ? "home" : ""}"></span>${esc(st.attributes.friendly_name || p)}</button>`;
      })
      .join("");
    const pre = this._E("vorheizen");
    const win = this._E("fenster_hinweis");
    const ft = this._E("feiertage");
    const bak = this._E("sicherung");
    const preInfo = this._preInfo();
    const proximity = this._proximitySensors().map((e) => ({ value: e, label: h.states[e].attributes.friendly_name || e }));
    const notifies = Object.keys(h.services?.notify || {})
      .filter((n) => n !== "send_message")
      .map((n) => ({ value: `notify.${n}`, label: n.startsWith("mobile_app_") ? `\u{1f4f1} ${n.slice(11)}` : n }));
    const outdoor = Object.keys(h.states)
      .filter((e) => e.startsWith("weather.") || (e.startsWith("sensor.") && h.states[e].attributes.device_class === "temperature"))
      .map((e) => ({ value: e, label: h.states[e].attributes.friendly_name || e }))
      .sort((a, b) => (b.value.startsWith("weather.") ? 1 : 0) - (a.value.startsWith("weather.") ? 1 : 0) || a.label.localeCompare(b.label, "de"));
    const calendars = Object.keys(h.states)
      .filter((e) => e.startsWith("calendar."))
      .map((e) => ({ value: e, label: `${h.entities?.[e]?.platform === "holiday" ? "\u{1f389} " : ""}${h.states[e].attributes.friendly_name || e}` }))
      .sort((a, b) => (b.label.startsWith("\u{1f389}") ? 1 : 0) - (a.label.startsWith("\u{1f389}") ? 1 : 0));
    const files = Object.keys(h.states)
      .filter((e) => e.startsWith("notify.") && (!h.entities?.[e]?.platform || h.entities[e].platform === "file"))
      .map((e) => ({ value: e, label: h.states[e].attributes.friendly_name || e }));
    const hasOut = String(this._E("aussen_entity") || "").includes(".");
    const holList = Object.entries(h.states[STORE]?.attributes?.feiertage || {})
      .filter(([k]) => k >= isoDate(NOW()))
      .sort()
      .slice(0, 4)
      .map(([k, n]) => `${dLabel(fromIso(k))} ${esc(n)}`)
      .join(" \u00b7 ");
    const last = String(this._E("sicherung_letzte") || "");
    const lastTxt = last.includes("T")
      ? (() => {
          const [iso, rest] = last.split(" \u00b7 ");
          const dd = toHA(new Date(iso));
          return isNaN(dd) ? last : `${dShort(dd)} ${hhmmOf(iso)}${rest ? " \u00b7 " + rest : ""}`;
        })()
      : "noch keine";
    const imp = this._import;
    const known = new Set(this._entities());
    const preview = imp
      ? `<div class="imp">
          <div><b>${Object.keys(imp.plans).length} Pl\u00e4ne</b>${imp.zeit ? ` vom ${(() => { const dd = toHA(new Date(imp.zeit)); return isNaN(dd) ? esc(imp.zeit) : `${dShort(dd)}${dd.getFullYear()} ${hhmmOf(imp.zeit)}`; })()}` : ""}</div>
          <div class="chips">${Object.keys(imp.plans)
            .map((e) => `<span class="chip ${known.has(e) ? "" : "missing"}" title="${known.has(e) ? "" : "Thermostat aktuell nicht gefunden \u2013 wird trotzdem \u00fcbernommen"}">${esc(known.has(e) ? this._name(e) : e)}</span>`)
            .join("")}</div>
          ${imp.einst ? `<label class="srow"><span>Einstellungen ebenfalls \u00fcbernehmen</span><button class="switch ${imp.mitEinst ? "on" : ""}" data-a="impeinst"><span></span></button></label>` : ""}
          <div class="sub">Pl\u00e4ne dieser Thermostate werden \u00fcberschrieben, alle anderen bleiben unver\u00e4ndert.</div>
          <div class="chips">
            <button class="primary small" ${this._importing ? "disabled" : ""} data-a="doimport">${this._importing ? "Stelle wieder her \u2026" : "Wiederherstellen"}</button>
            <button class="ghost" data-a="cancelimport">Abbrechen</button>
          </div>
        </div>`
      : "";

    return `
      <div class="settings">
        <div class="sgroup ${this._gOpen("abw") ? "" : "closed"}">
          <button class="shead" data-a="sgrp" data-g="abw"><span>Abwesenheit</span><span class="sinfo">${esc(this._gInfo("abw"))}</span><span class="gchev">\u25be</span></button>
          <div class="sbody">
          <div class="srow"><span>Automatisch erkennen</span>${this._sw("anwesenheit_auto")}</div>
          <div class="srow col ${auto ? "" : "dim"}"><span>Z\u00e4hlt, wenn diese Personen weg sind <span class="sub">(\u25cf = zu Hause)</span></span>
            <div class="chips">${personChips || `<span class="hint">Keine person-Entit\u00e4ten gefunden</span>`}</div>
            ${sel.length ? "" : `<span class="sub">Alle Personen ausgew\u00e4hlt.</span>`}</div>
          <div class="srow ${auto ? "" : "dim"}"><span>Abwesend nach</span>${this._num("abwesend_verzoegerung", "min", 5, 0, 240)}</div>
          <div class="srow col"><span>Bei Abwesenheit</span>${this._seg("abwesend_modus", [["away", "Preset Abwesend"], ["eco", "Preset Eco"], ["temp", "Absenktemperatur"]])}</div>
          ${this._E("abwesend_modus") === "temp" ? `<div class="srow"><span>Absenktemperatur</span>${this._num("abwesend_temperatur", "\u00b0C", 0.5, 5, 22)}</div>` : ""}
          <div class="sub">Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.</div>
          </div>
        </div>

        <div class="sgroup ${this._gOpen("man") ? "" : "closed"}">
          <button class="shead" data-a="sgrp" data-g="man"><span>Manuelle \u00c4nderungen</span><span class="sinfo">${esc(this._gInfo("man"))}</span><span class="gchev">\u25be</span></button>
          <div class="sbody">
          <div class="srow col"><span>Gilt</span>${this._seg("override_modus", [["naechstes", "Bis zum n\u00e4chsten Zeitfenster"], ["dauer", "Feste Dauer"], ["unbegrenzt", "Bis zum Zur\u00fccksetzen"]])}</div>
          ${this._E("override_modus") === "dauer" ? `<div class="srow"><span>Dauer</span>${this._num("override_stunden", "h", 0.5, 0.5, 48)}</div>` : ""}
          <div class="sub">Fenster-, T\u00fcr- und Au\u00dfentemperatur-Abschaltung von Better Thermostat z\u00e4hlen nicht als manuelle \u00c4nderung.</div>
          </div>
        </div>

        <div class="sgroup ${this._gOpen("pre") ? "" : "closed"}">
          <button class="shead" data-a="sgrp" data-g="pre"><span>Vorheizen bei Heimkehr</span><span class="sinfo">${esc(this._gInfo("pre"))}</span><span class="gchev">\u25be</span></button>
          <div class="sbody">
          <div class="srow"><span>Aktiv</span>${this._sw("vorheizen")}</div>
          ${auto ? "" : `<div class="sub warnt">Wirkt nur mit \u201eAbwesenheit automatisch erkennen\u201c.</div>`}
          <div class="srow col ${pre ? "" : "dim"}"><span>Entfernungssensor (Proximity)</span>
            ${this._sel("vorheizen_sensor", proximity, "\u2013 bitte w\u00e4hlen \u2013").replace('data-a="stxt"', 'data-a="sprox"')}
            ${preInfo ? `<span class="sub">N\u00e4chste Person: ${esc(preInfo)}</span>` : proximity.length ? "" : `<span class="sub">Kein Proximity-Sensor gefunden. Integration \u201eProximity\u201c mit Zone \u201eZuhause\u201c einrichten.</span>`}
            ${this._E("vorheizen_sensor") ? `<span class="sub">Richtung: <code>${esc(this._E("vorheizen_richtung") || this._directionFor(this._E("vorheizen_sensor")))}</code></span>` : ""}</div>
          <div class="srow ${pre ? "" : "dim"}"><span>Heizen ab</span>${this._num("vorheizen_km", "km", 0.5, 0.5, 50)}</div>
          <div class="sub">Startet, sobald jemand in diesen Radius hineinf\u00e4hrt (Ampelstopps egal) oder darin 2 min auf Zuhause zuf\u00e4hrt. Erneutes Absenken erst ab doppelter Entfernung.</div>
          </div>
        </div>

        <div class="sgroup ${this._gOpen("win") ? "" : "closed"}">
          <button class="shead" data-a="sgrp" data-g="win"><span>Benachrichtigungen</span><span class="sinfo">${esc(this._gInfo("win"))}</span><span class="gchev">\u25be</span></button>
          <div class="sbody">
          <div class="srow col"><span>Benachrichtigen an</span>${this._sel("benachrichtigung", notifies, "\u2013 bitte w\u00e4hlen \u2013")}</div>
          <div class="sub2">\u{1fa9f} Fenster offen</div>
          <div class="srow"><span>Hinweis bei offenem Fenster</span>${this._sw("fenster_hinweis")}</div>
          <div class="srow ${win ? "" : "dim"}"><span>Hinweis nach</span>${this._num("fenster_minuten", "min", 1, 1, 120)}</div>
          <div class="srow ${win ? "" : "dim"}"><span>Taste \u201eErinnern\u201c nach</span>${this._num("fenster_erinnern", "min", 5, 5, 120)}</div>
          <div class="srow col ${win ? "" : "dim"}"><span>Au\u00dfentemperatur</span>
            ${this._sel("aussen_entity", outdoor, "keine \u2013 immer melden")}
            ${hasOut ? `<span class="sub">${esc(this._outdoorInfo())}</span>` : ""}</div>
          ${hasOut ? `<div class="srow ${win ? "" : "dim"}"><span>Nur melden unter</span>${this._num("fenster_aussen_max", "\u00b0C", 1, -20, 30)}</div>` : ""}
          <div class="sub">In der Companion App mit Tasten \u201eErinnern\u201c und \u201eIgnorieren\u201c; die Meldung verschwindet, sobald das Fenster zu ist.</div>
          <div class="sub2">\u26a0 Thermostat nicht erreichbar</div>
          <div class="srow"><span>Warnung bei Ausfall</span>${this._sw("stoerung_hinweis")}</div>
          <div class="srow ${this._E("stoerung_hinweis") ? "" : "dim"}"><span>Warnen nach</span>${this._num("stoerung_minuten", "min", 15, 15, 720)}</div>
          <div class="sub">Gilt f\u00fcr Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.</div>
          </div>
        </div>

        <div class="sgroup ${this._gOpen("ft") ? "" : "closed"}">
          <button class="shead" data-a="sgrp" data-g="ft"><span>Feiertage</span><span class="sinfo">${esc(this._gInfo("ft"))}</span><span class="gchev">\u25be</span></button>
          <div class="sbody">
          <div class="srow"><span>Wie Wochenende heizen</span>${this._sw("feiertage")}</div>
          <div class="srow col ${ft ? "" : "dim"}"><span>Kalender</span>${this._sel("feiertage_kalender", calendars, "\u2013 bitte w\u00e4hlen \u2013")}
            ${calendars.length ? "" : `<span class="sub">Integration \u201eHoliday\u201c hinzuf\u00fcgen (Land, Bundesland), dann hier ausw\u00e4hlen.</span>`}</div>
          <div class="srow col ${ft ? "" : "dim"}"><span>Feiertage nutzen den Plan von</span>${this._seg("feiertage_wie", [[5, "Samstag"], [6, "Sonntag"]])}</div>
          ${holList ? `<div class="sub">N\u00e4chste: ${holList}</div>` : ""}
          <div class="sub">Eine eigene Ausnahme f\u00fcr das Datum hat immer Vorrang.</div>
          </div>
        </div>

        <div class="sgroup ${this._gOpen("boost") ? "" : "closed"}">
          <button class="shead" data-a="sgrp" data-g="boost"><span>Boost \u{1f680}</span><span class="sinfo">${esc(this._gInfo("boost"))}</span><span class="gchev">\u25be</span></button>
          <div class="sbody">
          <div class="srow"><span>Dauer</span>${this._num("boost_minuten", "min", 5, 5, 180)}</div>
          <div class="srow"><span>Temperatur</span>${this._num("boost_temperatur", "\u00b0C", 0.5, 15, 30)}</div>
          <div class="sub">Nutzt das Boost-Preset von Better Thermostat, falls vorhanden \u2013 sonst diese Temperatur. Danach gilt automatisch wieder der Plan.</div>
          </div>
        </div>

        <div class="sgroup ${this._gOpen("ord") ? "" : "closed"}">
          <button class="shead" data-a="sgrp" data-g="ord"><span>Reihenfolge der R\u00e4ume</span><span class="sinfo">${esc(this._gInfo("ord"))}</span><span class="gchev">\u25be</span></button>
          <div class="sbody">
          ${Array.isArray(this._config.entities)
            ? `<div class="sub">Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.</div>`
            : `<div class="olist">${this._entities().map((e, i, all) => `
                <div class="orow">
                  <span class="onr">${i + 1}</span><span class="oname">${esc(this._name(e))}</span>
                  <button class="icon" data-a="ord" data-e="${e}" data-v="top" ${i === 0 ? "disabled" : ""} title="ganz nach oben">\u2912</button>
                  <button class="icon" data-a="ord" data-e="${e}" data-v="-1" ${i === 0 ? "disabled" : ""} title="nach oben">\u2191</button>
                  <button class="icon" data-a="ord" data-e="${e}" data-v="1" ${i === all.length - 1 ? "disabled" : ""} title="nach unten">\u2193</button>
                </div>`).join("")}</div>
              <div class="chips"><button class="ghost" data-a="ordreset" ${(this._E("reihenfolge") || []).length ? "" : "disabled"}>Alphabetisch sortieren</button></div>
              <div class="sub">Gilt auf allen Ger\u00e4ten. Neue Thermostate erscheinen am Ende.</div>`}
          </div>
        </div>

        <div class="sgroup ${this._gOpen("bak") ? "" : "closed"}">
          <button class="shead" data-a="sgrp" data-g="bak"><span>Sicherung</span><span class="sinfo">${esc(this._gInfo("bak"))}</span><span class="gchev">\u25be</span></button>
          <div class="sbody">
          <div class="chips">
            <button class="chip" data-a="export">\u2b07 Exportieren</button>
            <button class="chip" data-a="copy">\u29c9 Kopieren</button>
            <label class="chip filebtn">\u2b06 Importieren<input type="file" accept=".json,.log,.txt,application/json,text/plain" data-a="importfile" hidden></label>
          </div>
          <details ${this._showPaste ? "open" : ""}><summary class="sub">Text einf\u00fcgen statt Datei</summary>
            <textarea class="paste" rows="3" placeholder="Sicherungs-JSON oder Inhalt der Sicherungsdatei">${esc(this._pasteText || "")}</textarea>
            <button class="ghost" data-a="pasteimport">Pr\u00fcfen</button>
          </details>
          ${preview}
          <div class="srow"><span>Automatisch in Datei sichern</span>${this._sw("sicherung")}</div>
          ${files.length
            ? `<div class="srow col ${bak ? "" : "dim"}"><span>Sicherungsdatei (File-Benachrichtigung)</span>${this._sel("sicherung_ziel", files, "\u2013 bitte w\u00e4hlen \u2013")}</div>`
            : `<div class="setup">
                <b>Noch keine Sicherungsdatei eingerichtet.</b> So geht's (einmalig):
                <ol>
                  <li>In <code>configuration.yaml</code> unter <code>homeassistant:</code> eintragen und Home Assistant <b>neu starten</b>:<br><code>allowlist_external_dirs:<br>&nbsp;&nbsp;- /config</code></li>
                  <li>Integration <b>\u201eFile\u201c</b> hinzuf\u00fcgen \u2192 <b>\u201eEinrichten eines Benachrichtigungsdienstes\u201c</b></li>
                  <li>Dateipfad: <code>/config/heizplan_sicherung.log</code> <button class="link" data-a="copypath">kopieren</button> \u00b7 Zeitstempel <b>aus</b></li>
                  <li>Hierher zur\u00fcck \u2013 die Datei erscheint dann zur Auswahl.</li>
                </ol>
                <button class="primary small" data-a="addfile">File-Integration hinzuf\u00fcgen</button>
                <div class="sub">Meldung \u201eZugriff auf den Dateipfad ist nicht zul\u00e4ssig\u201c? Dann fehlt Schritt 1 oder der Neustart danach.</div>
              </div>`}
          <div class="srow ${bak ? "" : "dim"}"><span class="sub">Letzte: ${esc(lastTxt)}</span><button class="ghost" data-a="backupnow">Jetzt sichern</button></div>
          <div class="sub">Sichert 2 Minuten nach jeder \u00c4nderung und t\u00e4glich um 03:17 (inkl. Einstellungen). Wiederherstellen: Datei importieren \u2013 die neueste Zeile wird verwendet.</div>
          </div>
        </div>
      </div>`;
  }

  /* ---------- Rendering: gesamt ---------- */

  _render() {
    if (!this._hass || !this._config) return;
    const h = this._hass;
    const ents = this._entities();
    const master = h.states[MASTER];
    const away = h.states[AWAY];
    const store = h.states[STORE];
    const pkg = h.states[PKG_VERSION]?.state;

    SCHEME = SCHEMES[this._config.farbschema] || SCHEMES.nord;
    HOLI = store?.attributes?.feiertage || {};
    HOLI_WD = this._E("feiertage") ? Number(this._E("feiertage_wie")) : null;

    const setup = [];
    if (!store) setup.push(`<code>${STORE}</code>`);
    if (!master) setup.push(`<code>${MASTER}</code>`);
    if (!h.services?.script?.[SCRIPT_SAVE]) setup.push(`<code>script.${SCRIPT_SAVE}</code>`);
    let versionWarn = "";
    if (!setup.length && pkg !== PKG_COMPAT) {
      versionWarn = !pkg || pkg === "unknown" || pkg === "unavailable"
        ? `Paket-Version unbekannt \u2013 <code>packages/heizplan.yaml</code> ist \u00e4lter als die Karte (${VERSION}). Neues Paket kopieren und YAML neu laden.`
        : Number(pkg) > Number(PKG_COMPAT)
          ? `Das Paket ist neuer (v${esc(pkg)}) als die geladene Karte (v${VERSION}). Seite neu laden (in der App: Einstellungen \u2192 Companion App \u2192 Frontend-Cache leeren).`
          : `Die Karte (v${VERSION}) erwartet Paket v${PKG_COMPAT}, installiert ist v${esc(pkg)}. Neues Paket kopieren und YAML neu laden.`;
    }
    const plansCount = Object.keys(store?.attributes?.plans || {}).length;
    const lastBak = String(this._E("sicherung_letzte") || "");

    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <ha-card>
        <div class="top">
          <div class="h1">${esc(this._config.title)}</div>
          <div class="topctl">
            <button class="icon gear suit ${this._showUrlaub ? "on" : ""} ${this._urlaubAktiv() ? "active" : ""}" data-a="urlaub" title="Abwesenheit planen">\u{1f9f3}${this._urlaube().length ? `<span class="cnt">${this._urlaube().length}</span>` : ""}</button>
            <button class="icon gear ${this._showSettings ? "on" : ""}" data-a="settings" title="Einstellungen">\u2699</button>
            ${away ? `<button class="pill ${away.state === "on" ? "on away" : ""}" data-a="away" title="Abwesenheit manuell umschalten">${away.state === "on" ? "\u{1f6aa} Abwesend" : "\u{1f3e0} Zuhause"}</button>` : ""}
            ${master ? `<button class="switch big-switch ${master.state === "on" ? "on" : ""}" data-a="master" title="Heizplan global ${master.state === "on" ? "aus" : "ein"}schalten"><span></span></button>` : ""}
          </div>
        </div>
        ${setup.length ? `<div class="alert">Einrichtung unvollst\u00e4ndig \u2013 fehlt: ${setup.join(", ")}. Package eingebunden und neu gestartet?</div>` : ""}
        ${versionWarn ? `<div class="alert">\u26a0 ${versionWarn}</div>` : ""}
        ${this._showUrlaub && store ? this._urlaubPanel() : ""}
        ${this._showSettings && store ? this._settingsPanel() : ""}
        ${this._info ? `<div class="alert ok">${esc(this._info)} <button class="icon" data-a="close-info">\u2715</button></div>` : ""}
        ${store && !plansCount && lastBak.includes("T") ? `<div class="alert">Es sind keine Pl\u00e4ne gespeichert, es gibt aber eine Sicherung (${esc(lastBak.split(" \u00b7 ")[1] || "")}). \u2699 \u2192 Sicherung \u2192 Importieren.</div>` : ""}
        ${this._error ? `<div class="alert">${esc(this._error)} <button class="icon" data-a="close-error">\u2715</button></div>` : ""}
        ${(() => {
          const off = ents.filter((e) => this._stored(e) && OFFLINE.includes(h.states[e]?.state));
          return off.length
            ? `<div class="alert"><span>\u26a0 Nicht erreichbar: ${off.map((e) => `<b>${esc(this._name(e))}</b> (seit ${seitLabel(h.states[e].last_changed)})`).join(", ")} \u2013 Batterie/Funk pr\u00fcfen. Der Plan wird nachgeholt, sobald das Thermostat wieder da ist.</span></div>`
            : "";
        })()}
        ${master && master.state !== "on" ? `<div class="alert info">Heizplan ist global pausiert \u2013 Thermostate werden nicht automatisch gestellt.</div>` : ""}
        ${store && this._urlaubAktiv() ? (() => {
          const u = this._urlaubAktiv();
          return `<div class="alert info">\u{1f9f3} Geplante Abwesenheit${u.name ? ` \u201e${esc(u.name)}\u201c` : ""} bis ${stampLabel(u.bis)} \u2013 R\u00e4ume mit Plan auf Abwesenheitstemperatur. <button class="ghost" data-a="uend">Jetzt beenden</button></div>`;
        })() : ""}
        ${away?.state === "on" && !(store && this._urlaubAktiv()) ? `<div class="alert info">Niemand zu Hause \u2013 alle R\u00e4ume mit Plan sind abgesenkt. Sobald jemand heimkommt${this._E("vorheizen") ? " oder sich n\u00e4hert" : ""}, gilt wieder der Plan.</div>` : ""}
        ${ents.length ? ents.map((e) => this._room(e, ents)).join("") : `<div class="hint pad">Keine Better-Thermostat-Entit\u00e4ten gefunden. Mit <code>all_climate: true</code> werden alle Thermostate angezeigt.</div>`}
        <div class="foot">heizplan-card ${VERSION} \u00b7 Paket v${esc(pkg || "?")}</div>
      </ha-card>`;
  }
}

const STYLE = `
  :host { display: block; --hp-radius: var(--ha-card-border-radius, 12px); }
  ha-card { padding: 12px 12px 4px; display:block; container-type: inline-size; }
  .top { display:flex; align-items:center; justify-content:space-between; padding: 4px 4px 12px; gap: 8px; }
  .topctl { display:flex; align-items:center; gap: 12px; }
  .h1 { font-size: 1.25rem; font-weight: 600; }
  .gear { font-size: 1.15rem; }
  .gear.on { background: rgba(var(--rgb-primary-color, 3,169,244), .15); color: var(--primary-color); }
  .pill { padding: 5px 12px; border-radius: 16px; border: 1px solid var(--divider-color); font-size: .85rem; background: var(--card-background-color); }
  .pill.away { background: rgba(120,144,156,.18); border-color: #78909c; }
  .alert { background: rgba(var(--rgb-error-color, 219,68,55), .12); color: var(--primary-text-color); border-radius: 8px; padding: 8px 12px; margin: 0 4px 10px; font-size: .9rem; display:flex; align-items:center; gap:8px; justify-content:space-between }
  .alert.info { background: rgba(var(--rgb-primary-color, 3,169,244), .12); }
  .alert.ok { background: rgba(67,160,71,.14); }
  code { font-size: .85em; }
  .settings { display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 10px; margin: 0 0 12px; }
  .sgroup { border: 1px solid var(--divider-color); border-radius: var(--hp-radius); padding: 10px 12px; background: var(--secondary-background-color); display:flex; flex-direction:column; gap: 8px; }
  .shead { font-weight: 600; display:flex; align-items:center; gap: 8px; width: 100%; text-align: left; padding: 0; min-height: 28px; }
  .shead .sinfo { margin-left: auto; font-weight: 400; font-size: .8rem; color: var(--secondary-text-color); }
  .gchev { transition: transform .2s; color: var(--secondary-text-color); }
  .sgroup.closed .gchev { transform: rotate(-90deg); }
  .sgroup.closed .sbody { display: none; }
  .sbody { display:flex; flex-direction:column; gap: 8px; }
  .srow { display:flex; align-items:center; justify-content:space-between; gap: 8px; font-size: .9rem; }
  .srow.col { flex-direction: column; align-items: flex-start; }
  .dim { opacity: .5; }
  .warnt { color: #e65100; }
  .room { border: 1px solid var(--divider-color); border-radius: var(--hp-radius); margin-bottom: 10px; padding: 10px 12px; background: var(--card-background-color); transition: box-shadow .2s; }
  .room.open { box-shadow: 0 2px 10px rgba(0,0,0,.08); }
  .room.paused:not(.open) { opacity: .7; }
  .head { display:flex; align-items:center; gap:10px; }
  .title { flex:1; display:flex; align-items:center; gap:10px; cursor:pointer; min-width:0; }
  .tt { min-width: 0; }
  .name { font-weight: 600; font-size: 1rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .status { display:flex; align-items:center; gap:6px; flex-wrap: wrap; margin-top: 2px; }
  .sub { color: var(--secondary-text-color); font-size: .82rem; }
  .temps { display:flex; flex-direction:column; align-items:flex-end; cursor:pointer; line-height:1.15; text-align:right }
  .big { font-size: 1.35rem; font-weight: 600; }
  .act { font-size: 1.1rem; width: 34px; height: 34px; border-radius: 50%; display:flex; align-items:center; justify-content:center; background: var(--secondary-background-color); filter: grayscale(1); opacity:.45; flex: none; }
  .act.heating { filter:none; opacity:1; background: rgba(255,111,0,.15); }
  .badge { font-size: .72rem; font-weight:600; padding: 2px 8px; border-radius: 10px; vertical-align: middle; white-space: nowrap; }
  .badge.warn { background: rgba(255,152,0,.18); color: #e65100; }
  .badge.muted { background: var(--secondary-background-color); color: var(--secondary-text-color); }
  .badge.hand { background: rgba(156,39,176,.14); color: #8e24aa; }
  .badge.away { background: rgba(120,144,156,.2); color: #546e7a; }
  .badge.ex { background: rgba(253,216,53,.3); color: #8d6e00; }
  .badge.boost { background: rgba(229,57,53,.14); color: #c62828; }
  .badge.offline { background: rgba(219,68,55,.15); color: var(--error-color, #c62828); }
  .sub2 { font-weight: 600; font-size: .85rem; margin-top: 6px; }
  .stats { display:flex; align-items:flex-end; justify-content:space-between; gap: 12px; padding: 4px 8px 8px; flex-wrap: wrap; }
  .stxt { font-size: .85rem; }
  .sbars { display:flex; align-items:flex-end; gap: 4px; height: 44px; }
  .sbar { width: 18px; height: 100%; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; gap: 2px; }
  .sbar .sfill { width: 100%; border-radius: 3px 3px 0 0; opacity: .55; }
  .sbar .sfill.today { opacity: 1; }
  .sbar span { font-size: .6rem; color: var(--secondary-text-color); line-height: 1; }
  .badge.win { background: rgba(3,169,244,.15); color: #0277bd; }
  button { font: inherit; color: inherit; cursor: pointer; border: none; background: none; }
  button:disabled { cursor: default; opacity: .4; }
  .link { color: var(--primary-color); font-size: .8rem; font-weight: 600; padding: 0 2px; }
  .icon { width: 32px; height: 32px; border-radius: 50%; font-size: 1rem; color: var(--secondary-text-color); }
  .icon:hover { background: var(--secondary-background-color); }
  .boostbtn { font-size: 1.05rem; }
  .boostbtn:hover { background: rgba(229,57,53,.12); }
  .switch { width: 40px; height: 22px; border-radius: 11px; background: var(--disabled-color, #bdbdbd); position: relative; flex:none; transition: background .2s; }
  .switch span { position:absolute; top:3px; left:3px; width:16px; height:16px; border-radius:50%; background:#fff; transition: left .2s; box-shadow: 0 1px 2px rgba(0,0,0,.3); }
  .switch.on { background: var(--primary-color); }
  .switch.on span { left: 21px; }
  .big-switch { transform: scale(1.15); }
  .mini { margin-top: 10px; cursor:pointer; }
  .bar { position: relative; height: 24px; border-radius: 6px; overflow: hidden; background: var(--secondary-background-color); flex:1; }
  .mini .bar { height: 10px; border-radius: 5px; }
  .seg { position:absolute; top:0; bottom:0; display:flex; align-items:center; justify-content:center; color:#fff; font-size:.72rem; font-weight:600; border-right: 1px solid rgba(255,255,255,.35); box-sizing:border-box; text-shadow: 0 1px 1px rgba(0,0,0,.25); white-space: nowrap; overflow: hidden; }
  .seg.pre { background-image: repeating-linear-gradient(135deg, rgba(255,255,255,.14) 0 6px, transparent 6px 12px) !important; }
  .seg.none { background: repeating-linear-gradient(45deg, var(--divider-color), var(--divider-color) 4px, transparent 4px, transparent 8px) !important; }
  .seg.dark { text-shadow: none; border-right-color: rgba(0,0,0,.12); }
  .seg.dark.pre { background-image: repeating-linear-gradient(135deg, rgba(0,0,0,.06) 0 6px, transparent 6px 12px) !important; }
  .bar.live .seg.cur { z-index: 1; box-shadow: inset 0 0 0 2px rgba(255,255,255,.75), 0 0 0 1px rgba(0,0,0,.08); font-weight: 700; }
  .bar.live .seg.cur.dark { box-shadow: inset 0 0 0 2px rgba(0,0,0,.25); }
  .mini .bar.live .seg.cur { box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.75); }
  .curpill { font-size: .78rem; font-weight: 700; padding: 1px 8px; border-radius: 10px; white-space: nowrap; }
  .mini .seg span { display:none; }
  .now { position:absolute; top:-2px; bottom:-2px; width:2px; background: var(--primary-text-color); box-shadow: 0 0 0 1px var(--card-background-color); }
  .week { margin-top: 12px; }
  .nowctl { display:flex; align-items:center; gap:10px; flex-wrap:wrap; padding: 6px 8px 10px; margin-bottom: 6px; border-bottom: 1px solid var(--divider-color); }
  .tnow { min-width: 64px; text-align:center; font-weight: 600; }
  .row { display:flex; align-items:center; gap:10px; padding: 3px 4px; border-radius: 8px; cursor:pointer; }
  .row:hover:not(.ruler) { background: var(--secondary-background-color); }
  .row.sel { background: rgba(var(--rgb-primary-color, 3,169,244), .1); }
  .row.today .dn { color: var(--primary-color); font-weight: 700; }
  .row.hasex .bar { outline: 2px dashed #f9a825; outline-offset: 1px; }
  .row.hol .bar { outline: 2px dotted #ab47bc; outline-offset: 1px; }
  .dn { width: 52px; font-size: .85rem; color: var(--secondary-text-color); flex:none; white-space: nowrap; }
  .dn small { font-size: .7rem; margin-left: 3px; opacity: .8; }
  .ruler { cursor: default; padding-top:0; }
  .ticks { flex:1; display:flex; justify-content:space-between; font-size:.7rem; color: var(--secondary-text-color); }
  .ticks2 { flex:1; position: relative; height: 14px; font-size: .68rem; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
  .ticks2 span { position: absolute; top: 0; transform: translateX(-50%); }
  .ticks2 span:first-child { transform: none; }
  .ticks2 span:last-child { transform: translateX(-100%); }
  .ruler.top { padding-bottom: 0; }
  .bar.big { height: 32px; }
  .gl { position: absolute; top: 0; bottom: 0; width: 1px; z-index: 2; pointer-events: none;
        background: repeating-linear-gradient(to bottom, rgba(255,255,255,.3) 0 3px, transparent 3px 6px); }
  .seg .sl { position: relative; z-index: 3; display:flex; flex-direction:column; align-items:center; line-height: 1.05; overflow: hidden; max-width: 100%; padding: 0 2px; box-sizing: border-box; }
  .seg .sl small { font-size: .6rem; font-weight: 500; opacity: .85; }
  .seg .sl b { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
  .editor { margin: 4px 0 10px 58px; padding: 10px 12px; border-left: 3px solid var(--primary-color); background: var(--secondary-background-color); border-radius: 0 8px 8px 0; }
  .exlist + .editor, .exlist ~ .editor { margin-left: 0; }
  .editor.ex { border-left-color: #f9a825; }
  .ed-title { font-weight: 600; margin-bottom: 6px; display:flex; align-items:center; justify-content:space-between; }
  .seg-ctl { display:inline-flex; border: 1px solid var(--divider-color); border-radius: 8px; overflow:hidden; margin-bottom: 8px; background: var(--card-background-color); }
  .seg-ctl button { padding: 5px 12px; font-size: .85rem; }
  .seg-ctl button.on { background: var(--primary-color); color: var(--text-primary-color, #fff); font-weight: 600; }
  .editor.ex .seg-ctl button.on { background: #f9a825; color: #3e2723; }
  .seg-ctl.wrap { flex-wrap: wrap; margin: 0; border: none; background: none; gap: 6px; overflow: visible; }
  .seg-ctl.wrap button { border: 1px solid var(--divider-color); border-radius: 14px; background: var(--card-background-color); }
  .seg-ctl.wrap button.on { border-color: var(--primary-color); background: var(--primary-color); color: var(--text-primary-color, #fff); }
  .slot { display:flex; align-items:center; gap:8px; padding: 4px 0; flex-wrap: wrap; }
  .dot { width: 10px; height: 10px; border-radius: 50%; flex:none; }
  select, .tval { font: inherit; color: var(--primary-text-color); background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 8px; padding: 6px 8px; }
  select.wide { width: 100%; box-sizing: border-box; }
  .hhmm { display:inline-flex; align-items:center; gap:2px; }
  .hhmm select { padding: 6px 4px; min-width: 52px; text-align:center; font-variant-numeric: tabular-nums; }
  .colon { font-weight: 600; }
  .uhr { font-size: .8rem; color: var(--secondary-text-color); margin-left: 4px; }
  select.kind { max-width: 190px; }
  .pname { font-size: .9rem; font-weight: 500; padding: 0 4px; }
  .stepper { display:flex; align-items:center; gap:2px; }
  .stepper button { width: 30px; height: 30px; border-radius: 8px; background: var(--card-background-color); border:1px solid var(--divider-color); font-size: 1.1rem; }
  .tval { width: 46px; text-align:center; padding: 6px 2px; }
  .unit { font-size: .8rem; color: var(--secondary-text-color); margin-right: 2px; }
  .del { margin-left: auto; }
  .ghost { padding: 6px 12px; border-radius: 8px; color: var(--primary-color); font-weight: 500; }
  .ghost:hover { background: rgba(var(--rgb-primary-color, 3,169,244), .1); }
  .ghost.danger { color: var(--error-color, #db4437); }
  .primary { padding: 7px 16px; border-radius: 8px; background: var(--primary-color); color: var(--text-primary-color, #fff); font-weight: 600; }
  .primary.small { padding: 4px 12px; font-size: .85rem; }
  .copy { margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--divider-color); }
  .lbl { font-size: .8rem; color: var(--secondary-text-color); }
  .chips { display:flex; flex-wrap:wrap; gap:6px; margin-top:6px; align-items:center; }
  .chip { padding: 4px 10px; border-radius: 14px; border: 1px solid var(--divider-color); background: var(--card-background-color); font-size: .82rem; }
  .chip.on { background: var(--primary-color); color: var(--text-primary-color, #fff); border-color: var(--primary-color); }
  .chip.missing { border-style: dashed; color: var(--secondary-text-color); }
  .chip.person { display:inline-flex; align-items:center; gap:6px; }
  .pdot { width: 8px; height: 8px; border-radius: 50%; background: var(--disabled-color, #bdbdbd); }
  .pdot.home { background: #43a047; }
  .chip.on .pdot.home { background: #b9f6ca; }
  .exlist { display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin: 10px 4px 4px; }
  .exchip { border-color: #f9a825; }
  .exchip.on { background: #f9a825; border-color: #f9a825; color: #3e2723; }
  select.newdate { padding: 4px 8px; font-size: .82rem; }
  .filebtn { cursor: pointer; }
  .olist { display:flex; flex-direction:column; gap: 4px; }
  .orow { display:flex; align-items:center; gap: 4px; padding: 2px 4px 2px 8px; border-radius: 8px; background: var(--card-background-color); border: 1px solid var(--divider-color); }
  .orow .onr { width: 20px; color: var(--secondary-text-color); font-size: .8rem; font-variant-numeric: tabular-nums; }
  .orow .oname { flex: 1; font-size: .9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .setup { background: var(--card-background-color); border: 1px dashed var(--divider-color); border-radius: 8px; padding: 8px 10px; font-size: .85rem; display:flex; flex-direction:column; gap: 6px; }
  .setup ol { margin: 0; padding-left: 18px; display:flex; flex-direction:column; gap: 4px; }
  .setup code { font-size: .8rem; }
  textarea.paste { width: 100%; box-sizing: border-box; font: .8rem monospace; margin-top: 6px; border: 1px solid var(--divider-color); border-radius: 8px; padding: 6px; background: var(--card-background-color); color: var(--primary-text-color); }
  details summary { cursor: pointer; }
  .imp { border: 1px solid var(--primary-color); border-radius: 8px; padding: 8px 10px; background: var(--card-background-color); display:flex; flex-direction:column; gap: 6px; }
  .actions { display:flex; align-items:center; gap:8px; margin-top: 10px; flex-wrap: wrap; }
  .spacer { flex: 1; }
  .hint { color: var(--secondary-text-color); font-size: .85rem; padding: 4px 0; }
  .hint.pad { padding: 16px 8px; }
  /* ---------- schmale Karten / Handy ---------- */
  @container (max-width: 560px) {
    ha-card { padding: 10px 8px 4px; }
    .room { padding: 10px; }
    .act { display: none; }
    .head { gap: 6px; }
    .head-only { display: none; }
    .big { font-size: 1.2rem; }
    .temps .sub { font-size: .74rem; }
    .chev { width: 28px; }
    .icon { width: 36px; height: 36px; }
    .status .sub { font-size: .78rem; }
    .settings { grid-template-columns: 1fr; }
    .dn { width: 40px; font-size: .8rem; }
    .row { gap: 6px; padding: 4px 2px; }
    .bar { height: 28px; }
    .bar.big { height: 34px; }
    .ticks2 .minor { display: none; }
    .editor { margin: 4px 0 10px 0; padding: 8px 10px; border-radius: 0 8px 8px 0; }
    .seg-ctl { display: flex; }
    .seg-ctl:not(.wrap) button { flex: 1; padding: 8px 6px; }
    .slot { display: grid; grid-template-columns: 12px auto 1fr 36px; gap: 6px 8px; padding: 6px 0; border-bottom: 1px solid var(--divider-color); }
    .slot .del { grid-column: 4; grid-row: 1; margin: 0; }
    .slot .stepper { grid-column: 2 / 4; grid-row: 2; }
    .slot .pname, .uhr { display: none; }
    select.kind { max-width: none; width: 100%; font-size: .9rem; padding: 6px 2px 6px 6px; }
    .stepper button { width: 38px; height: 38px; }
    .hhmm select { min-width: 56px; padding: 8px 4px; }
    .chip { padding: 7px 12px; }
    .nowctl { padding: 6px 2px 10px; }
    .actions { gap: 6px; }
    .actions .savebtn { order: -1; flex: 1 1 100%; padding: 11px; font-size: 1rem; }
    .actions select { flex: 1 1 100%; }
    .exlist { margin: 10px 2px 4px; }
    .upanel { padding: 10px 8px; }
    .ubtns { width: 100%; justify-content: flex-end; }
    .uroom { flex-wrap: wrap; }
  }
  .suit { position: relative; font-size: 1.05rem; }
  .suit.active { background: rgba(120,144,156,.22); }
  .suit .cnt { position: absolute; top: 2px; right: 0; min-width: 15px; height: 15px; border-radius: 8px; background: var(--primary-color); color: var(--text-primary-color, #fff); font-size: .62rem; font-weight: 700; line-height: 15px; text-align: center; padding: 0 3px; box-sizing: border-box; }
  .upanel { border: 1px solid var(--divider-color); border-radius: var(--hp-radius); padding: 10px 12px; margin: 0 0 12px; background: var(--secondary-background-color); display:flex; flex-direction:column; gap: 8px; }
  .uhead { display:flex; align-items:center; justify-content:space-between; gap: 8px; flex-wrap: wrap; }
  .h2 { font-weight: 600; font-size: 1.02rem; }
  .urow { display:flex; align-items:center; justify-content:space-between; gap: 8px; padding: 8px 10px; border-radius: 8px; background: var(--card-background-color); border: 1px solid var(--divider-color); flex-wrap: wrap; }
  .urow.aktiv { border-color: #78909c; box-shadow: inset 3px 0 0 #78909c; }
  .ubtns { display:flex; gap: 2px; margin-left: auto; }
  .ueditor { border: 1px solid var(--primary-color); border-radius: 8px; padding: 10px 12px; background: var(--card-background-color); display:flex; flex-direction:column; gap: 8px; }
  .utext { font: inherit; color: var(--primary-text-color); background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 8px; padding: 7px 8px; width: 100%; box-sizing: border-box; }
  .dtsel { display:inline-flex; align-items:center; gap: 4px; flex-wrap: wrap; }
  .dtsel input[type=date] { font: inherit; color: var(--primary-text-color); background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 8px; padding: 5px 8px; color-scheme: light dark; }
  .dtsel select { padding: 6px 4px; min-width: 52px; }
  .uroom { padding: 2px 0; }
  .uval { display:inline-flex; align-items:center; gap: 4px; }
  .stepper.inherit .tnow { color: var(--secondary-text-color); font-weight: 500; }
  .seg.uov { background-image: repeating-linear-gradient(135deg, rgba(255,255,255,.28) 0 4px, transparent 4px 9px); border-left: 2px solid rgba(0,0,0,.25); border-right: 2px solid rgba(0,0,0,.25); z-index: 1; }
  .seg.uov.dark { background-image: repeating-linear-gradient(135deg, rgba(0,0,0,.08) 0 4px, transparent 4px 9px); }
  .foot { text-align:right; font-size:.65rem; color: var(--secondary-text-color); opacity:.6; padding: 2px 4px; }
`;

if (!customElements.get("heizplan-card")) {
  customElements.define("heizplan-card", HeizplanCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "heizplan-card",
    name: "Heizplan",
    description: "Wochenplan-Editor f\u00fcr Better Thermostat",
    preview: false,
  });
  console.info(`%c HEIZPLAN-CARD %c ${VERSION} `, "background:#ff6f00;color:#fff;font-weight:700", "");
}

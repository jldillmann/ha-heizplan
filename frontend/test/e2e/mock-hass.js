// A fake `hass` object for the test page: three Better Thermostat rooms,
// the Heizplan websocket subscription and recorded action calls.
// The clock of the page is fixed by the tests at Thursday 2026-12-10 10:30.

const PRESETS = ["none", "eco", "away", "sleep", "boost", "comfort"];
// what Better Thermostat tells, and what the integration sends per room with a plan
const PRESET_TEMPERATURES = { eco: 18, sleep: 17, comfort: 21.5, away: 16, boost: 24 };

function climate(id, current, target, extra = {}) {
  return {
    entity_id: id,
    state: "heat",
    attributes: {
      friendly_name: id,
      current_temperature: current,
      temperature: target,
      hvac_action: "idle",
      preset_mode: "none",
      preset_modes: PRESETS,
      window_open: false,
      bt_preset_temperatures: { ...PRESET_TEMPERATURES },
      ...extra,
    },
    last_changed: "2026-12-10T08:00:00+00:00",
    last_updated: "2026-12-10T08:00:00+00:00",
  };
}

/** A decision of the integration (RoomDecision.as_dict) with defaults. */
function decision(reason, target, status, extra = {}) {
  return {
    reason,
    target,
    actions: [],
    timestamp: "2026-12-10T08:00:00+00:00",
    since: "2026-12-10T07:30:00+00:00",
    status,
    until: null,
    next_at: null,
    next_target: null,
    can_boost: false,
    ...extra,
  };
}

const week = (workday, weekend) => [workday, workday, workday, workday, workday, weekend, weekend];

// the integration the card talks to is the one the committed bundle was built for
const { version: INTEGRATION_VERSION } = await (
  await fetch("/custom_components/heizplan/manifest.json")
).json();

export const STATE = {
  api_version: 1,
  version: INTEGRATION_VERSION,
  active: true,
  away: false,
  away_source: "presence",
  away_since: "2026-12-10T06:45:00+00:00",
  away_due: null,
  backup_last: null,
  entities: { active: "switch.heizplan_aktiv", away: "switch.heizplan_abwesend" },
  rooms: {
    "climate.wohnzimmer": {
      enabled: true,
      days: week(
        [
          { t: "06:00", temp: 21 },
          { t: "08:30", temp: 18 },
          { t: "16:30", temp: 21.5 },
          { t: "22:00", preset: "sleep" },
        ],
        [
          { t: "08:00", temp: 21 },
          { t: "23:00", preset: "sleep" },
        ],
      ),
      exceptions: { "2026-12-24": [{ t: "07:00", temp: 22 }] },
    },
    "climate.bad": {
      enabled: true,
      days: week(
        [
          { t: "05:30", temp: 22 },
          { t: "07:30", preset: "eco" },
          { t: "19:00", temp: 22 },
          { t: "21:00", preset: "eco" },
        ],
        [
          { t: "07:30", temp: 22 },
          { t: "22:00", preset: "eco" },
        ],
      ),
      exceptions: {},
    },
    "climate.arbeitszimmer": {
      enabled: false,
      days: week(
        [
          { t: "08:00", temp: 20 },
          { t: "17:00", temp: 17 },
        ],
        [{ t: "00:00", temp: 17 }],
      ),
      exceptions: {},
    },
  },
  overrides: {
    "climate.bad": {
      since: "2026-12-10T09:00:00+00:00",
      until: "2026-12-10T10:00:00+00:00",
      kind: "boost",
      temperature: null,
    },
  },
  absences: [
    {
      id: "a1",
      name: "Skiurlaub",
      start: "2026-12-12T08:00",
      end: "2026-12-14T18:00",
      temp: 16,
      temps: { "climate.bad": 18 },
    },
  ],
  settings: {
    presence_auto: true,
    persons: [],
    away_delay_minutes: 20,
    away_mode: "away",
    away_temperature: 17,
    absence_ends_on_return: true,
    override_mode: "next_slot",
    override_hours: 3,
    preheat: false,
    preheat_sensor: "",
    preheat_direction_sensor: "",
    preheat_km: 5,
    notify_action: "",
    notify_entities: [],
    window_notice: false,
    window_minutes: 10,
    window_snooze_minutes: 10,
    outdoor_sensor: "",
    window_outdoor_max: 12,
    outage_notice: false,
    outage_minutes: 60,
    holidays: true,
    holiday_calendar: "calendar.feiertage",
    holiday_weekday: 6,
    boost_minutes: 30,
    boost_temperature: 24,
    boiler_notice: true,
    backup: false,
    backup_target: "",
  },
  order: [],
  preheat_direction_sensor: "",
  heat_source: null,
  holidays: { "2026-12-25": "1. Weihnachtstag", "2026-12-26": "2. Weihnachtstag" },
  next_change: { at: "2026-12-10T15:30:00+00:00", entity_id: "climate.wohnzimmer", target: 21.5 },
  decisions: {
    "climate.wohnzimmer": decision("schedule", 18, "plan", {
      next_at: "2026-12-10T15:30:00+00:00",
      next_target: 21.5,
      can_boost: true,
    }),
    "climate.bad": decision("override", null, "boost", {
      until: "2026-12-10T10:00:00+00:00",
    }),
    "climate.arbeitszimmer": decision("disabled", null, "paused"),
  },
  deviations: {},
  orphaned: [],
  windows_open: { "climate.arbeitszimmer": "2026-12-10T09:10:00+00:00" },
  doors_open: {},
  thermostats_offline: {},
  heat: {
    "climate.wohnzimmer": {
      current_temperature: 20.4,
      target_temperature: 18,
      demand: 0,
      heating: false,
      blocked_by: null,
      preset_temperatures: PRESET_TEMPERATURES,
    },
    "climate.bad": {
      current_temperature: 22.1,
      target_temperature: 24,
      demand: 1.9,
      heating: true,
      blocked_by: null,
      preset_temperatures: PRESET_TEMPERATURES,
    },
    "climate.arbeitszimmer": {
      current_temperature: 18.2,
      target_temperature: 17,
      demand: 0,
      heating: false,
      blocked_by: "window",
      preset_temperatures: PRESET_TEMPERATURES,
    },
  },
};

/**
 * The sensors of the boiler between `start` and `end`, a row per change: the burner
 * runs 14 of every 40 minutes, no proposal from 09:00 to 09:30 (UTC+1).
 */
function boilerHistory(ids, start, end) {
  const sample = (t) => {
    const phase = Math.floor(t / 120000) % 20;
    const flame = phase < 7;
    const flow = Math.round((42 + (flame ? phase * 1.4 : 9 - phase * 0.4)) * 10) / 10;
    const block = t >= Date.parse("2026-12-10T08:00:00Z") && t < Date.parse("2026-12-10T08:30:00Z");
    return {
      vorlauf: String(flow),
      rucklauf: String(flow - (flame ? 6 : 3)),
      vorlauf_vorschlag: block ? "unknown" : t < end - 3600000 ? "46" : "50",
      raumregler: t < end - 2 * 3600000 ? "52" : "55",
      vorlauf_steuerung: block ? "unknown" : t < end - 3600000 ? "40" : "45",
      // falls slowly, as before noon on a winter day
      aussentemperatur: (4.6 + Math.floor((end - t) / 3600000) * 0.3).toFixed(1),
      brenner: flame ? "on" : "off",
      steuerung: block
        ? "blocked"
        : t < end - 3 * 3600000
          ? "silent"
          : flame
            ? "heating"
            : "waiting",
      // switched to active two hours ago
      thermensteuerung: t < end - 2 * 3600000 ? "observe" : "active",
    };
  };
  const result = Object.fromEntries(ids.map((id) => [id, []]));
  for (let t = start; t < end; t += 120000) {
    const values = sample(t);
    for (const id of ids) {
      const s = values[id.split("therme_")[1]];
      if (result[id].at(-1)?.s !== s) result[id].push({ s, lu: t / 1000 });
    }
  }
  return result;
}

/** 12 h of the burner: 14 runs, unavailable for a while, on at the end. */
function burnerHistory(start) {
  const rows = [{ s: "off", lu: start / 1000 }];
  const at = (minute, s) => rows.push({ s, lu: start / 1000 + minute * 60 });
  for (let run = 0; run < 14; run++) {
    const begin = 20 + run * 50;
    if (run === 6) {
      at(begin - 12, "unavailable");
      at(begin - 4, "off");
    }
    at(begin, "on");
    if (run < 13) at(begin + 7 + (run % 3) * 2, "off");
  }
  return rows;
}

export function createHass(onChange) {
  const calls = [];
  let listener = null;
  const events = { ready: new Set(), disconnected: new Set() };
  const publish = (kinds) => listener?.({ kinds, entity_ids: null, state: { ...STATE } });
  // the card opens the dialog of a thermostat with this event
  window.addEventListener("hass-more-info", (e) =>
    calls.push({ type: "more-info", entityId: e.detail.entityId }),
  );
  async function setBoilerParameter({ parameter, value }) {
    if (hass.writeDelay) await new Promise((done) => setTimeout(done, hass.writeDelay));
    if (hass.failWrites)
      throw {
        code: "service_validation_error",
        message: "Die Therme hat den Wert nicht übernommen, es gilt weiter 5.",
        translation_domain: "heizplan",
        translation_key: "boiler_param_refused",
      };
    const boiler_params = STATE.heat_source.boiler_params.map((p) =>
      p.key === parameter ? { ...p, value, original: p.original ?? p.value } : p,
    );
    STATE.heat_source = { ...STATE.heat_source, boiler_params };
    listener?.({
      kinds: ["heat_source"],
      entity_ids: null,
      patch: { heat_source: STATE.heat_source },
    });
    return null;
  }

  const hass = {
    states: {
      "climate.wohnzimmer": climate("climate.wohnzimmer", 20.4, 18, { hvac_action: "heating" }),
      "climate.bad": climate("climate.bad", 22.1, 24, { preset_mode: "boost" }),
      "climate.arbeitszimmer": climate("climate.arbeitszimmer", 18.2, 17, { window_open: true }),
      "switch.heizplan_aktiv": { entity_id: "switch.heizplan_aktiv", state: "on", attributes: {} },
      "switch.heizplan_abwesend": {
        entity_id: "switch.heizplan_abwesend",
        state: "off",
        attributes: {},
      },
      "person.jo": { entity_id: "person.jo", state: "home", attributes: { friendly_name: "Jo" } },
      "calendar.feiertage": {
        entity_id: "calendar.feiertage",
        state: "off",
        attributes: { friendly_name: "Feiertage NRW" },
      },
    },
    entities: {
      "climate.wohnzimmer": {
        entity_id: "climate.wohnzimmer",
        platform: "better_thermostat",
        area_id: "wohnzimmer",
      },
      "climate.bad": { entity_id: "climate.bad", platform: "better_thermostat", area_id: "bad" },
      "climate.arbeitszimmer": {
        entity_id: "climate.arbeitszimmer",
        platform: "better_thermostat",
        area_id: "arbeitszimmer",
      },
      "calendar.feiertage": { entity_id: "calendar.feiertage", platform: "holiday" },
    },
    devices: {},
    areas: {
      wohnzimmer: { area_id: "wohnzimmer", name: "Wohnzimmer" },
      bad: { area_id: "bad", name: "Badezimmer" },
      arbeitszimmer: { area_id: "arbeitszimmer", name: "Arbeitszimmer" },
    },
    services: { heizplan: { set_plan: {} }, notify: { mobile_app_pixel: {} } },
    config: { time_zone: "Europe/Berlin" },
    user: { is_admin: true },
    calls,
    /** every write takes this long (ms of the page clock) */
    writeDelay: 0,
    /** true or (domain, service, data) => boolean: the write is rejected */
    failWrites: false,
    /** something changed elsewhere: apply it to the state and tell the cards */
    change(mutate) {
      mutate(STATE);
      publish(["rooms", "settings", "state", "decisions"]);
    },
    disconnect() {
      this.connection.connected = false;
      listener = null;
      events.disconnected.forEach((f) => f());
    },
    reconnect() {
      this.connection.connected = true;
      events.ready.forEach((f) => f());
    },
    connection: {
      connected: true,
      addEventListener: (event, f) => events[event].add(f),
      removeEventListener: (event, f) => events[event].delete(f),
      async subscribeMessage(callback, message) {
        if (message.type !== "heizplan/subscribe") throw new Error("unknown subscription");
        listener = callback;
        setTimeout(
          () =>
            callback({
              kinds: ["rooms", "settings", "state", "decisions"],
              entity_ids: null,
              state: STATE,
            }),
          0,
        );
        return async () => {
          listener = null;
        };
      },
    },
    async callService(domain, service, data) {
      calls.push({ domain, service, data });
      if (hass.writeDelay) await new Promise((done) => setTimeout(done, hass.writeDelay));
      const fail = hass.failWrites;
      if (typeof fail === "function" ? fail(domain, service, data) : fail)
        throw { code: "home_assistant_error", message: "Schreiben abgelehnt" };
      if (domain === "heizplan" && service === "set_settings") {
        STATE.settings = { ...STATE.settings, ...data.values };
        publish(["settings"]);
      }
      if (domain === "heizplan" && service === "set_order") {
        STATE.order = data.entity_id;
        publish(["state"]);
      }
      const room = hass.states[data?.entity_id]?.attributes.room;
      if (domain === "switch" && room) {
        const enabled = service === "turn_on";
        STATE.rooms[room] = { ...STATE.rooms[room], enabled };
        publish(["rooms"]);
      }
      if (domain === "heizplan" && service === "set_plan") {
        STATE.rooms[data.entity_id] = data.plan;
        listener?.({ kinds: ["rooms"], entity_ids: [data.entity_id], state: { ...STATE } });
      }
      const gas = STATE.heat_source?.gas;
      if (domain === "heizplan" && gas && /gas_(reading|energy)$/.test(service)) {
        let readings = gas.readings;
        if (service === "remove_gas_reading") readings = readings.filter((r) => r.at !== data.at);
        if (service === "add_gas_reading")
          readings = [...readings, { at: new Date().toISOString(), value: data.value }];
        STATE.heat_source = {
          ...STATE.heat_source,
          gas: { ...gas, readings, energy: data.energy ?? gas.energy },
        };
        listener?.({
          kinds: ["heat_source"],
          entity_ids: null,
          patch: { heat_source: STATE.heat_source },
        });
      }
      const params = domain === "heizplan" && service === "set_heat_source_params";
      if (params || (domain === "select" && service === "select_option")) {
        STATE.heat_source = {
          ...STATE.heat_source,
          ...(params
            ? { params: { ...STATE.heat_source.params, ...data } }
            : { mode: data.option }),
        };
        listener?.({
          kinds: ["heat_source"],
          entity_ids: null,
          patch: { heat_source: STATE.heat_source },
        });
      }
      onChange?.();
    },
    async callWS(message) {
      if (message.type === "call_service") {
        await hass.callService(message.domain, message.service, message.service_data);
        const response =
          message.service === "import" ? { rooms: 1, warnings: [], previous: {} } : null;
        return { context: {}, response };
      }
      calls.push(message);
      if (message.type === "heizplan/set_boiler_parameter") return setBoilerParameter(message);
      if (message.type === "heizplan/state") return STATE;
      if (message.type === "history/history_during_period") {
        const id = message.entity_ids[0];
        const start = Date.parse(message.start_time);
        // the curve of the boiler card asks for several sensors at once
        if (message.entity_ids.length > 1)
          return boilerHistory(message.entity_ids, start, Date.parse(message.end_time));
        if (id.startsWith("binary_sensor.")) {
          // like the recorder: the state at `start`, then the changes until `end`
          const end = Date.parse(message.end_time);
          const all = burnerHistory(end - 12 * 3600000);
          const held = all.filter((r) => r.lu * 1000 <= start).at(-1) ?? all[0];
          const later = all.filter((r) => r.lu * 1000 > start && r.lu * 1000 <= end);
          return { [id]: [{ s: held.s, lu: start / 1000 }, ...later] };
        }
        // a plausible week: Soll steps of the plan, Ist follows it slowly, heating after each rise
        const rows = [];
        const sollAt = (h) => (h < 6 ? 17 : h < 8.5 ? 21 : h < 16.5 ? 18 : h < 22 ? 21.5 : 17);
        let ist = 17.8;
        for (let d = 0; d < 7; d++) {
          for (let half = 0; half < 48; half++) {
            const h = half / 2;
            const soll = sollAt(h);
            ist += (soll - ist) * 0.18 + Math.sin(d * 7 + half) * 0.04;
            const heating = soll - ist > 0.35;
            rows.push({
              s: "heat",
              a: {
                temperature: soll,
                current_temperature: Math.round(ist * 10) / 10,
                hvac_action: heating ? "heating" : "idle",
              },
              lu: (start + d * 86400000 + h * 3600000) / 1000,
            });
          }
        }
        return { [id]: rows };
      }
      return {};
    },
  };
  return hass;
}

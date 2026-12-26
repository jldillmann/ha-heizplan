const clone = (o) => JSON.parse(JSON.stringify(o));
function addRoom(hass, STATE, id, name, extra = {}, dec = {}) {
  const st = clone(hass.states["climate.wohnzimmer"]);
  st.entity_id = id;
  st.attributes.friendly_name = name;
  st.attributes.hvac_action = "idle";
  Object.assign(st.attributes, extra);
  hass.states[id] = st;
  const area = id.split(".")[1];
  hass.entities[id] = { entity_id: id, platform: "better_thermostat", area_id: area };
  hass.areas[area] = { area_id: area, name };
  STATE.rooms[id] = clone(STATE.rooms["climate.wohnzimmer"]);
  STATE.rooms[id].exceptions = {};
  STATE.decisions[id] = { ...clone(STATE.decisions["climate.wohnzimmer"]), ...dec };
  STATE.heat[id] = {
    current_temperature: st.attributes.current_temperature,
    target_temperature: 18,
    demand: dec.demand ?? 0,
    heating: false,
    blocked_by: null,
    preset_temperatures: { ...st.attributes.bt_preset_temperatures },
  };
}
/** A boiler observed for 5.5 hours; the room controller asks for more than the proposal. */
function heatSourceFixture(hass, STATE) {
  hass.entities["select.therme_thermensteuerung"] = {
    entity_id: "select.therme_thermensteuerung",
    platform: "heizplan",
    translation_key: "heat_source_mode",
  };
  const now = Date.parse("2026-12-10T10:30:00+01:00");
  // the sensors of the device "Therme": [domain, translation key, entity id, live state]
  for (const [domain, key, name, state] of [
    ["sensor", "boiler_flow", "vorlauf", "48.5"],
    ["sensor", "boiler_return", "rucklauf", "42.0"],
    ["sensor", "boiler_spread", "spreizung", "6.5"],
    ["sensor", "boiler_modulation", "modulation", "38"],
    ["sensor", "boiler_pressure", "wasserdruck", "1.4"],
    ["sensor", "boiler_flow_desired", "vorlauf_soll", "50.0"],
    ["sensor", "boiler_state", "status", "4"],
    ["sensor", "boiler_partload", "teillast", "10.5"],
    ["sensor", "boiler_block_time", "sperrzeit", "20"],
    ["sensor", "boiler_flow_max", "max_vorlauf", "75"],
    ["sensor", "boiler_burner_hours", "brennerstunden", "8421"],
    ["sensor", "boiler_starts_total", "starts_gesamt", "30567"],
    ["sensor", "flow_proposal", "vorlauf_vorschlag", "50.0"],
    ["sensor", "controller_flow", "raumregler", "55.0"],
    ["sensor", "control_flow", "vorlauf_steuerung", "45.0"],
    ["sensor", "outdoor_temperature", "aussentemperatur", "4.6"],
    ["sensor", "burner_starts", "brennerstarts", "14"],
    ["sensor", "burner_run_time", "laufzeit", "3.8"],
    ["binary_sensor", "burner", "brenner", "on"],
    ["binary_sensor", "heat_source_pump", "pumpe", "on"],
  ]) {
    const entity_id = `${domain}.therme_${name}`;
    const changed = new Date(now - 10000).toISOString();
    hass.entities[entity_id] = { entity_id, platform: "heizplan", translation_key: key };
    hass.states[entity_id] = {
      entity_id,
      state,
      attributes: {},
      last_changed: changed,
      last_updated: changed,
    };
  }
  STATE.heat_source = {
    mode: "observe",
    connected: true,
    values: {
      flow: 48.5,
      return: 42,
      flame: true,
      state_number: 4,
      pump: true,
      modulation: 38,
      pressure: 1.4,
      flow_desired: 50,
      external_min: 55,
    },
    device: {
      partload_kw: 10.5,
      block_time: 20,
      flowset_max: 75,
      pump_mode: "post_run",
      postrun: 5,
      burner_hours: 8421,
      starts_total: 30567,
    },
    knob: 50,
    proposal: {
      reason: "demand",
      request: true,
      flow: 50,
      rooms: ["climate.bad", "climate.wohnzimmer"],
      kelvin: 1.9,
      total: 2.6,
      parts: {
        base: 31,
        outdoor: 9,
        bonus: 19,
        low: 30,
        high: 60,
        flow: 50,
        room: 20,
        highest: 20,
        average: 19.5,
      },
      needs: [
        [20, 1.9],
        [19, 0.7],
      ],
    },
    foreign: { at: new Date(now - 10000).toISOString(), flow: 55, blocked: false },
    stats: { starts: 14, average_minutes: 3.8, short: 9, hours_observed: 5.5, missed: 2 },
    recommendations: ["short_cycling", "low_spread"],
    spread: 6,
    params: {
      flow_min: 30,
      flow_max: 60,
      flow_base: 40,
      curve_reference: "highest",
      curve_room: 20,
      curve_slope: 1,
      curve_exponent: 1,
      gain: 10,
      rise_lead: 0,
      demand_min: 0,
      collect_time: 20,
      block_min: 20,
      min_burn: 10,
      soft_start: 15,
      run_pause: 45,
      pause_below: 1,
    },
    outdoor: 9,
    control: null,
    history: [],
  };
}
/** A running absence (Skiurlaub until Mon 18:00): Badezimmer 18 °C, Wohnzimmer 16 °C, both lowered. */
function absenceFixture(hass, STATE) {
  STATE.absences = [
    {
      id: "a1",
      name: "Skiurlaub",
      start: "2026-12-10T08:00",
      end: "2026-12-14T18:00",
      temp: 16,
      temps: { "climate.bad": 18 },
    },
    {
      id: "a2",
      name: "Weihnachten bei Oma",
      start: "2026-12-23T10:00",
      end: "2026-12-27T16:00",
      temp: 15,
      temps: {},
    },
  ];
  STATE.overrides = {};
  for (const [id, temp] of [
    ["climate.wohnzimmer", 16],
    ["climate.bad", 18],
  ]) {
    STATE.decisions[id] = {
      ...STATE.decisions[id],
      status: "absence",
      reason: "absence",
      target: temp,
      until: "2026-12-14T17:00:00+00:00",
      next_at: null,
    };
    // what the thermostat reports once the absence temperature is set
    hass.states[id].attributes.temperature = temp;
    hass.states[id].attributes.preset_mode = "none";
    STATE.heat[id] = {
      ...STATE.heat[id],
      target_temperature: temp,
      demand: 0,
      heating: false,
    };
  }
}
/**
 * The overview card: the boiler heats three of five rooms, one has its window open.
 */
function overviewFixture(hass, STATE) {
  heatSourceFixture(hass, STATE);
  hass.states["sensor.aussen"] = { entity_id: "sensor.aussen", state: "3.0", attributes: {} };
  STATE.settings = { ...STATE.settings, outdoor_sensor: "sensor.aussen" };
  STATE.overrides = {};
  addRoom(hass, STATE, "climate.kueche", "Küche", { current_temperature: 20.1 });
  addRoom(hass, STATE, "climate.schlafzimmer", "Schlafzimmer", { current_temperature: 17.4 });
  for (const [id, current, target, heating] of [
    ["climate.wohnzimmer", 19.2, 21, true],
    ["climate.bad", 20.6, 22, true],
    ["climate.kueche", 20.1, 20.5, true],
    ["climate.schlafzimmer", 17.4, 17, false],
    ["climate.arbeitszimmer", 18, 20, false],
  ]) {
    STATE.heat[id] = {
      ...STATE.heat[id],
      current_temperature: current,
      target_temperature: target,
      demand: Math.max(0, Math.round((target - current) * 10) / 10),
      heating,
    };
  }
  STATE.order = [
    "climate.wohnzimmer",
    "climate.bad",
    "climate.kueche",
    "climate.schlafzimmer",
    "climate.arbeitszimmer",
  ];
  STATE.windows_open = { "climate.arbeitszimmer": "2026-12-10T09:24:00+00:00" };
}
/** `GasMeter.as_dict`: calibrated with six readings. */
function gasFixture(changes = {}) {
  const readings = [
    ["2026-10-01T06:00:00+00:00", 1020.114],
    ["2026-10-20T06:00:00+00:00", 1062.3],
    ["2026-11-05T17:30:00+00:00", 1105.02],
    ["2026-11-20T07:15:00+00:00", 1150.6],
    ["2026-12-01T07:00:00+00:00", 1186.481],
    ["2026-12-08T06:45:00+00:00", 1215.9],
  ].map(([at, value]) => ({ at, value }));
  return {
    available: true,
    accuracy: 6.2,
    today: 2.318,
    yesterday: 5.904,
    week: 38.55,
    week_days: 7,
    meter: 1234.56,
    expected: 1234.56,
    energy: 10.5,
    readings,
    ...changes,
  };
}
/** `BoilerParams.as_list`: d.02 was changed before. */
function boilerParamsFixture() {
  const number = (key, value, original, unit, minimum, maximum) => ({
    ...{ key, value, original, unit, minimum, maximum },
    options: [],
  });
  return [
    number("postrun", 5, null, "min", 2, 60),
    number("block_time", 20, 15, "min", 2, 60),
    number("partload_kw", 10, null, "kW", 4, 10),
    {
      key: "pump_mode",
      value: "post_run",
      original: null,
      unit: "",
      minimum: 0,
      maximum: 0,
      options: ["post_run", "permanent", "winter"],
    },
  ];
}
/** `DayLog.as_dict`: 30 days until today; Heizplan controls since eight days. */
function daysFixture({ gas = true, advice = true } = {}) {
  const today = Date.parse("2026-12-10T12:00:00Z");
  const days = Array.from({ length: 30 }, (_, i) => {
    const age = 29 - i;
    const active = age < 8;
    const outdoor = Math.round((5 + 4 * Math.sin(i / 3) + (i === 4 ? 9 : 0)) * 10) / 10;
    const hours = age === 0 ? 10.5 : age === 12 ? 14 : 24;
    const m3 = Math.round((20 - outdoor) * (active ? 0.36 : 0.41) * (hours / 24) * 100) / 100;
    return {
      day: new Date(today - age * 86400000).toISOString().slice(0, 10),
      hours,
      mode: age === 8 ? null : active ? "active" : "observe",
      starts: active ? 14 + (i % 4) : 34 + ((i * 7) % 11),
      minutes: active ? 11.5 + (i % 3) : 4 + (i % 3) / 2,
      low: active ? 78 : 41,
      outdoor,
      gas: gas ? m3 : null,
      per_degree:
        gas && age > 0 && hours >= 20 && outdoor < 15
          ? Math.round((m3 / (20 - outdoor)) * 1000) / 1000
          : null,
    };
  });
  const side = (n, starts, minutes, low, per_degree) => ({
    days: n,
    starts,
    minutes,
    low,
    outdoor: 4.8,
    per_degree: gas ? per_degree : null,
  });
  return {
    days,
    compare: { observe: side(20, 38.9, 4.5, 41, 0.412), active: side(7, 15.6, 12.4, 78, 0.361) },
    slope_advice: advice ? { slope: 1.3, lack: 0.7, duty: 0.82, days: 4 } : null,
  };
}
export function scenario(s, hass, STATE) {
  switch (s) {
    case "params":
    case "params-user":
      heatSourceFixture(hass, STATE);
      STATE.heat_source = { ...STATE.heat_source, boiler_params: boilerParamsFixture() };
      if (s === "params-user") hass.user = { is_admin: false };
      break;
    case "heat-source-user":
      heatSourceFixture(hass, STATE);
      hass.user = { is_admin: false };
      break;
    case "gas":
    case "gas-user":
      heatSourceFixture(hass, STATE);
      STATE.heat_source = { ...STATE.heat_source, gas: gasFixture() };
      if (s === "gas-user") hass.user = { is_admin: false };
      break;
    case "gas-new":
    case "gas-one":
      // not calibrated: no or one reading
      heatSourceFixture(hass, STATE);
      STATE.heat_source = {
        ...STATE.heat_source,
        gas: gasFixture({
          accuracy: null,
          today: null,
          yesterday: null,
          week: null,
          week_days: 2,
          meter: null,
          expected: null,
          readings: s === "gas-one" ? gasFixture().readings.slice(0, 1) : [],
        }),
      };
      break;
    case "gas-stale":
      heatSourceFixture(hass, STATE);
      STATE.heat_source = {
        ...STATE.heat_source,
        values: { ...STATE.heat_source.values, flame: null },
        gas: gasFixture({ available: false, week_days: 3 }),
      };
      break;
    case "overview":
      overviewFixture(hass, STATE);
      break;
    case "overview-many":
      overviewFixture(hass, STATE);
      for (let i = 0; i < 5; i++)
        addRoom(hass, STATE, `climate.r${i}`, `Zimmer ${i + 1} mit einem sehr langen Namen`);
      break;
    case "heat-source-active": {
      // Heizplan controls the boiler; no room controller on the bus
      heatSourceFixture(hass, STATE);
      const entity_id = "sensor.therme_steuerung";
      hass.entities[entity_id] = {
        entity_id,
        platform: "heizplan",
        translation_key: "heat_source_control",
      };
      STATE.heat_source = {
        ...STATE.heat_source,
        mode: "active",
        foreign: null,
        recommendations: ["pump_postrun"],
        control: {
          status: "heating",
          why: "demand",
          flow: 45,
          blocked: false,
          adjusted: "soft",
          dry_run: false,
          offline: [],
          basis: null,
        },
      };
      break;
    }
    case "heat-source-dry":
    case "heat-source-silent":
    case "heat-source-fault":
    case "overview-fault": {
      if (s === "overview-fault") overviewFixture(hass, STATE);
      else heatSourceFixture(hass, STATE);
      const entity_id = "sensor.therme_steuerung";
      hass.entities[entity_id] = {
        entity_id,
        platform: "heizplan",
        translation_key: "heat_source_control",
      };
      const dry = s === "heat-source-dry";
      const fault = s === "heat-source-fault" || s === "overview-fault";
      const control = {
        status: dry ? "heating" : fault ? "fault" : "silent",
        why: dry ? "demand" : fault ? "boiler_fault" : "room_offline",
        flow: dry ? 45 : null,
        blocked: fault,
        adjusted: dry ? "soft" : null,
        basis: null,
        dry_run: dry,
        offline: s === "heat-source-silent" ? ["climate.bad"] : [],
      };
      STATE.heat_source = {
        ...STATE.heat_source,
        mode: dry ? "observe" : "active",
        foreign: dry ? STATE.heat_source.foreign : null,
        recommendations: [],
        control,
      };
      if (fault) {
        STATE.heat_source.values = {
          ...STATE.heat_source.values,
          state_number: 54,
          pressure: 0.6,
          flame: false,
        };
        hass.states["sensor.therme_vorlauf_steuerung"].state = "unknown";
      }
      break;
    }
    case "days":
    case "days-observe":
    case "days-new":
    case "days-nogas":
    case "days-user":
    case "days-error": {
      // the current backend: statistics per day, `until` and the fault code
      const observe = s === "days-observe";
      scenario(observe ? "heat-source-dry" : "heat-source-active", hass, STATE);
      const source = STATE.heat_source;
      const nogas = s === "days-nogas";
      STATE.heat_source = {
        ...source,
        values: { ...source.values, error: s === "days-error" ? 28 : 0 },
        gas: gasFixture(
          nogas
            ? {
                meter: null,
                accuracy: null,
                today: null,
                yesterday: null,
                week: null,
                readings: [],
              }
            : {},
        ),
        boiler_params: boilerParamsFixture(),
        control: {
          ...source.control,
          ...(observe
            ? { status: "waiting", why: "run_pause", flow: null }
            : { status: "waiting", why: "run_pause", flow: null, blocked: true, adjusted: null }),
          until: "2026-12-10T13:20:00+00:00",
        },
        days:
          s === "days-new"
            ? { days: [], compare: { observe: null, active: null }, slope_advice: null }
            : daysFixture({ gas: !nogas }),
      };
      if (s === "days-user") hass.user = { is_admin: false };
      break;
    }
    case "heat-source-old": {
      // the files of 1.3.1 are installed, Home Assistant still runs 1.3.0
      heatSourceFixture(hass, STATE);
      delete hass.entities["sensor.therme_aussentemperatur"];
      const params = { ...STATE.heat_source.params };
      delete params.soft_start;
      delete params.run_pause;
      delete params.pause_below;
      delete params.curve_exponent;
      delete params.curve_reference;
      delete params.curve_room;
      const proposal = { ...STATE.heat_source.proposal };
      delete proposal.needs;
      STATE.heat_source = {
        ...STATE.heat_source,
        proposal,
        mode: "active",
        foreign: null,
        params,
        control: {
          status: "silent",
          why: "room_offline",
          flow: null,
          blocked: false,
          adjusted: null,
          basis: null,
        },
      };
      break;
    }
    case "heat-source-capped": {
      // a lot of demand, and the boiler's knob below „Vorlauf höchstens“
      heatSourceFixture(hass, STATE);
      const source = STATE.heat_source;
      STATE.heat_source = {
        ...source,
        device: { ...source.device, flowset_max: 50 },
        proposal: { ...source.proposal, kelvin: 4, flow: 50, needs: [[20, 4]] },
      };
      break;
    }
    case "heat-source-bare":
      // all sensors of the boiler disabled
      heatSourceFixture(hass, STATE);
      for (const id of Object.keys(hass.entities))
        if (/^(binary_)?sensor\.therme_/.test(id)) delete hass.entities[id];
      break;
    case "heat-source-idle":
    case "heat-source-idle-indoor":
      // no room asks for heat; "indoor": no outdoor sensor
      heatSourceFixture(hass, STATE);
      STATE.heat_source = {
        ...STATE.heat_source,
        outdoor: s === "heat-source-idle" ? 9 : null,
        proposal: {
          reason: "no_demand",
          request: false,
          flow: null,
          rooms: [],
          kelvin: 0,
          total: 0,
          parts: null,
          needs: [],
        },
      };
      break;
    case "heat-source":
      heatSourceFixture(hass, STATE);
      break;
    case "empty":
      for (const id of Object.keys(hass.states))
        if (id.startsWith("climate.")) delete hass.states[id];
      for (const id of Object.keys(hass.entities))
        if (id.startsWith("climate.")) delete hass.entities[id];
      STATE.rooms = {};
      STATE.decisions = {};
      STATE.heat = {};
      STATE.overrides = {};
      STATE.windows_open = {};
      STATE.doors_open = {};
      STATE.absences = [];
      break;
    case "loading":
      // a subscription that never delivers the state
      hass.connection.subscribeMessage = () => new Promise(() => undefined);
      break;
    case "offline":
      STATE.thermostats_offline = { "climate.bad": "2026-12-10T06:10:00+00:00" };
      STATE.decisions["climate.bad"] = {
        ...STATE.decisions["climate.bad"],
        status: "offline",
        until: null,
      };
      STATE.overrides = {};
      hass.states["climate.bad"].attributes.preset_mode = "none";
      break;
    case "deviation":
      STATE.deviations = {
        "climate.wohnzimmer": {
          entity_id: "climate.wohnzimmer",
          target: 16,
          preset_mode: "none",
          temperature: 17.5,
          since: "2026-12-10T06:10:00+00:00",
        },
      };
      break;
    case "window":
      hass.states["climate.wohnzimmer"].attributes.window_open = true;
      STATE.windows_open = { "climate.wohnzimmer": "2026-12-10T09:20:00+00:00" };
      break;
    case "door":
      hass.states["climate.wohnzimmer"].attributes.door_open = true;
      STATE.doors_open = { "climate.wohnzimmer": "2026-12-10T09:20:00+00:00" };
      break;
    case "notify-phone":
      // the notify entity of the phone behind notify.mobile_app_pixel is selected as well
      hass.states["notify.pixel"] = {
        entity_id: "notify.pixel",
        state: "unknown",
        attributes: { friendly_name: "Pixel" },
      };
      hass.entities["notify.pixel"] = {
        entity_id: "notify.pixel",
        platform: "mobile_app",
        device_id: "pixel-device",
      };
      hass.devices["pixel-device"] = { id: "pixel-device", name: "Pixel" };
      STATE.settings = {
        ...STATE.settings,
        notify_action: "notify.mobile_app_pixel",
        notify_entities: ["notify.pixel"],
      };
      break;
    case "stale":
      // the integration was updated, the browser still runs the old (older) card
      STATE.version = "99.0.0";
      break;
    case "summer":
      // Better Thermostat in summer mode: warm outside, no room heats
      for (const [id, heat] of Object.entries(STATE.heat)) {
        hass.states[id].attributes.call_for_heat = false;
        hass.states[id].attributes.hvac_action = "idle";
        STATE.heat[id] = { ...heat, demand: 0, heating: false, blocked_by: "no_call_for_heat" };
      }
      break;
    case "many": {
      const names = [
        "Kinderzimmer Emilia (Dachgeschoss)",
        "Gästezimmer Souterrain",
        "Schlafzimmer Eltern",
        "Hauswirtschaftsraum",
        "Esszimmer mit Wintergarten",
      ];
      names.forEach((n, i) =>
        addRoom(
          hass,
          STATE,
          `climate.r${i}`,
          n,
          { current_temperature: 19.3 + i * 0.4 },
          { demand: i * 0.6 },
        ),
      );
      // 3 + 5 = 8 rooms
      hass.areas.wohnzimmer.name = "Wohnzimmer und offene Küche";
      break;
    }
    case "away":
      STATE.away = true;
      STATE.away_source = "presence";
      hass.states["switch.heizplan_abwesend"].state = "on";
      STATE.overrides = {};
      for (const id of ["climate.wohnzimmer", "climate.bad"])
        STATE.decisions[id] = {
          ...STATE.decisions[id],
          status: "away",
          reason: "away",
          target: "away",
          until: null,
          next_at: null,
        };
      hass.states["climate.bad"].attributes.preset_mode = "away";
      hass.states["climate.wohnzimmer"].attributes.preset_mode = "away";
      break;
    case "absence":
      absenceFixture(hass, STATE);
      break;
    case "absence-boost":
      // a running absence, but Badezimmer is in a boost and Wohnzimmer set by hand without an end:
      // both rank above the absence, so the card must not draw it for them
      absenceFixture(hass, STATE);
      STATE.overrides = {
        "climate.bad": {
          since: "2026-12-10T09:00:00+00:00",
          until: "2026-12-10T10:00:00+00:00",
          kind: "boost",
          temperature: null,
        },
        "climate.wohnzimmer": {
          since: "2026-12-10T09:00:00+00:00",
          until: null,
          kind: "manual",
          temperature: 23,
        },
      };
      STATE.decisions["climate.bad"] = {
        ...STATE.decisions["climate.bad"],
        status: "boost",
        reason: "override",
        target: 24,
        until: "2026-12-10T10:00:00+00:00",
      };
      STATE.decisions["climate.wohnzimmer"] = {
        ...STATE.decisions["climate.wohnzimmer"],
        status: "manual",
        reason: "override",
        target: 23,
        until: null,
      };
      hass.states["climate.bad"].attributes.temperature = 24;
      hass.states["climate.bad"].attributes.preset_mode = "boost";
      hass.states["climate.wohnzimmer"].attributes.temperature = 23;
      STATE.heat["climate.bad"] = { ...STATE.heat["climate.bad"], target_temperature: 24 };
      STATE.heat["climate.wohnzimmer"] = {
        ...STATE.heat["climate.wohnzimmer"],
        target_temperature: 23,
      };
      break;
    case "holiday":
      STATE.absences = [];
      STATE.holidays = {
        "2026-12-11": "Testfeiertag",
        "2026-12-25": "1. Weihnachtstag",
        "2026-12-26": "2. Weihnachtstag",
      };
      STATE.rooms["climate.wohnzimmer"].exceptions = {
        "2026-12-15": [
          { t: "06:00", temp: 21 },
          { t: "09:00", temp: 18 },
          { t: "13:00", temp: 21 },
          { t: "22:00", preset: "sleep" },
        ],
      };
      break;
    case "holidaydefault":
      STATE.holidays = { "2026-12-11": "Testfeiertag" };
      STATE.rooms["climate.wohnzimmer"].exceptions = {
        "2026-12-15": [
          { t: "06:00", temp: 21 },
          { t: "13:00", temp: 21 },
        ],
      };
      break;
    case "incompatible":
      STATE.api_version = 99;
      break;
    case "old-integration":
      // HACS updated both, Home Assistant still runs the old integration with another interface
      STATE.api_version = 0;
      STATE.version = "0.1.0";
      break;
    case "noplan": {
      // a fourth thermostat without a stored plan: the card shows the default template
      const id = "climate.kueche";
      const st = clone(hass.states["climate.wohnzimmer"]);
      st.entity_id = id;
      st.attributes.current_temperature = 19.7;
      st.attributes.temperature = 20;
      st.attributes.hvac_action = "idle";
      hass.states[id] = st;
      hass.entities[id] = { entity_id: id, platform: "better_thermostat", area_id: "kueche" };
      hass.areas.kueche = { area_id: "kueche", name: "Küche" };
      STATE.decisions[id] = { ...clone(STATE.decisions["climate.wohnzimmer"]), status: "no_plan" };
      STATE.decisions[id].can_boost = false;
      break;
    }
    case "manual":
      STATE.overrides = {
        "climate.wohnzimmer": {
          since: "2026-12-10T09:00:00+00:00",
          until: null,
          kind: "manual",
          temperature: 23,
        },
      };
      STATE.decisions["climate.wohnzimmer"] = {
        ...STATE.decisions["climate.wohnzimmer"],
        status: "manual",
        until: null,
        target: 23,
      };
      break;
  }
}

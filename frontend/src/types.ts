/**
 * Types of the Heizplan websocket API and storage format.
 *
 * Mirrors `custom_components/heizplan/models.py`, `settings.py` and
 * `websocket.py`. The `*_KEYS` lists are checked against
 * `test/fixtures/contract.json` (written by `tests/integration/test_contract.py`);
 * the `Exact` checks below make the compiler fail if a list and its interface
 * drift apart.
 */

/** Major version of the websocket API this card understands. */
export const API_VERSION = 1;

/* ---------- storage format (models.py) ---------- */

export interface TemperatureSlot {
  t: string; // "HH:MM", local wall-clock time
  temp: number;
}

export interface PresetSlot {
  t: string;
  preset: string;
}

export type Slot = TemperatureSlot | PresetSlot;

export interface RoomPlan {
  enabled: boolean;
  /** 7 lists, 0 = Monday, sorted by time */
  days: Slot[][];
  /** ISO date -> slots (an empty list: no switching on that day) */
  exceptions: Record<string, Slot[]>;
}

export type OverrideKind = "manual" | "boost";

export interface Override {
  since: string; // aware ISO timestamp
  until: string | null; // null = until reset
  kind: OverrideKind;
  temperature: number | null;
}

export interface Absence {
  id: string;
  name: string;
  start: string; // "YYYY-MM-DDTHH:MM", local
  end: string;
  temp: number;
  temps: Record<string, number>;
}

/* ---------- settings.py ---------- */

export type AwayMode = "away" | "eco" | "temperature";
export type OverrideMode = "next_slot" | "duration" | "unlimited";

export interface Settings {
  presence_auto: boolean;
  persons: string[];
  away_delay_minutes: number;
  away_mode: AwayMode;
  away_temperature: number;
  absence_ends_on_return: boolean;
  override_mode: OverrideMode;
  override_hours: number;
  preheat: boolean;
  preheat_sensor: string;
  preheat_direction_sensor: string;
  preheat_km: number;
  notify_action: string;
  notify_entities: string[];
  window_notice: boolean;
  window_minutes: number;
  window_snooze_minutes: number;
  outdoor_sensor: string;
  window_outdoor_max: number;
  outage_notice: boolean;
  outage_minutes: number;
  holidays: boolean;
  holiday_calendar: string;
  holiday_weekday: number;
  boost_minutes: number;
  boost_temperature: number;
  backup: boolean;
  backup_target: string;
  /** warnings about the boiler; missing from an older backend */
  boiler_notice: boolean;
}

/* ---------- runtime.py / websocket.py ---------- */

export type AwaySource = "manual" | "presence" | "preheat";
export type Reason =
  "no_plan" | "disabled" | "override" | "absence" | "away" | "schedule" | "no_slot" | "unavailable";

/** What a room is doing; decided by the integration (`engine.RoomStatus`). */
export type RoomStatus =
  "plan" | "manual" | "boost" | "absence" | "away" | "offline" | "paused" | "no_plan";

export interface Decision {
  reason: Reason;
  target: number | string | null;
  actions: string[];
  timestamp: string;
  since: string;
  status: RoomStatus;
  /** end of a manual change (null: until reset), boost or planned absence */
  until: string | null;
  /** next slot change (status "plan" only) and what applies from then on */
  next_at: string | null;
  next_target: number | string | null;
  /** a boost can be started (plan running, no boost yet) */
  can_boost: boolean;
}

export interface NextChange {
  at: string;
  entity_id: string | null;
  target: number | string | null;
}

/** next planned rise of a target temperature (`engine.Rise`) */
export interface NextRise {
  at: string;
  entity_id: string;
  /** target in °C from `at` on */
  temperature: number;
  /** K above the target before `at` */
  delta: number;
}

export interface Deviation {
  entity_id: string;
  target: number | string | null;
  preset_mode: string | null;
  temperature: number | null;
  since: string;
}

/** heat demand of a room (`engine.HeatDemand`); K = target - current, 0 if it may not heat */
export interface RoomHeat {
  current_temperature: number | null;
  /** planned target in °C (null: unknown, e.g. a preset the thermostat does not tell) */
  target_temperature: number | null;
  demand: number;
  /** the thermostat heats now (`hvac_action` "heating"/"preheating"; never from `call_for_heat`) */
  heating: boolean;
  /** why it may not heat (`heating_blocked_by` of Better Thermostat, e.g. `door`,
   * `startup`; else derived: `hvac_off`, `window`, `no_call_for_heat` = summer mode);
   * null: nothing blocks (the room may simply be idle) */
  blocked_by: string | null;
  /** preset (lower case) -> °C, as far as the thermostat tells (resolved by the integration) */
  preset_temperatures: Record<string, number>;
}

/* ---------- heat_source (heat_source/control.py, logic.py) ---------- */

export type HeatSourceMode = "off" | "observe" | "active";
export type ProposalReason = "no_demand" | "demand" | "rise";
export type Recommendation = "short_cycling" | "low_spread" | "pump_postrun";
/** `command.Status` */
export type ControlStatus = "heating" | "blocked" | "waiting" | "silent" | "fault";
/** `command.Why`, or the reason why nothing is sent (hold) */
export type ControlWhy =
  | "demand"
  | "min_burn"
  | "ending"
  | "wait_rooms"
  | "run_pause"
  | "dwell"
  | "no_demand"
  | "collect"
  | "block_min"
  | "frost"
  | "starting"
  | "boiler_fault"
  | "disconnected"
  | "stale"
  | "no_rooms"
  | "room_offline";

/** `BoilerValues` (null: unknown or too old) */
export interface HeatSourceValues {
  flow: number | null;
  return: number | null;
  flame: boolean | null;
  state_number: number | null;
  /** the heating circuit pump runs */
  pump: boolean | null;
  modulation: number | null;
  pressure: number | null;
  flow_desired: number | null;
  external_min: number | null;
  /** fault code F.xx (0: none); missing from an older backend */
  error?: number | null;
}

/** device parameters and counters, read hourly; each may be missing */
export interface HeatSourceDevice {
  partload_kw?: number;
  block_time?: number;
  flowset_max?: number;
  pump_mode?: string;
  postrun?: number;
  burner_hours?: number;
  starts_total?: number;
}

export type BoilerParamKey = "postrun" | "block_time" | "partload_kw" | "pump_mode";

/** `BoilerParams.as_list`: a setting of the boiler an administrator can change */
export interface BoilerParamState {
  key: BoilerParamKey;
  value: number | string;
  /** what the boiler had before the first change */
  original: number | string | null;
  unit: string;
  minimum: number;
  maximum: number;
  /** empty: a whole number within `minimum`..`maximum` */
  options: string[];
}

/** `Proposal`; `flow` null: block heating (or no proposal) */
export interface HeatSourceProposal {
  reason: ProposalReason;
  request: boolean;
  flow: number | null;
  /** driving rooms (climate entity ids), the deciding one first */
  rooms: string[];
  /** demand of the deciding room in K */
  kelvin: number;
  /** summed demand of all heated rooms in K */
  total: number;
  /** null without demand */
  parts: HeatSourceFlowParts | null;
  /** [target, demand in K] of each of `rooms` */
  needs: [number | null, number][];
}

/** `logic.FlowParts`: how the flow comes about */
export interface HeatSourceFlowParts {
  /** heating curve with an outdoor temperature, else the base value */
  base: number;
  outdoor: number | null;
  /** gain x demand of the deciding room */
  bonus: number;
  low: number;
  high: number;
  flow: number;
  /** room temperature the heating curve starts from */
  room: number;
  /** target of the deciding room and mean of the rooms that need heat; null: unknown */
  highest: number | null;
  average: number | null;
}

/** `logic.Reference`: which room temperature the heating curve starts from */
export type CurveReference = "fixed" | "highest" | "average";

/** what changed the proposed flow (`command.Command.adjusted`) */
export type ControlAdjusted = "soft" | "hold" | "lockout" | "limit";

/** What the active control does now; `flow` null: nothing released */
export interface HeatSourceControl {
  status: ControlStatus;
  why: ControlWhy;
  flow: number | null;
  blocked: boolean;
  adjusted: ControlAdjusted | null;
  /** the flow held */
  basis: number | null;
  /** mode observe: only what it would send */
  dry_run: boolean;
  /** rooms (climate entity ids) whose thermostat is offline */
  offline: string[];
  /** ISO time at which a status that only lasts a while is over at the latest */
  until: string | null;
}

/** one local day of `DayStats.summary` */
export interface HeatSourceDay {
  day: string;
  /** hours the boiler was read; below 22.5 the day is incomplete */
  hours: number;
  /** who controlled; null: both */
  mode: "observe" | "active" | null;
  starts: number;
  /** mean length of the runs */
  minutes: number | null;
  /** % of the burner time with small power */
  low: number | null;
  outdoor: number | null;
  /** m³ */
  gas: number | null;
  /** m³ per degree day (complete days below 15 °C) */
  per_degree: number | null;
}

/** means of the complete days of one mode */
export interface HeatSourceCompared {
  days: number;
  starts: number;
  minutes: number | null;
  low: number | null;
  outdoor: number | null;
  per_degree: number | null;
}

export interface HeatSourceCompare {
  observe: HeatSourceCompared | null;
  active: HeatSourceCompared | null;
}

/** a better slope of the heating curve (`SlopeAdvice`) */
export interface HeatSourceSlopeAdvice {
  slope: number;
  /** K the rooms lacked on average */
  lack: number | null;
  /** share of the time with demand */
  duty: number;
  days: number;
}

export interface HeatSourceDays {
  days: HeatSourceDay[];
  compare: HeatSourceCompare;
  slope_advice: HeatSourceSlopeAdvice | null;
}

/** `SetMode` of another controller on the bus */
export interface HeatSourceForeign {
  at: string;
  flow: number | null;
  blocked: boolean;
}

export interface HeatSourceStats {
  starts: number;
  average_minutes: number | null;
  short: number;
  hours_observed: number;
  /** starts the boiler counted beyond the runs seen; null: unknown */
  missed: number | null;
}

export interface HeatSourceParams {
  flow_min: number;
  flow_max: number;
  flow_base: number;
  curve_room: number;
  curve_slope: number;
  /** radiator exponent */
  curve_exponent: number;
  gain: number;
  rise_lead: number;
  demand_min: number;
  collect_time: number;
  block_min: number;
  min_burn: number;
  soft_start: number;
  run_pause: number;
  pause_below: number;
  curve_reference: CurveReference;
}

/** the parameters that are numbers (all but the choice of the room temperature) */
export type NumberParam = Exclude<keyof HeatSourceParams, "curve_reference">;

export interface HeatSourceParamMeta {
  default: number;
  minimum: number;
  maximum: number;
  step: number;
  unit: "°C" | "K/K" | "K" | "min" | "";
}

/** `logic.PARAMS`: what the integration accepts per flow parameter */
export const HEAT_SOURCE_PARAMS_META = {
  flow_min: { default: 30, minimum: 20, maximum: 60, step: 0.5, unit: "°C" },
  flow_max: { default: 60, minimum: 30, maximum: 80, step: 0.5, unit: "°C" },
  flow_base: { default: 40, minimum: 20, maximum: 70, step: 0.5, unit: "°C" },
  curve_room: { default: 20, minimum: 15, maximum: 25, step: 0.5, unit: "°C" },
  curve_slope: { default: 1.2, minimum: 0.2, maximum: 3, step: 0.1, unit: "K/K" },
  curve_exponent: { default: 1.3, minimum: 1, maximum: 1.6, step: 0.05, unit: "" },
  gain: { default: 10, minimum: 0, maximum: 30, step: 0.5, unit: "K/K" },
  rise_lead: { default: 0, minimum: 0, maximum: 180, step: 5, unit: "min" },
  demand_min: { default: 0, minimum: 0, maximum: 3, step: 0.1, unit: "K" },
  collect_time: { default: 20, minimum: 0, maximum: 120, step: 5, unit: "min" },
  block_min: { default: 20, minimum: 0, maximum: 60, step: 5, unit: "min" },
  min_burn: { default: 10, minimum: 0, maximum: 30, step: 1, unit: "min" },
  soft_start: { default: 15, minimum: 0, maximum: 30, step: 1, unit: "K" },
  run_pause: { default: 0, minimum: 0, maximum: 120, step: 5, unit: "min" },
  pause_below: { default: 1, minimum: 0.1, maximum: 5, step: 0.1, unit: "K" },
} as const satisfies Record<NumberParam, HeatSourceParamMeta>;

/** a reading of the gas meter; `at` is an aware ISO timestamp */
export interface GasReading {
  at: string;
  /** m³ */
  value: number;
}

/** `GasMeter.as_dict`: the estimated gas consumption; volumes are null until calibrated */
export interface HeatSourceGas {
  /** the energy counters of the boiler were read lately */
  available: boolean;
  /** ± % */
  accuracy: number | null;
  today: number | null;
  yesterday: number | null;
  /** the 7 days before today, m³ */
  week: number | null;
  /** how many of those days have been recorded */
  week_days: number;
  /** what the gas meter should show now */
  meter: number | null;
  /** the same, before the calibration roughly from the power of the boiler */
  expected: number | null;
  /** kWh per m³ */
  energy: number;
  /** sorted by time */
  readings: GasReading[];
}

export interface HeatSource {
  mode: HeatSourceMode;
  connected: boolean;
  values: HeatSourceValues;
  device: HeatSourceDevice;
  /** knob setting of the boiler, when it shows */
  knob: number | null;
  proposal: HeatSourceProposal | null;
  foreign: HeatSourceForeign | null;
  stats: HeatSourceStats;
  recommendations: Recommendation[];
  spread: number | null;
  params: HeatSourceParams;
  /** outdoor temperature of the settings' sensor; null: none chosen or unknown */
  outdoor: number | null;
  gas: HeatSourceGas | null;
  boiler_params: BoilerParamState[];
  /** missing before 1.6 */
  days?: HeatSourceDays | null;
  /** null outside the mode active */
  control: HeatSourceControl | null;
}

export interface CardState {
  api_version: number;
  version: string;
  active: boolean;
  away: boolean;
  /** who set away last (null: never) */
  away_source: AwaySource | null;
  away_since: string | null;
  /** presence detection: away from then on unless someone returns */
  away_due: string | null;
  /** last successful write of the backup file (null: none since the start) */
  backup_last: string | null;
  /** switches of the service device ("active", "away") -> entity_id */
  entities: Record<string, string | null>;
  rooms: Record<string, RoomPlan>;
  overrides: Record<string, Override>;
  absences: Absence[];
  settings: Settings;
  order: string[];
  /** ISO date -> name of the holidays the decisions use */
  holidays: Record<string, string>;
  next_change: NextChange | null;
  decisions: Record<string, Decision>;
  deviations: Record<string, Deviation>;
  orphaned: string[];
  /** entity_id -> open since (ISO) */
  windows_open: Record<string, string>;
  /** open doors (Better Thermostat `door_open`): entity_id -> open since (ISO) */
  doors_open: Record<string, string>;
  /** thermostats with a plan that are unreachable: entity_id -> since (ISO) */
  thermostats_offline: Record<string, string>;
  /** entity_id -> heat demand of the rooms with a plan */
  heat: Record<string, RoomHeat>;
  next_rise: NextRise | null;
  /** null: no heat source set up */
  heat_source: HeatSource | null;
  /** effective direction sensor of the preheat sensor (configured, detected or fallback) */
  preheat_direction_sensor: string;
}

export type ChangeKindName = "rooms" | "settings" | "state" | "decisions" | "heat" | "heat_source";

/** keys of `CardState` a pure heat change can alter (`websocket.HEAT_PATCH_KEYS`) */
export type HeatPatchKey = "heat";

export interface CardStateUpdate {
  kinds: ChangeKindName[];
  entity_ids: string[] | null;
  state: CardState;
}

/** subscribed with `partial: true`, only heat and/or boiler changes: the keys replace those of the state */
export interface CardPatchUpdate {
  kinds: ChangeKindName[];
  entity_ids: string[] | null;
  patch: Partial<Pick<CardState, HeatPatchKey | "heat_source">>;
}

export type CardUpdate = CardStateUpdate | CardPatchUpdate;

/** last event of a subscription when Heizplan is unloaded */
export interface CardStopped {
  stopped: true;
}

/** states of an entity that is not reachable (`runtime.UNAVAILABLE_STATES`) */
export const UNAVAILABLE_STATES: readonly string[] = ["unavailable", "unknown"];

/** The number parameters in the order of the form. */
export const HEAT_SOURCE_NUMBER_KEYS = Object.keys(HEAT_SOURCE_PARAMS_META) as NumberParam[];
export const HEAT_SOURCE_MODES = ["off", "observe", "active"] as const satisfies HeatSourceMode[];

/* ---------- card configuration ---------- */

export interface CardConfig {
  type: string;
  title?: string;
  entities?: string[];
  exclude?: string[];
  all_climate?: boolean;
  min_temp?: number;
  max_temp?: number;
  step?: number;
  farbschema?: string;
  /** overview card: what a tap on a room opens */
  room_dialog?: "auto" | "more-info";
}

export interface ResolvedConfig extends CardConfig {
  title: string;
  min_temp: number;
  max_temp: number;
  step: number;
}

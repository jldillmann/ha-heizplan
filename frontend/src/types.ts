/**
 * Types of the Heizplan websocket API and storage format.
 *
 * Mirrors `custom_components/heizplan/models.py`, `settings.py` and
 * `websocket.py`. The `*_KEYS` lists are checked against
 * `test/fixtures/contract.json` (written by `tests/integration/test_contract.py`);
 * the `Exact` checks below make the compiler fail if a list and its interface
 * drift apart.
 */

/** Compile-time check: `K` lists exactly the keys of `T`. */
type Exact<T, K extends readonly (keyof T)[]> = [Exclude<keyof T, K[number]>] extends [never]
  ? true
  : false;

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
  /** [target, demand in K] of each of `rooms`; missing before 1.3.3 */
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
  /** room temperature the heating curve starts from; missing before 1.3.1 (20 °C) */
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
  /** mode observe: only what it would send; missing from a 1.3.0 backend */
  dry_run?: boolean;
  /** rooms (climate entity ids) whose thermostat is offline; missing from a 1.3.0 backend */
  offline?: string[];
  /** ISO time at which a status that only lasts a while is over at the latest */
  until?: string | null;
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
  /** missing in a backend before 1.3.1, like `curve_reference` */
  curve_room: number;
  curve_slope: number;
  /** radiator exponent; missing in a backend before 1.3.1 (straight line) */
  curve_exponent: number;
  gain: number;
  rise_lead: number;
  demand_min: number;
  collect_time: number;
  block_min: number;
  min_burn: number;
  /** these three are missing in a backend before 1.4 */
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
  /** missing with an older backend */
  gas?: HeatSourceGas | null;
  /** missing with an older integration */
  boiler_params?: BoilerParamState[];
  /** missing with an older integration */
  days?: HeatSourceDays | null;
  /** null outside the mode active */
  control: HeatSourceControl | null;
  /** @deprecated always empty, sent for cached 1.2.x cards until 1.4; unused */
  history: never[];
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

/* ---------- key lists checked against the Python side ---------- */

export const CARD_STATE_KEYS = [
  "api_version",
  "version",
  "active",
  "away",
  "away_source",
  "away_since",
  "away_due",
  "backup_last",
  "entities",
  "rooms",
  "overrides",
  "absences",
  "settings",
  "order",
  "holidays",
  "next_change",
  "decisions",
  "deviations",
  "orphaned",
  "windows_open",
  "doors_open",
  "thermostats_offline",
  "heat",
  "next_rise",
  "heat_source",
  "preheat_direction_sensor",
] as const satisfies readonly (keyof CardState)[];

export const CARD_UPDATE_KEYS = [
  "kinds",
  "entity_ids",
  "state",
] as const satisfies readonly (keyof CardStateUpdate)[];

export const CARD_PATCH_KEYS = [
  "kinds",
  "entity_ids",
  "patch",
] as const satisfies readonly (keyof CardPatchUpdate)[];

export const HEAT_PATCH_KEYS = ["heat"] as const satisfies readonly HeatPatchKey[];

export const SETTINGS_KEYS = [
  "presence_auto",
  "persons",
  "away_delay_minutes",
  "away_mode",
  "away_temperature",
  "absence_ends_on_return",
  "override_mode",
  "override_hours",
  "preheat",
  "preheat_sensor",
  "preheat_direction_sensor",
  "preheat_km",
  "notify_action",
  "notify_entities",
  "window_notice",
  "window_minutes",
  "window_snooze_minutes",
  "outdoor_sensor",
  "window_outdoor_max",
  "outage_notice",
  "outage_minutes",
  "holidays",
  "holiday_calendar",
  "holiday_weekday",
  "boost_minutes",
  "boost_temperature",
  "backup",
  "backup_target",
  "boiler_notice",
] as const satisfies readonly (keyof Settings)[];

export const ROOM_PLAN_KEYS = [
  "enabled",
  "days",
  "exceptions",
] as const satisfies readonly (keyof RoomPlan)[];
export const SLOT_TEMPERATURE_KEYS = [
  "t",
  "temp",
] as const satisfies readonly (keyof TemperatureSlot)[];
export const SLOT_PRESET_KEYS = ["t", "preset"] as const satisfies readonly (keyof PresetSlot)[];
export const OVERRIDE_KEYS = [
  "since",
  "until",
  "kind",
  "temperature",
] as const satisfies readonly (keyof Override)[];
export const ABSENCE_KEYS = [
  "id",
  "name",
  "start",
  "end",
  "temp",
  "temps",
] as const satisfies readonly (keyof Absence)[];
export const DECISION_KEYS = [
  "reason",
  "target",
  "actions",
  "timestamp",
  "since",
  "status",
  "until",
  "next_at",
  "next_target",
  "can_boost",
] as const satisfies readonly (keyof Decision)[];
export const DEVIATION_KEYS = [
  "entity_id",
  "target",
  "preset_mode",
  "temperature",
  "since",
] as const satisfies readonly (keyof Deviation)[];
export const HEAT_KEYS = [
  "current_temperature",
  "target_temperature",
  "demand",
  "heating",
  "blocked_by",
  "preset_temperatures",
] as const satisfies readonly (keyof RoomHeat)[];
export const CARD_STOPPED_KEYS = ["stopped"] as const satisfies readonly (keyof CardStopped)[];
/** switches of the service device the card toggles (`entities` of the state) */
export const ENTITY_KEYS = ["active", "away"] as const;
export const NEXT_CHANGE_KEYS = [
  "at",
  "entity_id",
  "target",
] as const satisfies readonly (keyof NextChange)[];
export const NEXT_RISE_KEYS = [
  "at",
  "entity_id",
  "temperature",
  "delta",
] as const satisfies readonly (keyof NextRise)[];

export const HEAT_SOURCE_KEYS = [
  "mode",
  "connected",
  "values",
  "device",
  "knob",
  "proposal",
  "foreign",
  "stats",
  "recommendations",
  "spread",
  "params",
  "outdoor",
  "gas",
  "boiler_params",
  "days",
  "control",
  "history",
] as const satisfies readonly (keyof HeatSource)[];
export const HEAT_SOURCE_VALUES_KEYS = [
  "flow",
  "return",
  "flame",
  "state_number",
  "pump",
  "modulation",
  "pressure",
  "flow_desired",
  "external_min",
  "error",
] as const satisfies readonly (keyof HeatSourceValues)[];
export const HEAT_SOURCE_PROPOSAL_KEYS = [
  "reason",
  "request",
  "flow",
  "rooms",
  "kelvin",
  "total",
  "parts",
  "needs",
] as const satisfies readonly (keyof HeatSourceProposal)[];
export const HEAT_SOURCE_PARTS_KEYS = [
  "base",
  "outdoor",
  "bonus",
  "low",
  "high",
  "flow",
  "room",
  "highest",
  "average",
] as const satisfies readonly (keyof HeatSourceFlowParts)[];
export const HEAT_SOURCE_CONTROL_KEYS = [
  "status",
  "why",
  "flow",
  "blocked",
  "adjusted",
  "basis",
  "dry_run",
  "offline",
  "until",
] as const satisfies readonly (keyof HeatSourceControl)[];
export const HEAT_SOURCE_DAYS_KEYS = [
  "days",
  "compare",
  "slope_advice",
] as const satisfies readonly (keyof HeatSourceDays)[];
export const HEAT_SOURCE_DAY_KEYS = [
  "day",
  "hours",
  "mode",
  "starts",
  "minutes",
  "low",
  "outdoor",
  "gas",
  "per_degree",
] as const satisfies readonly (keyof HeatSourceDay)[];
export const HEAT_SOURCE_COMPARE_KEYS = [
  "observe",
  "active",
] as const satisfies readonly (keyof HeatSourceCompare)[];
export const HEAT_SOURCE_COMPARED_KEYS = [
  "days",
  "starts",
  "minutes",
  "low",
  "outdoor",
  "per_degree",
] as const satisfies readonly (keyof HeatSourceCompared)[];
export const HEAT_SOURCE_SLOPE_ADVICE_KEYS = [
  "slope",
  "lack",
  "duty",
  "days",
] as const satisfies readonly (keyof HeatSourceSlopeAdvice)[];
export const HEAT_SOURCE_FOREIGN_KEYS = [
  "at",
  "flow",
  "blocked",
] as const satisfies readonly (keyof HeatSourceForeign)[];
export const HEAT_SOURCE_BOILER_PARAM_KEYS = [
  "key",
  "value",
  "original",
  "unit",
  "minimum",
  "maximum",
  "options",
] as const satisfies readonly (keyof BoilerParamState)[];
export const HEAT_SOURCE_GAS_KEYS = [
  "available",
  "accuracy",
  "today",
  "yesterday",
  "week",
  "week_days",
  "meter",
  "expected",
  "energy",
  "readings",
] as const satisfies readonly (keyof HeatSourceGas)[];
export const HEAT_SOURCE_GAS_READING_KEYS = [
  "at",
  "value",
] as const satisfies readonly (keyof GasReading)[];
export const HEAT_SOURCE_STATS_KEYS = [
  "starts",
  "average_minutes",
  "short",
  "hours_observed",
  "missed",
] as const satisfies readonly (keyof HeatSourceStats)[];
export const HEAT_SOURCE_NUMBER_KEYS = [
  "flow_min",
  "flow_max",
  "flow_base",
  "curve_room",
  "curve_slope",
  "curve_exponent",
  "gain",
  "rise_lead",
  "demand_min",
  "collect_time",
  "block_min",
  "min_burn",
  "soft_start",
  "run_pause",
  "pause_below",
] as const satisfies readonly NumberParam[];
export const HEAT_SOURCE_PARAMS_KEYS = [
  ...HEAT_SOURCE_NUMBER_KEYS,
  "curve_reference",
] as const satisfies readonly (keyof HeatSourceParams)[];
export const HEAT_SOURCE_ENUMS = {
  mode: ["off", "observe", "active"],
  curve_reference: ["fixed", "highest", "average"],
  reason: ["no_demand", "demand", "rise"],
  recommendation: ["short_cycling", "low_spread", "pump_postrun"],
} as const satisfies {
  mode: readonly HeatSourceMode[];
  curve_reference: readonly CurveReference[];
  reason: readonly ProposalReason[];
  recommendation: readonly Recommendation[];
};

export const ENUMS = {
  away_source: ["manual", "presence", "preheat"],
  away_mode: ["away", "eco", "temperature"],
  override_mode: ["next_slot", "duration", "unlimited"],
  override_kind: ["manual", "boost"],
  reason: [
    "no_plan",
    "disabled",
    "override",
    "absence",
    "away",
    "schedule",
    "no_slot",
    "unavailable",
  ],
  room_status: ["plan", "manual", "boost", "absence", "away", "offline", "paused", "no_plan"],
  change_kind: ["rooms", "settings", "state", "decisions", "heat"],
} as const satisfies {
  away_source: readonly AwaySource[];
  away_mode: readonly AwayMode[];
  override_mode: readonly OverrideMode[];
  override_kind: readonly OverrideKind[];
  reason: readonly Reason[];
  room_status: readonly RoomStatus[];
  change_kind: readonly ChangeKindName[];
};

// Each list names every key of its interface (fails to compile otherwise).
export const KEY_CHECKS: Record<string, true> = {
  card_state: true satisfies Exact<CardState, typeof CARD_STATE_KEYS>,
  card_update: true satisfies Exact<CardStateUpdate, typeof CARD_UPDATE_KEYS>,
  card_patch: true satisfies Exact<CardPatchUpdate, typeof CARD_PATCH_KEYS>,
  settings: true satisfies Exact<Settings, typeof SETTINGS_KEYS>,
  room_plan: true satisfies Exact<RoomPlan, typeof ROOM_PLAN_KEYS>,
  slot_temperature: true satisfies Exact<TemperatureSlot, typeof SLOT_TEMPERATURE_KEYS>,
  slot_preset: true satisfies Exact<PresetSlot, typeof SLOT_PRESET_KEYS>,
  override: true satisfies Exact<Override, typeof OVERRIDE_KEYS>,
  absence: true satisfies Exact<Absence, typeof ABSENCE_KEYS>,
  decision: true satisfies Exact<Decision, typeof DECISION_KEYS>,
  deviation: true satisfies Exact<Deviation, typeof DEVIATION_KEYS>,
  heat: true satisfies Exact<RoomHeat, typeof HEAT_KEYS>,
  card_stopped: true satisfies Exact<CardStopped, typeof CARD_STOPPED_KEYS>,
  next_change: true satisfies Exact<NextChange, typeof NEXT_CHANGE_KEYS>,
  next_rise: true satisfies Exact<NextRise, typeof NEXT_RISE_KEYS>,
  heat_source: true satisfies Exact<HeatSource, typeof HEAT_SOURCE_KEYS>,
  heat_source_values: true satisfies Exact<HeatSourceValues, typeof HEAT_SOURCE_VALUES_KEYS>,
  heat_source_proposal: true satisfies Exact<HeatSourceProposal, typeof HEAT_SOURCE_PROPOSAL_KEYS>,
  heat_source_parts: true satisfies Exact<HeatSourceFlowParts, typeof HEAT_SOURCE_PARTS_KEYS>,
  heat_source_control: true satisfies Exact<HeatSourceControl, typeof HEAT_SOURCE_CONTROL_KEYS>,
  heat_source_days: true satisfies Exact<HeatSourceDays, typeof HEAT_SOURCE_DAYS_KEYS>,
  heat_source_day: true satisfies Exact<HeatSourceDay, typeof HEAT_SOURCE_DAY_KEYS>,
  heat_source_compare: true satisfies Exact<HeatSourceCompare, typeof HEAT_SOURCE_COMPARE_KEYS>,
  heat_source_compared: true satisfies Exact<HeatSourceCompared, typeof HEAT_SOURCE_COMPARED_KEYS>,
  heat_source_slope_advice: true satisfies Exact<
    HeatSourceSlopeAdvice,
    typeof HEAT_SOURCE_SLOPE_ADVICE_KEYS
  >,
  heat_source_foreign: true satisfies Exact<HeatSourceForeign, typeof HEAT_SOURCE_FOREIGN_KEYS>,
  heat_source_boiler_param: true satisfies Exact<
    BoilerParamState,
    typeof HEAT_SOURCE_BOILER_PARAM_KEYS
  >,
  heat_source_gas: true satisfies Exact<HeatSourceGas, typeof HEAT_SOURCE_GAS_KEYS>,
  heat_source_gas_reading: true satisfies Exact<GasReading, typeof HEAT_SOURCE_GAS_READING_KEYS>,
  heat_source_stats: true satisfies Exact<HeatSourceStats, typeof HEAT_SOURCE_STATS_KEYS>,
  heat_source_params: true satisfies Exact<HeatSourceParams, typeof HEAT_SOURCE_PARAMS_KEYS>,
};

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

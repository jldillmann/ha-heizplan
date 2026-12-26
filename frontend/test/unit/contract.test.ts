/**
 * The card's types mirror the integration: compares the keys of the interfaces of
 * types.ts with test/fixtures/contract.json, which
 * tests/integration/test_contract.py writes from the Python dataclasses.
 */
import { describe, expect, it } from "vitest";
import contract from "../fixtures/contract.json";
import { LOW_PRESSURE } from "../../src/heat-source-data";
import { COMPLETE_HOURS } from "../../src/heat-source-days";
import { DAYS_BACK, ENERGY } from "../../src/heat-source-gas";
import * as T from "../../src/types";

type Words<S extends string> = S extends `${infer A} ${infer B}` ? A | Words<B> : S;
/** Compiles only if `list` names exactly the keys of `I`. */
const keys =
  <I>() =>
  <const S extends string>(
    list: [Exclude<keyof I, Words<S>>, Exclude<Words<S>, keyof I>] extends [never, never]
      ? S
      : never,
  ): string[] =>
    list.split(" ");

const KEYS = {
  card_state: keys<T.CardState>()(
    "api_version version active away away_source away_since away_due backup_last entities rooms overrides absences settings order holidays next_change decisions deviations orphaned windows_open doors_open thermostats_offline heat next_rise heat_source preheat_direction_sensor",
  ),
  card_update: keys<T.CardStateUpdate>()("kinds entity_ids state"),
  card_patch: keys<T.CardPatchUpdate>()("kinds entity_ids patch"),
  settings: keys<T.Settings>()(
    "presence_auto persons away_delay_minutes away_mode away_temperature absence_ends_on_return override_mode override_hours preheat preheat_sensor preheat_direction_sensor preheat_km notify_action notify_entities window_notice window_minutes window_snooze_minutes outdoor_sensor window_outdoor_max outage_notice outage_minutes holidays holiday_calendar holiday_weekday boost_minutes boost_temperature backup backup_target boiler_notice",
  ),
  room_plan: keys<T.RoomPlan>()("enabled days exceptions"),
  slot_temperature: keys<T.TemperatureSlot>()("t temp"),
  slot_preset: keys<T.PresetSlot>()("t preset"),
  override: keys<T.Override>()("since until kind temperature"),
  absence: keys<T.Absence>()("id name start end temp temps"),
  decision: keys<T.Decision>()(
    "reason target actions timestamp since status until next_at next_target can_boost",
  ),
  deviation: keys<T.Deviation>()("entity_id target preset_mode temperature since"),
  heat: keys<T.RoomHeat>()(
    "current_temperature target_temperature demand heating blocked_by preset_temperatures",
  ),
  card_stopped: keys<T.CardStopped>()("stopped"),
  next_change: keys<T.NextChange>()("at entity_id target"),
  next_rise: keys<T.NextRise>()("at entity_id temperature delta"),
  heat_source: keys<T.HeatSource>()(
    "mode connected values device knob proposal foreign stats recommendations spread params outdoor gas boiler_params days control",
  ),
  heat_source_values: keys<T.HeatSourceValues>()(
    "flow return flame state_number pump modulation pressure flow_desired external_min error",
  ),
  heat_source_proposal: keys<T.HeatSourceProposal>()(
    "reason request flow rooms kelvin total parts needs",
  ),
  heat_source_parts: keys<T.HeatSourceFlowParts>()(
    "base outdoor bonus low high flow room highest average",
  ),
  heat_source_control: keys<T.HeatSourceControl>()(
    "status why flow blocked adjusted basis dry_run offline until",
  ),
  heat_source_days: keys<T.HeatSourceDays>()("days compare slope_advice"),
  heat_source_day: keys<T.HeatSourceDay>()(
    "day hours mode starts minutes low outdoor gas per_degree",
  ),
  heat_source_compare: keys<T.HeatSourceCompare>()("observe active"),
  heat_source_compared: keys<T.HeatSourceCompared>()("days starts minutes low outdoor per_degree"),
  heat_source_slope_advice: keys<T.HeatSourceSlopeAdvice>()("slope lack duty days"),
  heat_source_foreign: keys<T.HeatSourceForeign>()("at flow blocked"),
  heat_source_boiler_param: keys<T.BoilerParamState>()(
    "key value original unit minimum maximum options",
  ),
  heat_source_gas: keys<T.HeatSourceGas>()(
    "available accuracy today yesterday week week_days meter expected energy readings",
  ),
  heat_source_gas_reading: keys<T.GasReading>()("at value"),
  heat_source_stats: keys<T.HeatSourceStats>()(
    "starts average_minutes short hours_observed missed",
  ),
  heat_source_params: keys<T.HeatSourceParams>()(
    "flow_min flow_max flow_base curve_room curve_slope curve_exponent gain rise_lead demand_min collect_time block_min min_burn soft_start run_pause pause_below curve_reference",
  ),
};

const ENUMS = {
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
  change_kind: ["rooms", "settings", "state", "decisions", "heat", "heat_source"],
} as const satisfies {
  away_source: readonly T.AwaySource[];
  away_mode: readonly T.AwayMode[];
  override_mode: readonly T.OverrideMode[];
  override_kind: readonly T.OverrideKind[];
  reason: readonly T.Reason[];
  room_status: readonly T.RoomStatus[];
  change_kind: readonly T.ChangeKindName[];
};

const HEAT_SOURCE_ENUMS = {
  mode: T.HEAT_SOURCE_MODES,
  curve_reference: ["fixed", "highest", "average"],
  reason: ["no_demand", "demand", "rise"],
  recommendation: ["short_cycling", "low_spread", "pump_postrun"],
} as const satisfies {
  mode: readonly T.HeatSourceMode[];
  curve_reference: readonly T.CurveReference[];
  reason: readonly T.ProposalReason[];
  recommendation: readonly T.Recommendation[];
};

describe("types.ts mirrors models.py, settings.py and websocket.py", () => {
  it.each(Object.entries(KEYS))("%s", (name, list) => {
    expect(list.sort()).toEqual([...contract[name as keyof typeof KEYS]].sort());
  });

  it("knows the patched keys, the switches and the states of an unreachable thermostat", () => {
    expect(contract.heat_patch_keys).toEqual(["heat"]);
    expect(contract.entities).toEqual(["active", "away"]);
    expect([...T.UNAVAILABLE_STATES].sort()).toEqual([...contract.unavailable_states].sort());
  });

  it("has the same limits of the boiler", () => {
    expect({
      pressure_low: LOW_PRESSURE,
      complete_hours: COMPLETE_HOURS,
      gas_days_back: DAYS_BACK,
      gas_energy: ENERGY,
    }).toEqual(contract.heat_source_limits);
  });

  it("has the same enums, bounds of the flow parameters and API version", () => {
    expect(HEAT_SOURCE_ENUMS).toEqual(contract.heat_source_enums);
    expect(T.HEAT_SOURCE_PARAMS_META).toEqual(contract.heat_source_params_meta);
    expect(ENUMS).toEqual(contract.enums);
    expect(T.API_VERSION).toBe(contract.api_version);
  });
});

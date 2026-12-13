import { afterEach, beforeEach } from "vitest";
import { setTimeZone } from "../../src/time";

/** The Home Assistant time zone of the test data. */
export const HA_ZONE = "Europe/Berlin";

/** Set the Home Assistant zone for the tests of the enclosing describe/file (reset by setup.ts). */
export function useHaZone(zone: string = HA_ZONE): void {
  beforeEach(() => {
    setTimeZone(zone);
  });
  afterEach(() => {
    setTimeZone(null);
  });
}

// Runs before every test file: the Home Assistant zone is never left set by another test.
import { afterEach, beforeEach } from "vitest";
import { setTimeZone } from "../../src/time";

beforeEach(() => {
  setTimeZone(null);
});
afterEach(() => {
  setTimeZone(null);
});

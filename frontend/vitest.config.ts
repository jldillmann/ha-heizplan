import { defineConfig } from "vitest/config";

// The unit tests must not depend on the machine's time zone (CI runs in UTC, a developer's
// machine is usually Europe/Berlin, the zone of Home Assistant in the test data). Run them in a
// zone that is not Berlin: UTC by default, or the zone given in TZ, e.g. TZ=Pacific/Auckland.
// A test that needs the Home Assistant zone calls setTimeZone() (see test/unit/zone.ts).
if (!process.env.TZ || process.env.TZ === "Europe/Berlin") process.env.TZ = "UTC";

export default defineConfig({
  test: {
    include: ["test/unit/**/*.test.ts"],
    environment: "node",
    setupFiles: ["test/unit/setup.ts"],
  },
});

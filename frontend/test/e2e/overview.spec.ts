// The overview card (desktop and mobile, light and dark).
import { expect, test, type Page } from "@playwright/test";

const NOW = new Date("2026-12-10T10:30:00+01:00");
const OUT = "../docs/screenshots";

async function open(page: Page, scenario: string, dark = false): Promise<void> {
  await page.clock.setFixedTime(NOW);
  await page.goto(
    `/frontend/test/e2e/index.html?s=${scenario}&card=overview-card${dark ? "&dark" : ""}`,
  );
}

const noHorizontalScroll = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

/** The end point of every supply branch next to the left middle of its tile. */
const branchesMeetTiles = (page: Page): Promise<boolean> =>
  page.locator("heizplan-overview-card").evaluate((card) => {
    const root = card.shadowRoot as ShadowRoot;
    const tiles = [...root.querySelectorAll(".tile")].map((t) => t.getBoundingClientRect());
    const paths = [...root.querySelectorAll<SVGPathElement>("path.branch")];
    return tiles.every((tile) =>
      paths.some((path) => {
        const end = path.getPointAtLength(path.getTotalLength());
        const matrix = path.getScreenCTM() as DOMMatrix;
        const x = end.x + matrix.e;
        const y = end.y + matrix.f;
        return Math.abs(x - tile.left) < 2 && y > tile.top && y < tile.bottom;
      }),
    );
  });

for (const theme of ["light", "dark"] as const) {
  test(`boiler, burner and rooms while heating (${theme})`, async ({ page }, info) => {
    await open(page, "overview", theme === "dark");
    const card = page.locator("heizplan-overview-card");
    await expect(card.locator(".ovchip")).toHaveText([
      "Außen 3,0 °C",
      "Heizplan aktiv",
      "Therme · Beobachten",
      /^Nächster Wechsel 16:30 · Wohnzimmer/,
    ]);
    await expect(card.locator(".bhead")).toContainText("14 Starts · Ø 9 min");
    await expect(card.locator(".timeline i.on")).toHaveCount(14);
    await expect(card.locator(".timeline i.gap")).toHaveCount(1);
    await expect(card.locator(".boiler")).toContainText("Brenner an");
    await expect(card.locator(".boiler")).toContainText("Modulation 38 % · Spreizung 6,5 K");
    await expect(card.locator(".tile .tline")).toHaveText([
      "heizt · 1,8 K",
      "heizt · 1,4 K",
      "heizt · 0,4 K",
      "Soll erreicht",
      "Fenster offen · seit 6 min",
    ]);
    // the pump runs: water moves in the bus and the main pipes, supply and return each,
    // but only in the branches of the three heating rooms
    await expect(card.locator("path.bus.flows")).toHaveCount(10);
    await expect(card.locator("path.branch")).toHaveCount(10);
    await expect(card.locator("path.branch.flows")).toHaveCount(6);
    await expect(card.locator("path.branch.flows:not(.supply, .return)")).toHaveCount(0);
    await expect(card.locator("path.branch.supply")).toHaveCount(3);
    await expect(card.locator("path.main.flows")).toHaveCount(2);
    await expect(card.locator(".rotor.spin")).toHaveCount(1);
    await expect.poll(() => branchesMeetTiles(page)).toBe(true);
    expect(await noHorizontalScroll(page)).toBe(true);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: page.viewportSize()?.width ?? 1280, height });
    await page.screenshot({
      path: `${OUT}/haus-${info.project.name}-${theme}.png`,
      fullPage: true,
    });
  });
}

test("a burner change shows at once, before the recorder has it", async ({ page }) => {
  await open(page, "overview");
  const card = page.locator("heizplan-overview-card");
  await expect(card.locator(".timeline i.on")).toHaveCount(14);
  await page.evaluate(() => {
    const w = window as unknown as {
      hass: { states: Record<string, object> };
      card: { hass: object };
    };
    const id = "binary_sensor.therme_brenner";
    w.hass.states[id] = {
      ...w.hass.states[id],
      state: "off",
      last_changed: "2026-12-10T10:25:00+01:00",
    };
    w.card.hass = { ...w.hass };
  });
  // the run that was still going on ends five minutes before now
  await expect
    .poll(() =>
      card
        .locator(".timeline i.on")
        .last()
        .evaluate(
          (i) =>
            parseFloat((i as HTMLElement).style.left) + parseFloat((i as HTMLElement).style.width),
        ),
    )
    .toBeCloseTo(((12 * 60 - 5) / (12 * 60)) * 100, 1);
});

test("a tap on a room opens the dialog of its thermostat", async ({ page }) => {
  await open(page, "overview");
  const card = page.locator("heizplan-overview-card");
  await card.getByRole("button", { name: /Badezimmer/ }).press("Enter");
  const calls = await page.evaluate(() =>
    (window as unknown as { hass: { calls: { type?: string }[] } }).hass.calls.filter(
      (c) => c.type === "more-info",
    ),
  );
  expect(calls).toEqual([{ type: "more-info", entityId: "climate.bad" }]);
});

test("pipes stay attached with ten rooms and stand still with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "overview-many");
  const card = page.locator("heizplan-overview-card");
  await expect(card.locator(".tile")).toHaveCount(10);
  await expect.poll(() => branchesMeetTiles(page)).toBe(true);
  expect(
    await card
      .locator("path.branch.flows")
      .first()
      .evaluate((path) => getComputedStyle(path).animationName),
  ).toBe("none");
  expect(await noHorizontalScroll(page)).toBe(true);
});

test("side by side still fits a card just above the narrow layout", async ({ page }) => {
  await page.setViewportSize({ width: 650, height: 900 });
  await open(page, "overview");
  await expect.poll(() => branchesMeetTiles(page)).toBe(true);
  await expect(page.locator("heizplan-overview-card .ptemp")).toHaveCount(2);
  expect(await noHorizontalScroll(page)).toBe(true);
});

test("without a heat source there are only the rooms", async ({ page }) => {
  await open(page, "base");
  const card = page.locator("heizplan-overview-card");
  await expect(card.locator(".tile")).toHaveCount(3);
  await expect(card.locator(".boiler, .burner, svg.pipes, .key")).toHaveCount(0);
  await expect(card.getByText("Therme ·")).toHaveCount(0);
  expect(await noHorizontalScroll(page)).toBe(true);
});

test("tapping the boiler opens the flow temperature", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-10T10:30:00+01:00"));
  await page.goto("/frontend/test/e2e/index.html?s=overview&card=overview-card");
  await page.locator("heizplan-overview-card button.boiler").click();
  const opened = await page.evaluate(() =>
    (window as unknown as { hass: { calls: { type?: string; entityId?: string }[] } }).hass.calls
      .filter((c) => c.type === "more-info")
      .map((c) => c.entityId),
  );
  expect(opened).toEqual(["sensor.therme_vorlauf"]);
});

test("a fault at the boiler is one short line, a dry run is not shown", async ({ page }) => {
  await open(page, "overview-fault");
  const card = page.locator("heizplan-overview-card");
  await expect(card.getByRole("alert")).toHaveText(
    "Therme: Wassermangel (S.54) · Wasserdruck niedrig (0,6 bar)",
  );
  await expect(card.getByText("Probelauf")).toHaveCount(0);
  expect(await noHorizontalScroll(page)).toBe(true);
});

test("the dashes of the pipes move by whole periods", async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, "overview");
    const path = page.locator("heizplan-overview-card path.main").first();
    const period = await path.evaluate((p) =>
      getComputedStyle(p)
        .strokeDasharray.split(/[ ,]+/)
        .reduce((sum, v) => sum + parseFloat(v), 0),
    );
    expect(28 % period).toBe(0);
  }
});

test("the dashes of the short pipes go on from the long one", async ({ page }) => {
  await open(page, "overview");
  const offsets = (kind: string): Promise<number[]> =>
    page
      .locator(`heizplan-overview-card path.${kind}:not(.ret)`)
      .evaluateAll((paths) =>
        paths.map((p) => Number.parseFloat((p as SVGElement).style.getPropertyValue("--o"))),
      );
  await expect(page.locator("heizplan-overview-card path.branch").first()).toBeAttached();
  const lengths = await page
    .locator("heizplan-overview-card path.bus:not(.ret)")
    .evaluateAll((paths) => paths.map((p) => (p as SVGPathElement).getTotalLength()));
  const [bus, branch] = [await offsets("bus"), await offsets("branch")];
  branch.forEach((o, i) => {
    expect(o).toBeCloseTo((bus[i] ?? 0) + (lengths[i] ?? 0), 0);
  });
});

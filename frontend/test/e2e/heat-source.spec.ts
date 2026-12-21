// The card of the boiler and the dashboard view "Therme" (desktop and mobile).
import { expect, test, type Page } from "@playwright/test";

const NOW = new Date("2026-12-10T10:30:00+01:00");

async function open(page: Page, scenario: string): Promise<void> {
  await page.clock.setFixedTime(NOW);
  await page.goto(`/frontend/test/e2e/index.html?s=${scenario}&card=heat-source-card`);
}

/** Paths of the views the dashboard strategy of the bundle generates. */
const views = (page: Page): Promise<string[]> =>
  page.evaluate(async () => {
    const strategy = customElements.get("ll-strategy-dashboard-heizplan") as unknown as {
      generate(config: object, hass: unknown): Promise<{ views: { path: string }[] }>;
    };
    const hass = (window as unknown as { hass: unknown }).hass;
    return (await strategy.generate({}, hass)).views.map((v) => v.path);
  });

test("observe mode shows proposal, values, chart and recommendations", async ({ page }) => {
  await open(page, "heat-source");
  const card = page.locator("heizplan-heat-source-card");
  await expect(card.getByText("Vorschlag: Vorlauf 50,0 °C")).toBeVisible();
  await expect(card.getByText("Bedarf: Badezimmer, Wohnzimmer")).toBeVisible();
  await expect(card.getByText("Raumregler: 55,0 °C")).toBeVisible();
  await expect(card.getByText("Verbunden")).toBeVisible();
  await expect(card.getByText("6,5 K")).toBeVisible();
  await expect(card.getByText("S.4")).toBeVisible();
  await expect(card.getByText("10,5 kW", { exact: true })).toBeVisible();
  await expect(card.getByText("Beobachtungsdauer")).toBeVisible();
  await expect(card.getByText("Noch keine 24 Stunden beobachtet.")).toBeVisible();
  await expect(card.getByText("Der Brenner taktet")).toBeVisible();
  await expect(card.locator("path.hflow")).toHaveCount(1);
  await expect(card.locator("path.hproposal")).toHaveCount(2);
  await expect(card.locator("rect.hflame")).toHaveCount(6);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
  expect(await views(page)).toEqual(["heizplan", "therme"]);
});

test("the mode is switched through the select entity", async ({ page }) => {
  await open(page, "heat-source");
  const card = page.locator("heizplan-heat-source-card");
  await card.getByRole("button", { name: "Aus", exact: true }).click();
  await expect(card.getByText("Heizplan liest und steuert die Therme nicht.")).toBeVisible();
  await expect(card.locator("svg.csvg")).toHaveCount(0);
  const call = await page.evaluate(() =>
    (window as unknown as { hass: { calls: { domain?: string }[] } }).hass.calls.find(
      (c) => c.domain === "select",
    ),
  );
  expect(call).toEqual({
    domain: "select",
    service: "select_option",
    data: { entity_id: "select.therme_thermensteuerung", option: "off" },
  });
});

test("without a heat source: a hint, and the dashboard keeps its views", async ({ page }) => {
  await open(page, "base");
  await expect(
    page.locator("heizplan-heat-source-card").getByText("Keine Therme eingerichtet"),
  ).toBeVisible();
  expect(await views(page)).toEqual(["heizplan"]);
});

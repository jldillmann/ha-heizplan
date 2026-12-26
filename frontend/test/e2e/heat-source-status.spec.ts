// Version 1.6 of the boiler card: status, sections, days, advice, state band, fault.
import { expect, test, type Page } from "@playwright/test";

const NOW = new Date("2026-12-10T10:30:00+01:00");

async function open(page: Page, scenario: string, extra = ""): Promise<void> {
  await page.clock.setFixedTime(NOW);
  await page.goto(`/frontend/test/e2e/index.html?s=${scenario}&card=heat-source-card${extra}`);
}

const card = (page: Page) => page.locator("heizplan-heat-source-card");
const status = (page: Page) => card(page).getByRole("group", { name: "Status" });
const heading = (page: Page, name: string) => card(page).getByRole("button", { name, exact: true });
const days = (page: Page) => page.locator("heizplan-days");
const openDays = async (page: Page, scenario: string): Promise<void> => {
  await open(page, scenario);
  // remembered from an earlier visit of the same test: open already
  await expect(status(page)).toBeVisible();
  if ((await heading(page, "Tage").getAttribute("aria-expanded")) === "false")
    await heading(page, "Tage").click();
};
const fits = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
const errorsOf = (page: Page): string[] => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
};

test("active: what, why and until when", async ({ page }) => {
  await open(page, "days");
  await expect(status(page).getByRole("button", { name: "Brennerpause" })).toBeVisible();
  await expect(status(page)).toContainText(
    "Die Heizkörper sind noch warm. Badezimmer und Wohnzimmer brauchen Wärme",
  );
  await expect(status(page)).toContainText("bis spätestens 14:20");
  await expect(status(page)).not.toContainText("würde");
  await expect(heading(page, "So entsteht der Vorlauf")).toBeVisible();
});

test("observe: first what the boiler does, then what Heizplan would do", async ({ page }) => {
  await open(page, "days-observe");
  const block = status(page);
  await expect(block).toContainText("Nur Beobachten – der Raumregler steuert die Therme");
  await expect(block.locator(".actual")).toContainText("Brenner an · Vorlauf 48,5 °C");
  await expect(block.locator(".actual")).toContainText("Raumregler: 55,0 °C");
  await expect(block.locator(".would")).toContainText("Heizplan würde eine Brennerpause machen");
  await expect(block.locator(".would")).toContainText("bis spätestens 14:20");
  // both parts in the flow of the block, one below the other
  const [actual, would] = [
    await block.locator(".actual").boundingBox(),
    await block.locator(".would").boundingBox(),
  ];
  expect(actual?.width).toBeGreaterThan(200);
  expect((actual?.y ?? 0) + (actual?.height ?? 0)).toBeLessThanOrEqual(would?.y ?? 0);
});

test("sections collapse, are remembered and render nothing while closed", async ({ page }) => {
  await open(page, "days");
  const toggles = card(page).locator(".shd h3 button");
  await expect(toggles).toHaveCount(7);
  const open_ = () =>
    toggles.evaluateAll((all) => all.map((b) => b.getAttribute("aria-expanded") === "true"));
  expect(await open_()).toEqual([false, true, true, true, false, false, false]);
  await expect(card(page).locator(".sname")).toHaveCount(0);
  await expect(days(page)).toHaveCount(0);
  for (const toggle of await toggles.all())
    expect((await toggle.boundingBox())?.height).toBeGreaterThanOrEqual(44);

  // the info button beside a heading does not toggle
  await card(page).getByRole("button", { name: "Erklärung: Geschätzter Gasverbrauch" }).click();
  await expect(heading(page, "Gasverbrauch")).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");

  await heading(page, "Aktuelle Werte").press("Enter");
  await heading(page, "Statistik").press("Space");
  await expect(card(page).getByText("Vorlauf-Soll der Therme")).toHaveCount(0);
  await expect(card(page).getByText("Beobachtungsdauer")).toBeVisible();
  await page.reload();
  await expect(heading(page, "Aktuelle Werte")).toHaveAttribute("aria-expanded", "false");
  await expect(heading(page, "Statistik")).toHaveAttribute("aria-expanded", "true");
  // recommendations stay whatever is closed
  await expect(card(page).getByText("Heizkurve etwas steiler")).toBeVisible();
});

test("unknown content in the storage is ignored", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("heizplan-heat-sections", '{"values":"no","nope":true');
  });
  await open(page, "days");
  await expect(heading(page, "Aktuelle Werte")).toHaveAttribute("aria-expanded", "true");
});

test("days: measures, ranges, one day by tap and keyboard, comparison", async ({
  page,
  hasTouch,
}) => {
  await openDays(page, "days");
  const bars = days(page).locator(".bars button");
  await expect(bars).toHaveCount(14);
  await expect(days(page).locator(".bars i.active")).toHaveCount(8);
  await expect(days(page).locator(".bars i.mixed")).toHaveCount(1);
  await expect(days(page).locator(".bars i.partial")).toHaveCount(2);
  const detail = days(page).locator(".detail");
  await expect(detail).toContainText("Do 10.12. (heute)");
  await expect(detail).toContainText("Unvollständig");
  if (hasTouch) await bars.nth(12).tap();
  else await bars.nth(12).hover();
  await expect(detail).toContainText("Mi 09.12.");
  await expect(detail).toContainText("Anteil kleine Leistung");
  await expect(detail).toContainText(/Gas\s*\d+,\d+ m³ \(\d+,?\d* kWh\)/);
  await bars.nth(12).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(detail).toContainText("Di 08.12.");
  await expect(bars.nth(11)).toBeFocused();
  await page.keyboard.press("Home");
  await expect(bars.first()).toBeFocused();
  await expect(days(page).locator('.bars button[tabindex="0"]')).toHaveCount(1);

  await days(page).getByRole("button", { name: "30 Tage" }).click();
  await expect(bars).toHaveCount(30);
  // closing the section keeps the choice
  await heading(page, "Tage").click();
  await expect(days(page)).toHaveCount(0);
  await heading(page, "Tage").click();
  await expect(bars).toHaveCount(30);
  await days(page).getByRole("button", { name: "Gas je Grad", exact: true }).click();
  await days(page).getByRole("button", { name: "Erklärung: Gas je Grad" }).first().click();
  await expect(days(page).getByText("kälter als 20 °C").first()).toBeVisible();
  await page.keyboard.press("Escape");
  const table = days(page).getByRole("table");
  await expect(table).toContainText("Ohne Heizplan");
  await expect(table.getByRole("row", { name: /Starts je Tag 38,9 15,6/ })).toBeVisible();
  await expect(days(page)).not.toContainText("Noch wenig Daten");
});

test("days without a calibrated gas meter, and without any day", async ({ page }) => {
  await openDays(page, "days-nogas");
  const gas = days(page).getByRole("button", { name: "Gas je Grad", exact: true });
  await expect(gas).toHaveAttribute("aria-disabled", "true");
  await expect(days(page)).toContainText("erst nach zwei Zählerständen");
  await gas.click({ force: true });
  await expect(gas).toHaveAttribute("aria-pressed", "false");

  await openDays(page, "days-new");
  await expect(days(page)).toContainText("Noch keine Daten. Die Statistik beginnt");
  await expect(days(page).getByRole("table")).toHaveCount(0);
});

test("the advised slope is a draft that only the user saves", async ({ page }) => {
  await open(page, "days");
  await expect(card(page).getByText("Heizkurve etwas steiler: 1,3 statt 1")).toBeVisible();
  await expect(card(page).getByText("an 4 Tagen im Mittel 0,7 K unter dem Soll")).toBeVisible();
  await card(page).getByRole("button", { name: "Ansehen" }).click();
  const form = card(page).getByRole("form", { name: "Vorlauf-Parameter" });
  const slope = form.getByLabel("Steigung der Heizkurve");
  await expect(slope).toHaveValue("1.3");
  await expect(slope).toBeFocused();
  await expect(form.getByText("bisher 1", { exact: true })).toBeVisible();
  const saved = () =>
    page.evaluate(
      () =>
        (window as unknown as { hass: { calls: { service?: string }[] } }).hass.calls.filter(
          (c) => c.service === "set_heat_source_params",
        ).length,
    );
  expect(await saved()).toBe(0);
  await form.getByRole("button", { name: "Speichern" }).click();
  await expect(form).toHaveCount(0);
  expect(await saved()).toBe(1);
});

test("without administrator rights the advice can only be read", async ({ page }) => {
  await open(page, "days-user");
  await expect(card(page).getByText("Heizkurve etwas steiler")).toBeVisible();
  await expect(card(page).getByRole("button", { name: "Ansehen" })).toHaveCount(0);
  await heading(page, "Tage").click();
  await expect(days(page).getByRole("table")).toBeVisible();
});

test("the band of the states follows the chart, can be hidden and is named", async ({
  page,
  hasTouch,
}) => {
  await open(page, "days");
  const chart = card(page).locator("svg.csvg");
  await expect(chart).toHaveAttribute("aria-label", /Steuerung \(Heizen, Warten/);
  const bands = card(page).locator("rect.hband");
  expect(await bands.count()).toBeGreaterThan(3);
  await expect(card(page).locator(".states")).toContainText("Warten");
  await chart.scrollIntoViewIfNeeded();
  const box = await chart.boundingBox();
  if (!box) throw new Error("no chart");
  const position = { x: box.width - 12, y: 40 };
  if (hasTouch) await chart.tap({ position });
  else await chart.hover({ position });
  await expect(card(page).getByRole("tooltip")).toContainText(/Steuerung: (heizt|wartet)/);
  // two hours ago Heizplan was only observing
  const early = { x: 40, y: 40 };
  if (hasTouch) await chart.tap({ position: early });
  else await chart.hover({ position: early });
  await expect(card(page).getByRole("tooltip")).toContainText("Steuerung: würde");
  const legend = card(page)
    .locator(".legend")
    .getByRole("button", { name: "Steuerung", exact: true });
  await legend.click();
  await expect(legend).toHaveAttribute("aria-pressed", "false");
  await expect(bands).toHaveCount(0);
});

test("a fault of the boiler is a banner, in the overview, too", async ({ page }) => {
  await open(page, "days-error");
  await expect(card(page).getByRole("alert")).toContainText("Störung F.28 – die Therme meldet");
  await open(page, "days-error", "&card=overview-card");
  await page.goto("/frontend/test/e2e/index.html?s=days-error&card=overview-card");
  await expect(page.locator("heizplan-overview-card").getByRole("alert")).toContainText(
    "Störung F.28",
  );
});

test("an older backend: none of the new parts, nothing breaks", async ({ page }) => {
  const errors = errorsOf(page);
  await open(page, "heat-source-active");
  await expect(status(page)).toContainText("Heizt mit 45,0 °C");
  await expect(status(page)).not.toContainText("bis spätestens");
  await expect(heading(page, "Tage")).toHaveCount(0);
  await expect(card(page).getByText("Heizkurve etwas")).toHaveCount(0);
  await expect(card(page).getByRole("alert")).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const scenario of ["days", "days-observe", "days-new"])
  for (const theme of ["", "&dark"])
    test(`320 px with a wide font: ${scenario}${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      // no turning chevrons while measuring
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, scenario, theme);
      await page.addStyleTag({ content: ':root { font-family: "DejaVu Sans" !important; }' });
      await expect(status(page)).toBeVisible();
      const closed = card(page).locator('.shd h3 button[aria-expanded="false"]');
      while (await closed.count()) await closed.first().click();
      await expect(days(page)).toBeVisible();
      if (scenario !== "days-new")
        await days(page).getByRole("button", { name: "30 Tage" }).click();
      expect(await fits(page)).toBe(true);
      const host = await card(page).boundingBox();
      const wide = await card(page).evaluate((el) =>
        [...(el.shadowRoot?.querySelectorAll(".tstat, .section") ?? [])]
          .filter((part) => part.scrollWidth > part.clientWidth + 1)
          .map((part) => `${part.className} ${part.getAttribute("data-section") ?? ""}`),
      );
      expect(host?.width).toBeLessThanOrEqual(320);
      expect(wide).toEqual([]);
    });

test("the setting of the boiler warnings is there only with a heat source", async ({ page }) => {
  await page.clock.setFixedTime(NOW);
  const settings = async (scenario: string) => {
    await page.goto(`/frontend/test/e2e/index.html?s=${scenario}`);
    const main = page.locator("heizplan-card");
    await main.getByRole("button", { name: "Einstellungen" }).click();
    const group = main.getByRole("button", { name: /^Benachrichtigungen/ });
    if ((await group.getAttribute("aria-expanded")) === "false") await group.click();
    return main;
  };
  const without = await settings("base");
  await expect(without.getByText("Warnungen der Therme")).toHaveCount(0);
  const main = await settings("heat-source");
  const toggle = main.getByRole("switch", { name: "Warnungen der Therme" });
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await toggle.click();
  const calls = await page.evaluate(
    () => (window as unknown as { hass: { calls: object[] } }).hass.calls,
  );
  expect(JSON.stringify(calls)).toContain('"boiler_notice":false');
});

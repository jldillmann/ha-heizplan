// The card of the boiler and the dashboard view "Therme" (desktop and mobile).
import { expect, test, type Locator, type Page } from "@playwright/test";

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
  await expect(
    card.getByText("Die Therme hat 2 Brennerstarts mehr gezählt, als Heizplan gesehen hat."),
  ).toBeVisible();
  await expect(card.getByText("Nachlauf", { exact: true })).toBeVisible();
  await expect(card.getByText("Der Brenner taktet")).toBeVisible();
  await expect(card.locator("path.hflow")).toHaveCount(1);
  await expect(card.locator("path.hproposal")).toHaveCount(2);
  await expect(card.locator("rect.hflame")).toHaveCount(7);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
  expect(await views(page)).toEqual(["uebersicht", "heizplan", "therme"]);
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

test("active mode shows what the control does, above the proposal", async ({ page }) => {
  await open(page, "heat-source-active");
  const card = page.locator("heizplan-heat-source-card");
  const status = card.getByRole("button", { name: "Steuerung: Heizt mit 45,0 °C" });
  await expect(status).toBeVisible();
  await expect(card.getByRole("button", { name: "Aktiv", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(card.getByText("(d.18 = 1)")).toBeVisible();
  const top = async (l: Locator): Promise<number> => (await l.boundingBox())?.y ?? NaN;
  expect(await top(status)).toBeLessThan(await top(card.locator(".proposal")));
  await status.click();
  expect((await calls(page)).filter((c) => c.type === "more-info").map((c) => c.entityId)).toEqual([
    "sensor.therme_steuerung",
  ]);
  await card.getByRole("button", { name: "Vorlauf-Parameter ändern" }).click();
  const form = card.getByRole("form", { name: "Vorlauf-Parameter" });
  await expect(form.getByText("Steuerung (beim Beobachten im Probelauf)")).toBeVisible();
  await expect(form.getByLabel("Mindest-Brenndauer")).toHaveValue("10");
  await form.getByLabel("Absenken unter Gesamtbedarf").fill("5");
  await form.getByRole("button", { name: "Speichern" }).click();
  await expect(form.getByRole("alert")).toContainText("zwischen 0 und 2");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test("switching to active asks first", async ({ page }) => {
  await open(page, "heat-source");
  const card = page.locator("heizplan-heat-source-card");
  const active = card.getByRole("button", { name: "Aktiv", exact: true });
  const dialog = card.getByRole("dialog");
  const selects = async (): Promise<object[]> =>
    (await calls(page)).filter((c) => (c as { domain?: string }).domain === "select");

  await active.click();
  await expect(dialog).toContainText("Der Raumregler (VRT) ist vom Bus abgeklemmt.");
  await expect(dialog).toContainText("--accesslevel=*");
  await expect(dialog).toContainText("9–16 Minuten");
  await dialog.getByRole("button", { name: "Abbrechen" }).click();
  await expect(dialog).toHaveCount(0);
  expect(await selects()).toEqual([]);

  await active.click();
  await dialog.getByRole("button", { name: "Aktiv schalten" }).click();
  await expect(active).toHaveAttribute("aria-pressed", "true");
  expect(await selects()).toEqual([
    {
      domain: "select",
      service: "select_option",
      data: { entity_id: "select.therme_thermensteuerung", option: "active" },
    },
  ]);
});

test("a refused switch to active is explained in German", async ({ page }) => {
  await open(page, "heat-source");
  const card = page.locator("heizplan-heat-source-card");
  await expect(card.getByText("Verbunden")).toBeVisible();
  await page.evaluate(() => {
    (window as unknown as { hass: { callWS: () => Promise<never> } }).hass.callWS = () =>
      // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- as HA sends it
      Promise.reject({
        translation_key: "heat_source_foreign",
        // HA words it from the "en" translations, which are German like all of Heizplan
        message: "Ein anderer Regler (z. B. der VRT 350) sendet noch Vorgaben an die Therme.",
      });
  });
  await card.getByRole("button", { name: "Aktiv", exact: true }).click();
  await card.getByRole("button", { name: "Aktiv schalten" }).click();
  await expect(card.getByRole("alert")).toContainText("Ein anderer Regler");
});

test("without a heat source: a hint, and the dashboard keeps its views", async ({ page }) => {
  await open(page, "base");
  await expect(
    page.locator("heizplan-heat-source-card").getByText("Keine Therme eingerichtet"),
  ).toBeVisible();
  expect(await views(page)).toEqual(["uebersicht", "heizplan"]);
});

test("the flow parameters are edited in the card: only changed values are sent", async ({
  page,
}) => {
  await open(page, "heat-source");
  const card = page.locator("heizplan-heat-source-card");
  const gear = card.getByRole("button", { name: "Vorlauf-Parameter ändern" });
  await gear.click();
  const form = card.getByRole("form", { name: "Vorlauf-Parameter" });
  const min = form.getByLabel("Vorlauf mindestens");
  await expect(min).toHaveValue("30");

  await min.fill("60");
  await form.getByLabel("Vorlauf höchstens").fill("50");
  await form.getByRole("button", { name: "Speichern" }).click();
  await expect(form.getByRole("alert")).toContainText("darf nicht über");

  await min.fill("35");
  await form.getByLabel("Vorlauf höchstens").fill("60");
  await form.getByLabel("Zuschlag je Kelvin Raumbedarf").fill("8.5");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await form.getByRole("button", { name: "Speichern" }).click();
  await expect(form).toHaveCount(0);
  const calls = await page.evaluate(() =>
    (window as unknown as { hass: { calls: { service?: string }[] } }).hass.calls.filter(
      (c) => c.service === "set_heat_source_params",
    ),
  );
  expect(calls).toEqual([
    { domain: "heizplan", service: "set_heat_source_params", data: { flow_min: 35, gain: 8.5 } },
  ]);
  await gear.click();
  await expect(min).toHaveValue("35");
});

test("only administrators see the parameter button", async ({ page }) => {
  await open(page, "heat-source-user");
  const card = page.locator("heizplan-heat-source-card");
  await expect(card.getByText("Verbunden")).toBeVisible();
  await expect(card.getByRole("button", { name: "Vorlauf-Parameter ändern" })).toHaveCount(0);
});

test("info buttons explain the terms", async ({ page }) => {
  await open(page, "heat-source");
  const card = page.locator("heizplan-heat-source-card");
  const note = card.getByText("Vorlauf minus Rücklauf.");
  await expect(note).toBeHidden();
  await card.getByRole("button", { name: "Erklärung: Spreizung" }).click();
  await expect(note).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(note).toBeHidden();
});

/** The history requests of the curve and the entities whose dialog was opened. */
const calls = (page: Page): Promise<{ type?: string; entityId?: string; start_time?: string }[]> =>
  page.evaluate(() => (window as unknown as { hass: { calls: object[] } }).hass.calls);

test("the curve comes from the Home Assistant history, 4, 12 or 24 hours", async ({ page }) => {
  await open(page, "heat-source");
  const card = page.locator("heizplan-heat-source-card");
  const chart = card.locator("svg.csvg");
  await expect(chart).toHaveAttribute("aria-label", /letzten 4 Stunden/);
  await expect(card.locator("path.hreturn")).toHaveCount(1);
  await expect(card.locator("path.hforeign")).toHaveCount(1);
  await expect(card.getByRole("button", { name: "4 h", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const runs = await card.locator("rect.hflame").count();

  await card.getByRole("button", { name: "24 h", exact: true }).click();
  await expect(chart).toHaveAttribute("aria-label", /letzten 24 Stunden/);
  await expect.poll(() => card.locator("rect.hflame").count()).toBeGreaterThan(runs * 4);
  const hours = (await calls(page))
    .filter((c) => c.type === "history/history_during_period")
    .map((c) => (NOW.getTime() - Date.parse(c.start_time ?? "")) / 3600000);
  expect(hours).toEqual([4, 24]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test("tapping a value opens its entity, also with the keyboard", async ({ page }) => {
  await open(page, "heat-source");
  const card = page.locator("heizplan-heat-source-card");
  await card.getByRole("button", { name: "Vorlauf: 48,5 °C" }).click();
  await card.getByRole("button", { name: "Teillast d.00: 10,5 kW" }).press("Enter");
  await card.getByRole("button", { name: "Vorschlag: Vorlauf 50,0 °C" }).click();
  await card.getByRole("button", { name: "Raumregler: 55,0 °C" }).click();
  await card.getByRole("button", { name: "Brennerstarts (24 h): 14" }).click();
  await card.getByRole("button", { name: "Mittlere Laufzeit (24 h): 3,8 min" }).click();
  const value = card.getByRole("button", { name: "Vorlauf: 48,5 °C" });
  await expect(value).toHaveAttribute("aria-haspopup", "dialog");
  await expect(value).toHaveCSS("text-decoration-line", "none");
  // no entity for the pump mode
  await expect(card.getByRole("button", { name: /^Pumpe:/ })).toHaveCount(0);
  const opened = (await calls(page)).filter((c) => c.type === "more-info").map((c) => c.entityId);
  expect(opened).toEqual([
    "sensor.therme_vorlauf",
    "sensor.therme_teillast",
    "sensor.therme_vorlauf_vorschlag",
    "sensor.therme_raumregler",
    "sensor.therme_brennerstarts",
    "sensor.therme_laufzeit",
  ]);
});

test("without the sensors of the boiler: a hint and plain values", async ({ page }) => {
  await open(page, "heat-source-bare");
  const card = page.locator("heizplan-heat-source-card");
  await expect(card.getByText("Kein Verlauf verfügbar")).toBeVisible();
  await expect(card.getByText("48,5 °C")).toBeVisible();
  await expect(card.locator("button.value")).toHaveCount(0);
  await expect(card.locator("svg.csvg")).toHaveCount(0);
});

test("pointing at the curve or tapping it shows the values of that time", async ({
  page,
  hasTouch,
}) => {
  await open(page, "heat-source");
  const card = page.locator("heizplan-heat-source-card");
  const chart = card.locator("svg.csvg");
  const tip = card.getByRole("tooltip");
  await expect(card.locator("path.hflow")).toHaveAttribute("d", /C/);
  await expect(tip).toHaveCount(0);
  await chart.scrollIntoViewIfNeeded();
  const box = await chart.boundingBox();
  const host = await card.boundingBox();
  if (!box || !host) throw new Error("no layout");
  for (const share of [0.15, 0.6, 0.999]) {
    const position = { x: box.width * share, y: box.height / 2 };
    if (hasTouch) await chart.tap({ position });
    else await chart.hover({ position });
    await expect(tip).toContainText(/\d\d:\d\d/);
    await expect(tip).toContainText(/Vorlauf \d+,\d °C/);
    await expect(tip).toContainText(/Rücklauf \d+,\d °C/);
    await expect(tip).toContainText(/Brenner (an|aus)/);
    const shown = await tip.boundingBox();
    expect(shown?.x).toBeGreaterThanOrEqual(host.x);
    expect((shown?.x ?? 0) + (shown?.width ?? 0)).toBeLessThanOrEqual(host.x + host.width);
  }
  await expect(card.locator("line.chover")).toHaveCount(1);
  // gone when the mouse leaves, or with a tap elsewhere
  const elsewhere = card.getByText("Aktuelle Werte");
  if (hasTouch) await elsewhere.tap();
  else await elsewhere.hover();
  await expect(tip).toHaveCount(0);
});

test("the steps from the heating curve to the flow, when observing and when active", async ({
  page,
}) => {
  await open(page, "heat-source");
  const card = page.locator("heizplan-heat-source-card");
  const names = card.locator(".sname");
  await expect(card.getByRole("heading", { name: "So entsteht der Vorlauf" })).toBeVisible();
  await expect(names).toHaveText([/Heizkurve/, /Zuschlag/, /Grenzen/, /Vorschlag/]);
  await expect(card.getByText("20 + 1,0 × (20 − 9,0)")).toBeVisible();
  await expect(card.getByText("10 K/K × 1,9 K · Badezimmer")).toBeVisible();
  await expect(card.getByText("+19,0 K → 50,0 °C")).toBeVisible();
  await expect(card.getByText("innerhalb – bleibt 50,0 °C")).toBeVisible();
  await card.getByRole("button", { name: "Erklärung: Heizkurve" }).click();
  await expect(card.getByText("Je kälter es draußen ist")).toBeVisible();

  await open(page, "heat-source-active");
  await expect(names).toHaveText([
    /Heizkurve/,
    /Zuschlag/,
    /Grenzen/,
    /Anstieg begrenzt/,
    /Gesendet/,
  ]);
  await expect(card.getByText("zuletzt 40,0 + 5 K")).toBeVisible();
  await expect(card.locator('.sbar[data-step="result"]')).toContainText("45,0 °C");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test("the parameter form previews the flow with every input", async ({ page }) => {
  await open(page, "heat-source");
  const card = page.locator("heizplan-heat-source-card");
  await card.getByRole("button", { name: "Vorlauf-Parameter ändern" }).click();
  const form = card.getByRole("form", { name: "Vorlauf-Parameter" });
  const preview = form.locator(".preview");
  const curves = preview.locator("path.pcurve");
  await expect(curves).toHaveCount(3);
  await expect(preview.locator("path.psaved")).toHaveCount(3);
  await expect(preview.getByText("jetzt 50,0 °C")).toBeVisible();
  await expect(form.getByRole("status")).toHaveText("");
  await expect(form.getByLabel("Anstieg höchstens alle")).toHaveValue("10");
  const before = await curves.last().getAttribute("d");
  // typing redraws the form, not the card and its curve
  await page.evaluate(() => {
    const host = document.querySelector("heizplan-heat-source-card") as unknown as {
      render: () => unknown;
      renders: number;
    };
    const render = host.render.bind(host);
    host.renders = 0;
    host.render = () => {
      host.renders++;
      return render();
    };
  });

  const slope = form.getByLabel("Steigung der Heizkurve");
  await slope.fill("1.3");
  await expect(curves.last()).not.toHaveAttribute("d", before ?? "");
  await expect(preview.getByText("jetzt 53,5 °C")).toBeVisible();
  await expect(preview.getByText("vorher 50,0 °C")).toBeVisible();
  await expect(form.getByRole("status")).toContainText(
    /Jetzt: 50,0 → 53,5 °C · bei 1,9 K\s+Bedarf und 9,0 °C außen/,
  );
  await expect(preview.getByRole("img")).toHaveAccessibleName(/jetzt 53,5 °C, vorher 50,0 °C/);
  await expect(form.locator("label.changed")).toContainText("vorher 1");
  // the box sits between the fields and the buttons
  await expect(form.getByRole("status")).toHaveCSS("position", "static");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);

  expect(
    await page.evaluate(
      () =>
        (document.querySelector("heizplan-heat-source-card") as unknown as { renders: number })
          .renders,
    ),
  ).toBe(0);

  // typing digit by digit keeps an unfinished number
  await slope.fill("");
  await slope.pressSequentially("1.5");
  await expect(slope).toHaveValue("1.5");
});

for (const { scenario, title, now, then, box } of [
  {
    scenario: "heat-source-idle",
    title: "Vorlauf nach Außentemperatur und Raumbedarf",
    now: "31,0",
    then: "34,5",
    box: /bei 0,0 K\s+Bedarf und 9,0 °C außen/,
  },
  {
    scenario: "heat-source-idle-indoor",
    title: "Vorlauf nach Raumbedarf",
    now: "40,0",
    then: "45,0",
    box: /bei 0,0 K\s+Bedarf/,
  },
]) {
  test(`without demand the preview shows the current point: ${scenario}`, async ({ page }) => {
    await open(page, scenario);
    const card = page.locator("heizplan-heat-source-card");
    await card.getByRole("button", { name: "Vorlauf-Parameter ändern" }).click();
    const form = card.getByRole("form", { name: "Vorlauf-Parameter" });
    await expect(form.getByRole("heading", { name: title })).toBeVisible();
    await expect(form.getByText(`jetzt ${now} °C`)).toBeVisible();
    await form.getByLabel("Steigung der Heizkurve").fill("1.3");
    await form.getByLabel("Grundwert des Vorlaufs").fill("45");
    await expect(form.getByText(`jetzt ${then} °C`)).toBeVisible();
    await expect(form.getByRole("status")).toContainText(box);
  });
}

test("observe mode says what the dry run would do", async ({ page }) => {
  await open(page, "heat-source-dry");
  const card = page.locator("heizplan-heat-source-card");
  await expect(card.getByText("Probelauf: würde mit 45,0 °C heizen")).toBeVisible();
  await expect(card.locator('.sname[data-step="adjust"]')).toContainText("Anstieg begrenzt");
  await expect(card.locator('.sname[data-step="result"]')).toContainText("Würde senden");
  await expect(card.locator(".legend").getByText("Vorlauf der Steuerung")).toBeVisible();
  // steps with a gap while nothing would be sent
  await expect(card.locator("path.hcontrol")).toHaveCount(2);
  const chart = card.locator("svg.csvg");
  const box = await chart.boundingBox();
  if (!box) throw new Error("no chart");
  await chart.dispatchEvent("pointermove", {
    clientX: box.x + box.width - 12,
    clientY: box.y + 40,
    pointerType: "mouse",
  });
  await expect(card.getByRole("tooltip")).toContainText("Vorlauf der Steuerung 45,0 °C");
});

test("faults and silence are named", async ({ page }) => {
  await open(page, "heat-source-fault");
  const card = page.locator("heizplan-heat-source-card");
  const alerts = card.getByRole("alert");
  await expect(alerts).toHaveCount(2);
  await expect(alerts.first()).toContainText(
    "S.54 Wartezeit wegen Wassermangel (Temperatur steigt zu schnell). Heizplan gibt frühestens 30 Minuten nach Ende wieder frei.",
  );
  await expect(alerts.last()).toContainText("Wasserdruck niedrig (0,6 bar) – Wasser nachfüllen");

  await open(page, "heat-source-silent");
  await expect(
    card.getByText("Steuerung: Sendet nichts – Raum nicht erreichbar (Badezimmer)"),
  ).toBeVisible();
  await expect(
    card.getByText("Therme folgt erst nach 9–16 Minuten wieder ihrem Drehknopf"),
  ).toBeVisible();
  await expect(card.getByRole("alert")).toHaveCount(0);
});

test("works against a running 1.3.0 backend", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page, "heat-source-old");
  const card = page.locator("heizplan-heat-source-card");
  await expect(card.getByText("Steuerung: Sendet nichts – Raum nicht erreichbar")).toBeVisible();
  await expect(card.getByText("Probelauf")).toHaveCount(0);
  await card.getByRole("button", { name: "Vorlauf-Parameter ändern" }).click();
  const form = card.getByRole("form", { name: "Vorlauf-Parameter" });
  await form.getByLabel("Mindest-Brenndauer").fill("12");
  await form.getByRole("button", { name: "Speichern" }).click();
  await expect(form).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the preview shows its values where one points", async ({ page }, info) => {
  await open(page, "heat-source");
  const card = page.locator("heizplan-heat-source-card");
  await card.getByRole("button", { name: "Vorlauf-Parameter ändern" }).click();
  const preview = card.locator("heizplan-flow-preview");
  const chart = preview.locator("svg");
  const tip = preview.getByRole("tooltip");
  await chart.scrollIntoViewIfNeeded();
  const box = await chart.boundingBox();
  if (!box) throw new Error("no chart");
  // x of an outdoor temperature: viewBox 360, plot from 30 to 334, -10 to 20 °C
  const xOf = (t: number): number => box.x + ((30 + ((t + 10) / 30) * 304) / 360) * box.width;
  const y = box.y + box.height / 2;
  if (info.project.name === "mobile") await page.touchscreen.tap(xOf(5.3), y);
  else await page.mouse.move(xOf(5.3), y);
  await expect(tip.locator("strong")).toHaveText("Außen 5 °C");
  await expect(tip.locator("div")).toHaveText([
    "0 K Bedarf: 35,0 °C",
    "1 K Bedarf: 45,0 °C",
    "2 K Bedarf: 55,0 °C",
  ]);
  await expect(preview.locator("circle.pdot")).toHaveCount(3);
  await expect(chart).toHaveCSS("touch-action", "pan-y");

  // the tooltip stays inside the plot, also in the middle and at the ends
  for (const t of [-10, 4, 5, 6, 20]) {
    await chart.dispatchEvent("pointerdown", { clientX: xOf(t), clientY: y });
    await expect(tip.locator("strong")).toHaveText(`Außen ${t} °C`);
    const inside = await tip.boundingBox();
    expect(inside?.x).toBeGreaterThanOrEqual(box.x - 1);
    expect((inside?.x ?? 0) + (inside?.width ?? 0)).toBeLessThanOrEqual(box.x + box.width + 1);
  }
  // held at the minimum, and following what is typed
  await expect(tip).toContainText("0 K Bedarf: 30,0 °C · begrenzt");
  await card.getByRole("form").getByLabel("Vorlauf mindestens").fill("33");
  await expect(tip).toContainText("0 K Bedarf: 33,0 °C · begrenzt");
  // a tap elsewhere closes
  await card.getByText("Vorlauf-Parameter", { exact: true }).click();
  await expect(tip).toHaveCount(0);
  await expect(preview.locator(".pguide, circle.pdot")).toHaveCount(0);

  await chart.focus();
  await expect(tip.locator("strong")).toHaveText("Außen 9 °C");
  await page.keyboard.press("ArrowRight");
  await expect(tip.locator("strong")).toHaveText("Außen 10 °C");
  await expect(preview.locator("[aria-live]")).toContainText("Außen 10 °C. 0 K Bedarf");
  await page.keyboard.press("Home");
  await expect(tip.locator("strong")).toHaveText("Außen -10 °C");
  await page.keyboard.press("Escape");
  await expect(tip).toHaveCount(0);
});

test("without an outdoor sensor the preview shows the flow per demand", async ({ page }) => {
  await open(page, "heat-source-idle-indoor");
  const card = page.locator("heizplan-heat-source-card");
  await card.getByRole("button", { name: "Vorlauf-Parameter ändern" }).click();
  const preview = card.locator("heizplan-flow-preview");
  await preview.locator("svg").focus();
  await page.keyboard.press("End");
  await expect(preview.getByRole("tooltip")).toContainText("Bedarf 3,0 K");
  await expect(preview.getByRole("tooltip")).toContainText("Vorlauf: 60,0 °C · begrenzt");
  await page.keyboard.press("ArrowLeft");
  await expect(preview.getByRole("tooltip")).toContainText("Bedarf 2,9 K");
  await expect(preview.locator("circle.pdot")).toHaveCount(1);
});

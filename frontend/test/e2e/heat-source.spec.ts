// The card of the boiler and the dashboard view "Therme" (desktop and mobile).
import { expect, test, type Locator, type Page } from "@playwright/test";

const NOW = new Date("2026-12-10T10:30:00+01:00");

/** all sections of the card open, so that every value can be seen */
const OPEN_ALL = { flow: true, values: true, chart: true, gas: true, stats: true, device: true };

async function open(page: Page, scenario: string): Promise<void> {
  await page.clock.setFixedTime(NOW);
  await page.addInitScript((sections) => {
    localStorage.setItem("heizplan-heat-sections", sections);
  }, JSON.stringify(OPEN_ALL));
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
  await expect(card.getByText("Badezimmer und Wohnzimmer brauchen Wärme")).toBeVisible();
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

test("active mode shows what the control does, above the proposal, with the reason", async ({
  page,
}) => {
  await open(page, "heat-source-active");
  const card = page.locator("heizplan-heat-source-card");
  const status = card.getByRole("button", { name: "Heizt mit 45,0 °C" });
  await expect(status).toBeVisible();
  await expect(card.getByRole("button", { name: "Aktiv", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(card.getByText("(d.01, 15 bis 20 Minuten)")).toBeVisible();
  const top = async (l: Locator): Promise<number> => (await l.boundingBox())?.y ?? NaN;
  expect(await top(status)).toBeLessThan(
    await top(card.getByRole("button", { name: /^Vorschlag: / })),
  );
  await status.click();
  expect((await calls(page)).filter((c) => c.type === "more-info").map((c) => c.entityId)).toEqual([
    "sensor.therme_steuerung",
  ]);
  await card.getByRole("button", { name: "Vorlauf-Parameter ändern" }).click();
  const form = card.getByRole("form", { name: "Vorlauf-Parameter" });
  await expect(form.getByText("Steuerung (beim Beobachten im Probelauf)")).toBeVisible();
  await expect(form.getByLabel("Mindest-Brenndauer")).toHaveValue("10");
  await form.getByLabel("Keine Brennerpause ab Bedarf").fill("9");
  await form.getByRole("button", { name: "Speichern" }).click();
  await expect(form.getByRole("alert")).toContainText("zwischen 0,1 und 5");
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
  await expect(card.getByText("48,5 °C", { exact: true })).toBeVisible();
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
  await expect(names).toHaveText([/Heizkurve/, /Zuschlag/, /Grenzen/, /Sanfter Start/, /Gesendet/]);
  await expect(card.getByText("steigt mit dem Wasser", { exact: true })).toBeVisible();
  await expect(card.locator('.sbar[data-step="result"]')).toContainText("45,0 °C");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

const openForm = async (page: Page, scenario: string) => {
  await open(page, scenario);
  const card = page.locator("heizplan-heat-source-card");
  await card.getByRole("button", { name: "Vorlauf-Parameter ändern" }).click();
  const form = card.getByRole("form", { name: "Vorlauf-Parameter" });
  const preview = form.locator("heizplan-flow-preview");
  return { card, form, preview };
};

test("the parameter form previews the flow with every input", async ({ page }) => {
  const { form, preview } = await openForm(page, "heat-source");
  const current = preview.locator("path.pcurve");
  // 0, 1 and 3 K in grey: 2 K is too close to the current 1,9 K
  await expect(preview.locator("path.pother")).toHaveCount(3);
  await expect(current).toHaveCount(1);
  await expect(preview.locator("path.psaved")).toHaveCount(0);
  await expect(preview.locator("text.kname.strong")).toHaveText("1,9 K");
  await expect(preview.getByRole("heading")).toHaveText("Vorlauf-Vorschlag nach Außentemperatur");
  await expect(preview.locator("text.now", { hasText: "jetzt 50,0 °C" })).toBeVisible();
  await expect(preview.getByText("höchstens 60 °C")).toBeVisible();
  await expect(form.getByRole("status")).toHaveText("");
  await expect(form.getByLabel("Brennerpause nach einem Lauf")).toHaveValue("45");
  await expect(form.getByText("Wirkt nur ohne Außentemperatur")).toBeVisible();
  await expect(form.getByText("Wirkt nur mit Außentemperatur")).toHaveCount(0);
  // the line of the status is reserved
  const reserved = (await preview.boundingBox())?.height;
  const before = await current.getAttribute("d");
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

  const gain = form.getByLabel("Zuschlag je Kelvin");
  await gain.fill("15");
  await expect(current).not.toHaveAttribute("d", before ?? "");
  await expect(preview.locator("path.psaved")).toHaveCount(1);
  await expect(preview.locator("text.now", { hasText: "jetzt 59,5 °C" })).toBeVisible();
  await expect(preview.locator("text.old", { hasText: "bisher 50,0 °C" })).toBeVisible();
  await expect(form.getByRole("status")).toHaveText("Jetzt: 50,0 → 59,5 °C");
  await expect(preview.getByRole("slider")).toHaveAccessibleDescription(
    /Jetzt 59,5 °C bei 9 °C außen und 1,9 K Bedarf, bisher 50,0 °C\. Grenzen 30 bis 60 °C/,
  );
  await expect(form.locator("label.changed")).toContainText("bisher 10");
  expect((await preview.boundingBox())?.height).toBe(reserved);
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
  await gain.fill("");
  await expect(gain).toHaveAttribute("aria-invalid", "false");
  await expect(form.getByRole("status")).toHaveText("");
  await gain.pressSequentially("12.5");
  await expect(gain).toHaveValue("12.5");
});

test("the preview is drawn 1:1 beside or above the fields of the formula", async ({
  page,
}, info) => {
  const { form, preview } = await openForm(page, "heat-source");
  const chart = preview.locator("svg");
  const narrow = info.project.name === "mobile";
  await expect(chart).toHaveCSS("height", narrow ? "190px" : "280px");
  await expect
    .poll(() =>
      chart.evaluate(
        (el) => (el as SVGSVGElement).viewBox.baseVal.width - Math.round(el.clientWidth),
      ),
    )
    .toBe(0);
  const field = form.getByLabel("Zuschlag je Kelvin");
  const [p, f] = [await preview.boundingBox(), await field.boundingBox()];
  if (!p || !f) throw new Error("not visible");
  if (narrow) {
    await expect(preview).toHaveCSS("position", "sticky");
    expect(p.y).toBeLessThan(f.y);
    // a focused field is not covered
    await field.focus();
    const [now, focused] = [await preview.boundingBox(), await field.boundingBox()];
    expect(focused?.y).toBeGreaterThanOrEqual((now?.y ?? 0) + (now?.height ?? 0));
  } else expect(p.x).toBeGreaterThan(f.x + f.width);
});

test("the preview says why nothing changes", async ({ page }) => {
  const { form, preview } = await openForm(page, "heat-source-capped");
  await expect(preview.getByText("Therme begrenzt auf 50 °C (d.71)")).toBeVisible();
  await expect(preview.locator("path.pother")).toHaveCount(4);
  await form.getByLabel("Zuschlag je Kelvin").fill("20");
  await expect(form.getByRole("status")).toHaveText(
    "Jetzt unverändert 50,0 °C – begrenzt durch die Therme (d.71)",
  );
  // no difference between the demands: all curves fall together
  await form.getByLabel("Zuschlag je Kelvin").fill("0");
  await expect(preview.locator("text.kname")).toHaveText(["0–4 K"]);
  // minimum and maximum (almost) the same
  await form.getByLabel("Vorlauf mindestens").fill("45");
  await form.getByLabel("Vorlauf höchstens").fill("45");
  await expect(preview.locator("text.kname")).toHaveText(["0–4 K"]);
  await expect(form.getByRole("status")).toHaveText("Jetzt: 50,0 → 45,0 °C");
});

test("the room temperature of the heating curve is chosen", async ({ page }) => {
  const { card, form, preview } = await openForm(page, "heat-source");
  const choice = form.getByRole("combobox", { name: /^Raumtemperatur der Heizkurve/ });
  const room = form.getByLabel("Feste Raumtemperatur der Heizkurve");
  await expect(choice).toHaveValue("highest");
  await expect(form.getByText("Zurzeit 20,0 °C.")).toBeVisible();
  await expect(room).toHaveCount(0);

  await choice.selectOption("average");
  await expect(form.getByText("Zurzeit 19,5 °C.")).toBeVisible();
  await expect(form.locator("label.changed")).toContainText(
    "bisher Solltemperatur jedes Raums für sich",
  );
  await expect(preview.locator("path.psaved")).toHaveCount(1);
  await expect(form.getByRole("status")).toHaveText("Jetzt: 50,0 → 49,0 °C");

  await choice.selectOption("fixed");
  await room.fill("22");
  await expect(form.getByText("Zurzeit 22,0 °C.")).toBeVisible();
  await expect(form.getByRole("status")).toHaveText("Jetzt: 50,0 → 54,0 °C");
  await form.getByRole("button", { name: "Speichern" }).click();
  await expect(form).toHaveCount(0);
  await card.getByRole("button", { name: "Vorlauf-Parameter ändern" }).click();
  await expect(choice).toHaveValue("fixed");
  await expect(room).toHaveValue("22");
});

test("fields the user has not touched follow a change from outside", async ({ page }) => {
  const { form, preview } = await openForm(page, "heat-source");
  const choice = form.getByRole("combobox");
  const gain = form.getByLabel("Zuschlag je Kelvin");
  const slope = form.getByLabel("Steigung der Heizkurve");
  await gain.fill("15");
  await page.evaluate(() =>
    (
      window as unknown as { hass: { callService: (...args: unknown[]) => Promise<void> } }
    ).hass.callService("heizplan", "set_heat_source_params", {
      curve_reference: "average",
      curve_slope: 1.5,
      gain: 12,
    }),
  );
  await expect(choice).toHaveValue("average");
  await expect(slope).toHaveValue("1.5");
  await expect(gain).toHaveValue("15");
  await expect(form.locator("label.changed")).toHaveCount(1);
  await expect(form.locator("label.changed")).toContainText("bisher 12");
  await expect(preview.locator("text.old", { hasText: "bisher 58,0 °C" })).toBeVisible();
  await form.getByRole("button", { name: "Speichern" }).click();
  await expect(form).toHaveCount(0);
  const sent = await page.evaluate(() =>
    (window as unknown as { hass: { calls: { service: string; data: unknown }[] } }).hass.calls.at(
      -1,
    ),
  );
  expect(sent?.data).toEqual({ gain: 15 });
});

test("the room temperature says what it calculates with", async ({ page }) => {
  const { form } = await openForm(page, "heat-source-idle");
  await expect(
    form.getByText("Zurzeit heizt kein Raum – die Vorschau rechnet mit 20,0 °C."),
  ).toBeVisible();
});

test("the tooltip stays in the preview's column on a phone held sideways", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const { preview } = await openForm(page, "heat-source");
  await expect(preview).toHaveCSS("position", "relative");
  await expect(preview.getByRole("slider")).toHaveCSS("height", "190px");
  await preview.getByRole("slider").focus();
  const [whole, tip] = [
    await preview.boundingBox(),
    await preview.getByRole("tooltip").boundingBox(),
  ];
  if (!whole || !tip) throw new Error("not visible");
  expect(tip.x).toBeGreaterThanOrEqual(whole.x - 1);
  expect(tip.x + tip.width).toBeLessThanOrEqual(whole.x + whole.width + 1);
  expect(Math.abs(tip.y - (whole.y + whole.height))).toBeLessThan(4);
});

test("invalid input is marked and draws no new curve", async ({ page }) => {
  const { form, preview } = await openForm(page, "heat-source");
  const current = preview.locator("path.pcurve");
  const before = await current.getAttribute("d");
  const min = form.getByLabel("Vorlauf mindestens");
  const max = form.getByLabel("Vorlauf höchstens");
  await max.fill("40");
  await min.fill("45");
  await expect(min).toHaveAttribute("aria-invalid", "true");
  await expect(max).toHaveAttribute("aria-invalid", "true");
  await expect(form.getByRole("status")).toHaveText(
    "„Vorlauf mindestens“ darf nicht über „Vorlauf höchstens“ liegen.",
  );
  await expect(min).toHaveAccessibleDescription(/darf nicht über/);
  await expect(current).toHaveAttribute("d", before ?? "");
  await min.fill("999");
  await max.fill("60");
  await expect(max).toHaveAttribute("aria-invalid", "false");
  await expect(form.getByRole("status")).toContainText("muss zwischen");
});

for (const { scenario, title, axis } of [
  {
    scenario: "heat-source-idle",
    title: "Vorlauf-Vorschlag nach Außentemperatur",
    axis: "Außentemperatur in °C",
  },
  {
    scenario: "heat-source-idle-indoor",
    title: "Vorlauf-Vorschlag nach Raumbedarf",
    axis: "Raumbedarf in K",
  },
]) {
  test(`without demand there is no current point: ${scenario}`, async ({ page }) => {
    const { form, preview } = await openForm(page, scenario);
    await expect(preview.getByRole("heading", { name: title })).toBeVisible();
    await expect(preview.getByText(axis)).toBeVisible();
    await expect(form.getByRole("status")).toHaveText("Zurzeit kein Bedarf");
    await expect(preview.locator("circle")).toHaveCount(0);
    await expect(preview.getByText(/jetzt/)).toHaveCount(0);
    await form.getByLabel("Zuschlag je Kelvin").fill("15");
    await expect(preview.locator("path.psaved")).toHaveCount(1);
    await expect(preview.locator("text.old")).toHaveText("bisher");
    await expect(form.getByRole("status")).toHaveText("Zurzeit kein Bedarf");
  });
}

test("observe mode says what the dry run would do", async ({ page }) => {
  await open(page, "heat-source-dry");
  const card = page.locator("heizplan-heat-source-card");
  await expect(card.getByText("Heizplan würde mit 45,0 °C heizen")).toBeVisible();
  await expect(card.locator('.sname[data-step="adjust"]')).toContainText("Sanfter Start");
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
  await expect(card.getByRole("button", { name: "Sendet nichts" })).toBeVisible();
  await expect(card.getByText("Raum nicht erreichbar: Badezimmer.")).toBeVisible();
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
  await expect(card.getByText("Sendet nichts", { exact: true })).toBeVisible();
  await expect(card.getByText("Raum nicht erreichbar.")).toBeVisible();
  await expect(card.getByText("Heizplan würde")).toHaveCount(0);
  await card.getByRole("button", { name: "Vorlauf-Parameter ändern" }).click();
  const form = card.getByRole("form", { name: "Vorlauf-Parameter" });
  await expect(form.getByRole("combobox")).toHaveCount(0);
  for (const label of [
    "Feste Raumtemperatur der Heizkurve",
    "Krümmung der Heizkurve",
    "Absenkung höchstens",
  ])
    await expect(form.getByLabel(label)).toHaveCount(0);
  await form.getByLabel("Zuschlag je Kelvin").fill("12");
  await expect(form.getByRole("status")).toContainText("Jetzt: ");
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
  // x of an outdoor temperature: drawn 1:1, plot from 30 to 44 before the end, -10 to 20 °C
  const xOf = (t: number): number => box.x + 30 + ((t + 10) / 30) * (box.width - 74);
  const y = box.y + box.height / 2;
  if (info.project.name === "mobile") await page.touchscreen.tap(xOf(5.3), y);
  else await page.mouse.move(xOf(5.3), y);
  await expect(tip.locator("strong")).toHaveText("Außen 5 °C");
  await expect(tip.locator("div")).toHaveText([
    "0 K: 35,0 °C",
    "1 K: 45,0 °C",
    "jetzt 1,9 K: 54,0 °C",
    "2 K: 55,0 °C",
    "3 K: 60,0 °C · begrenzt",
  ]);
  // a dot on each line, none for 2 K
  await expect(preview.locator("circle.pdot")).toHaveCount(4);
  await expect(chart).toHaveCSS("touch-action", "pan-y");

  // the tooltip stays inside the plot, also in the middle and at the ends
  for (const t of [-10, 4, 5, 6, 20]) {
    await chart.dispatchEvent("pointerdown", { clientX: xOf(t), clientY: y });
    await expect(tip.locator("strong")).toHaveText(`Außen ${t} °C`.replace("-", "−"));
    const inside = await tip.boundingBox();
    expect(inside?.x).toBeGreaterThanOrEqual(box.x - 1);
    expect((inside?.x ?? 0) + (inside?.width ?? 0)).toBeLessThanOrEqual(box.x + box.width + 1);
    // under the preview, so it hides neither curves nor dots nor status
    const whole = await preview.boundingBox();
    expect(inside?.y).toBeGreaterThanOrEqual((whole?.y ?? 0) + (whole?.height ?? 0) - 1);
  }
  // held at the minimum, and following what is typed
  await expect(tip).toContainText("0 K: 30,0 °C · begrenzt");
  await card.getByRole("form").getByLabel("Vorlauf mindestens").fill("33");
  await expect(tip).toContainText("0 K: 33,0 °C · begrenzt");
  await card.getByRole("form").getByLabel("Zuschlag je Kelvin").fill("15");
  await expect(tip.locator("div.old")).toContainText("bisher: ");
  // a tap elsewhere closes
  await card.getByRole("heading", { name: /Steuerung/ }).click();
  await expect(tip).toHaveCount(0);
  await expect(preview.locator(".pguide, circle.pdot")).toHaveCount(0);

  await chart.focus();
  await expect(tip.locator("strong")).toHaveText("Außen 9 °C");
  await page.keyboard.press("ArrowRight");
  await expect(tip.locator("strong")).toHaveText("Außen 10 °C");
  await expect(chart).toHaveAttribute("aria-valuenow", "10");
  await expect(chart).toHaveAttribute("aria-valuetext", /^Außen 10 °C\. 0 K: .*bisher: /);
  await page.keyboard.press("Home");
  await expect(tip.locator("strong")).toHaveText("Außen −10 °C");
  await page.keyboard.press("Escape");
  await expect(tip).toHaveCount(0);
  await expect(chart).toHaveAttribute("aria-valuemin", "-10");
  await expect(chart).toHaveAttribute("aria-valuemax", "20");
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

const openChart = async (page: Page, scenario = "heat-source") => {
  await open(page, scenario);
  const card = page.locator("heizplan-heat-source-card");
  const chart = card.locator("svg.csvg");
  await expect(card.locator("path.hflow")).toHaveCount(1);
  await chart.scrollIntoViewIfNeeded();
  return { card, chart };
};

const noOverflow = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

/** The first and last time label of the curve. */
const span = async (card: Locator): Promise<string> => {
  const labels = await card.locator("svg.csvg text.cx").allTextContents();
  return `${labels[0] ?? ""}–${labels.at(-1) ?? ""}`;
};

test("the outdoor temperature has its own scale at the right", async ({ page }) => {
  const { card } = await openChart(page);
  await expect(card.locator("path.houtdoor")).toHaveCount(1);
  await expect(card.locator("text.cright").first()).toHaveText(/^\d°$/);
  const outdoor = card.getByRole("button", { name: "Außen", exact: true });
  await outdoor.click();
  await expect(card.locator("path.houtdoor")).toHaveCount(0);
  await expect(card.locator("text.cright")).toHaveCount(0);
  await outdoor.click();
  // alone: no labels at the left
  for (const name of ["Vorlauf", "Rücklauf", "Vorlauf der Steuerung", "Vorschlag", "Raumregler"])
    await card.getByRole("button", { name, exact: true }).click();
  await expect(card.locator("text.cright").first()).toBeVisible();
  await expect(card.locator("text.cy:not(.cright)")).toHaveCount(0);
});

test("lines are hidden through the legend, and stay hidden", async ({ page }) => {
  const { card, chart } = await openChart(page);
  const toggle = card.getByRole("button", { name: "Rücklauf", exact: true });
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toHaveCSS("text-decoration-line", "none");
  expect((await toggle.boundingBox())?.height).toBeGreaterThanOrEqual(32);
  await toggle.click();
  await card.getByRole("button", { name: "Brenner an", exact: true }).click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(card.locator("path.hreturn")).toHaveCount(0);
  await expect(card.locator("rect.hflame")).toHaveCount(0);
  await chart.focus();
  const box = await chart.boundingBox();
  if (!box) throw new Error("no chart");
  await chart.dispatchEvent("pointermove", {
    clientX: box.x + box.width / 2,
    clientY: box.y + 40,
    pointerType: "mouse",
  });
  await expect(card.getByRole("tooltip")).toContainText("Vorlauf");
  await expect(card.getByRole("tooltip")).not.toContainText(/Rücklauf|Brenner/);

  await page.reload();
  await expect(card.locator("path.hflow")).toHaveCount(1);
  await expect(card.locator("path.hreturn")).toHaveCount(0);
  await expect(toggle).toHaveAttribute("aria-pressed", "false");

  // all hidden: the time axis only
  const on = card.locator(".legend button[aria-pressed=true]");
  while (await on.count()) await on.first().click();
  await expect(card.locator(".legend button[aria-pressed=true]")).toHaveCount(0);
  await expect(card.locator("svg.csvg path")).toHaveCount(0);
  await expect(card.locator("text.cy")).toHaveCount(0);
  await expect(card.locator("text.cx").first()).toBeVisible();
  await expect(chart).toHaveAttribute("aria-label", /alle Linien ausgeblendet/);
});

test("six ranges, also on a card 320 px wide", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const { card, chart } = await openChart(page);
  const ranges = card.getByRole("group", { name: "Zeitraum des Verlaufs" }).getByRole("button");
  await expect(ranges).toHaveText(["1 h", "2 h", "4 h", "8 h", "12 h", "24 h"]);
  const boxes = await Promise.all((await ranges.all()).map((b) => b.boundingBox()));
  expect(new Set(boxes.map((b) => b?.y)).size).toBe(1);
  expect((boxes.at(-1)?.x ?? 0) + (boxes.at(-1)?.width ?? 0)).toBeLessThanOrEqual(320);
  for (const [name, label] of [
    ["1 h", "der letzten Stunde"],
    ["2 h", "letzten 2 Stunden"],
    ["8 h", "letzten 8 Stunden"],
    ["24 h", "letzten 24 Stunden"],
  ] as const) {
    await card.getByRole("button", { name, exact: true }).click();
    await expect(chart).toHaveAttribute("aria-label", new RegExp(label));
    expect(await noOverflow(page)).toBe(true);
    // the labels do not run into each other
    const labels = await Promise.all(
      (await card.locator("text.cx").all()).map((t) => t.boundingBox()),
    );
    expect(labels.length).toBeGreaterThan(2);
    labels.slice(1).forEach((b, i) => {
      expect(b?.x).toBeGreaterThan((labels[i]?.x ?? 0) + (labels[i]?.width ?? 0));
    });
  }
});

test("the buttons zoom and move the window, also with the keyboard", async ({ page }) => {
  const { card, chart } = await openChart(page);
  const tool = (name: string) => card.getByRole("button", { name, exact: true });
  await expect(tool("Zoom zurücksetzen")).toHaveCount(0);
  await tool("Vergrößern").press("Enter");
  // the window ended at now and still does
  await expect(chart).toHaveAttribute("aria-label", /Ausschnitt 08:30 bis 10:30/);
  await expect(tool("Später")).toHaveAttribute("aria-disabled", "true");
  await tool("Früher").press("Enter");
  await expect(chart).toHaveAttribute("aria-label", /Ausschnitt 07:30 bis 09:30/);
  await tool("Später").press("Enter");
  await expect(chart).toHaveAttribute("aria-label", /Ausschnitt 08:30 bis 10:30/);
  for (let i = 0; i < 5; i++) await tool("Vergrößern").press("Enter");
  await expect(chart).toHaveAttribute("aria-label", /Ausschnitt 10:20 bis 10:30/);
  await expect(tool("Vergrößern")).toHaveAttribute("aria-disabled", "true");
  await tool("Verkleinern").press("Enter");
  await expect(chart).toHaveAttribute("aria-label", /Ausschnitt 10:10 bis 10:30/);
  // zoomed out completely: the button is gone, the keyboard stays in the toolbar
  for (let i = 0; i < 4; i++) await tool("Verkleinern").press("Enter");
  await expect(chart).not.toHaveAttribute("aria-label", /Ausschnitt/);
  await expect(tool("Vergrößern")).toBeFocused();
  await tool("Vergrößern").press("Enter");
  await tool("Zoom zurücksetzen").press("Enter");
  await expect(chart).not.toHaveAttribute("aria-label", /Ausschnitt/);
  await expect(tool("Vergrößern")).toBeFocused();
  // another range starts unzoomed
  await tool("Vergrößern").click();
  await tool("8 h").click();
  await expect(chart).toHaveAttribute("aria-label", /letzten 8 Stunden: /);
});

test("dragging with the mouse selects a section, a double click resets", async ({
  page,
  hasTouch,
}) => {
  test.skip(hasTouch, "mouse");
  const { card, chart } = await openChart(page);
  const box = await chart.boundingBox();
  if (!box) throw new Error("no chart");
  const y = box.y + 80;
  const full = await span(card);
  // a click and a short drag do nothing
  await page.mouse.click(box.x + 100, y);
  await page.mouse.move(box.x + 100, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 105, y);
  await page.mouse.up();
  expect(await span(card)).toBe(full);

  await page.mouse.move(box.x + box.width * 0.3, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.6, y, { steps: 4 });
  await expect(card.locator("rect.hsel")).toHaveCount(1);
  await page.mouse.up();
  await expect(card.locator("rect.hsel")).toHaveCount(0);
  await expect(chart).toHaveAttribute("aria-label", /Ausschnitt 07:\d\d bis 0[89]:\d\d/);
  await expect(card.getByRole("button", { name: "Zoom zurücksetzen" })).toBeVisible();
  await chart.dblclick();
  await expect(chart).not.toHaveAttribute("aria-label", /Ausschnitt/);

  // the plain wheel scrolls the page, with Ctrl it zooms
  await page.mouse.move(box.x + box.width / 2, y);
  const top = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 100);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(top);
  await expect(chart).not.toHaveAttribute("aria-label", /Ausschnitt/);
  await chart.dispatchEvent("wheel", {
    ctrlKey: true,
    deltaY: -100,
    clientX: box.x + box.width / 2,
  });
  await expect(chart).toHaveAttribute("aria-label", /Ausschnitt/);
});

test("two fingers zoom and pan, one finger shows the values", async ({ page, hasTouch }) => {
  test.skip(!hasTouch, "touch");
  const { card, chart } = await openChart(page);
  await expect(chart).toHaveCSS("touch-action", "pan-y");
  const box = await chart.boundingBox();
  if (!box) throw new Error("no chart");
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: string, ...shares: number[]) =>
    cdp.send("Input.dispatchTouchEvent", {
      type: type as "touchStart",
      touchPoints: shares.map((share, id) => ({
        id,
        x: box.x + box.width * share,
        y: box.y + 80,
      })),
    });
  await touch("touchStart", 0.4);
  await expect(card.getByRole("tooltip")).toBeVisible();
  await touch("touchStart", 0.4, 0.6);
  await expect(card.getByRole("tooltip")).toHaveCount(0);
  for (const step of [0.05, 0.1, 0.2]) await touch("touchMove", 0.4 - step, 0.6 + step);
  await expect(chart).toHaveAttribute("aria-label", /Ausschnitt/);
  const zoomed = await chart.getAttribute("aria-label");
  // both to the right: earlier times come into view
  for (const step of [0.05, 0.1]) await touch("touchMove", 0.2 + step, 0.8 + step);
  await expect(chart).not.toHaveAttribute("aria-label", zoomed ?? "");
  await touch("touchEnd");
  await expect(card.getByRole("tooltip")).toHaveCount(0);
  // two quick taps read two values and keep the zoom
  for (const share of [0.4, 0.43]) {
    await touch("touchStart", share);
    await touch("touchEnd");
  }
  await expect(chart).toHaveAttribute("aria-label", /Ausschnitt/);
});

test("a drag whose end went unnoticed is over", async ({ page, hasTouch }) => {
  test.skip(hasTouch, "mouse");
  const { card, chart } = await openChart(page);
  const box = await chart.boundingBox();
  if (!box) throw new Error("no chart");
  const fire = (type: string, share: number, buttons: number) =>
    chart.dispatchEvent(type, {
      pointerId: 1,
      pointerType: "mouse",
      button: 0,
      buttons,
      clientX: box.x + box.width * share,
      clientY: box.y + 80,
    });
  await fire("pointerdown", 0.3, 1);
  await fire("pointermove", 0.5, 1);
  await expect(card.locator(".hsel")).toHaveCount(1);
  await fire("pointermove", 0.6, 0);
  await expect(card.locator(".hsel")).toHaveCount(0);
});

test("a zoomed window stays at its times when new data arrives", async ({ page }) => {
  const { card, chart } = await openChart(page);
  await card.getByRole("button", { name: "Vergrößern" }).click();
  await expect(chart).toHaveAttribute("aria-label", /Ausschnitt 08:30 bis 10:30/);
  await page.clock.setFixedTime(new Date(NOW.getTime() + 10 * 60000));
  await card.evaluate((el) => {
    (el as unknown as { requestUpdate(): void }).requestUpdate();
  });
  await expect(card.getByRole("button", { name: "Später" })).toHaveAttribute(
    "aria-disabled",
    "false",
  );
  await expect(chart).toHaveAttribute("aria-label", /Ausschnitt 08:30 bis 10:30/);
});

test("without the outdoor sensor of an older backend the curve is as before", async ({ page }) => {
  const { card } = await openChart(page, "heat-source-old");
  await expect(card.getByRole("button", { name: "Außen" })).toHaveCount(0);
  await expect(card.locator("path.houtdoor")).toHaveCount(0);
  await expect(card.locator("text.cright")).toHaveCount(0);
  await expect(card.getByRole("button", { name: "Vorlauf", exact: true })).toBeVisible();
});

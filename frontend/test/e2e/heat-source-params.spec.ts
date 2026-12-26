// The dialog that changes settings stored in the boiler (desktop and mobile).
import { expect, test, type Page } from "@playwright/test";

const NOW = new Date("2026-12-10T10:30:00+01:00");

async function open(page: Page, scenario = "params"): Promise<void> {
  await page.clock.setFixedTime(NOW);
  await page.addInitScript(() => {
    localStorage.setItem("heizplan-heat-sections", '{"device":true}');
  });
  await page.goto(`/frontend/test/e2e/index.html?s=${scenario}&card=heat-source-card`);
  await expect(card(page).getByText("Verbunden")).toBeVisible();
}

const card = (page: Page) => page.locator("heizplan-heat-source-card");
const opener = (page: Page) => card(page).getByRole("button", { name: "Thermenwerte ändern" });
const confirm = (page: Page) => card(page).getByRole("dialog", { name: "Bitte bestätigen" });
const WRITE = "In die Therme schreiben";

async function dialog(page: Page) {
  await opener(page).click();
  return card(page).getByRole("dialog", { name: "Thermenwerte ändern" });
}

interface Hass {
  calls: { type?: string }[];
  writeDelay: number;
  failWrites: boolean;
  change(mutate: (state: { heat_source: { boiler_params: object[] } }) => void): void;
}

const set = (page: Page, changes: Partial<Hass>): Promise<void> =>
  page.evaluate((c) => {
    Object.assign((window as unknown as { hass: Hass }).hass, c);
  }, changes);

/** The messages that write to the boiler. */
const writes = (page: Page): Promise<object[]> =>
  page.evaluate(() =>
    (window as unknown as { hass: Hass }).hass.calls.filter(
      (c) => c.type === "heizplan/set_boiler_parameter",
    ),
  );

const message = (parameter: string, value: number | string, expected: number | string) => ({
  type: "heizplan/set_boiler_parameter",
  parameter,
  value,
  expected,
});

test("a value is written only after the confirmation, once", async ({ page }) => {
  await open(page);
  const form = await dialog(page);
  await expect(form.getByText("Heizplan ändert sie nie von selbst.")).toBeVisible();
  const input = form.getByLabel("Pumpennachlauf (d.01), neuer Wert in min");
  const change = form.getByRole("button", { name: "Pumpennachlauf (d.01) ändern" });
  await expect(input).toHaveValue("5");
  await expect(change).toBeDisabled();
  await input.fill("61");
  await expect(change).toBeDisabled();
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await input.fill("15");
  // neither Enter nor leaving the field sends or asks
  await input.press("Enter");
  await input.press("Tab");
  await expect(confirm(page)).toHaveCount(0);
  expect(await writes(page)).toEqual([]);

  await change.click();
  await expect(confirm(page)).toContainText(
    "Pumpennachlauf (d.01) in der Therme von 5 min auf 15 min ändern?",
  );
  // the focus is on "Abbrechen": Enter does not write
  await page.keyboard.press("Enter");
  await expect(confirm(page)).toHaveCount(0);
  await expect(input).toHaveValue("15");
  await change.click();
  await page.keyboard.press("Escape");
  await expect(form).toBeVisible();
  expect(await writes(page)).toEqual([]);

  await change.click();
  await confirm(page).getByRole("button", { name: WRITE }).click();
  await expect(form.getByRole("status").filter({ hasText: "Übernommen: 15 min" })).toBeVisible();
  await expect(form.getByText("Ursprünglich 5 min")).toBeVisible();
  await expect(input).toHaveValue("15");
  expect(await writes(page)).toEqual([message("postrun", 15, 5)]);
});

test("a double click does not confirm the question it opens", async ({ page }) => {
  await open(page);
  const form = await dialog(page);
  await form.getByLabel("Sperrzeit (d.02), neuer Wert in min").fill("30");
  const box = await form.getByRole("button", { name: "Sperrzeit (d.02) ändern" }).boundingBox();
  if (!box) throw new Error("no button");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height - 3);
  // wherever the second click lands: the question cannot be confirmed yet
  await expect(confirm(page).getByRole("button", { name: WRITE })).toBeDisabled();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height - 3);
  expect(await writes(page)).toEqual([]);
});

test("a question left open is gone when the card comes back", async ({ page }) => {
  await open(page);
  const form = await dialog(page);
  await form.getByLabel("Pumpennachlauf (d.01), neuer Wert in min").fill("15");
  await form.getByRole("button", { name: "Pumpennachlauf (d.01) ändern" }).click();
  await expect(confirm(page)).toBeVisible();
  await card(page).evaluate(async (el) => {
    const parent = el.parentElement;
    el.remove();
    await new Promise((resolve) => setTimeout(resolve, 50));
    parent?.append(el);
  });
  await expect(page.getByRole("button", { name: "Thermenwerte ändern" })).toBeVisible();
  await expect(card(page).getByRole("dialog")).toHaveCount(0);
  expect(await writes(page)).toEqual([]);
});

test("locked while writing, the dialog may be closed and reopened", async ({ page }) => {
  await open(page);
  await set(page, { writeDelay: 3000 });
  const form = await dialog(page);
  await form.getByLabel("Betriebsart der Pumpe (d.18), neuer Wert").selectOption("permanent");
  expect(await writes(page)).toEqual([]);
  await form.getByRole("button", { name: "Betriebsart der Pumpe (d.18) ändern" }).click();
  await confirm(page).getByRole("button", { name: WRITE }).click();
  const waiting = form.getByText("Wird geschrieben und zurückgelesen …");
  await expect(waiting).toBeVisible();
  for (const control of await form.locator("input, select, .edit button, .reset").all())
    await expect(control).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(card(page).getByRole("dialog")).toHaveCount(0);
  await dialog(page);
  await expect(waiting).toBeVisible();
  await expect(form.getByText("Übernommen: Dauerlauf")).toBeVisible();
  expect(await writes(page)).toEqual([message("pump_mode", "permanent", "post_run")]);
});

test("an error stays in the row and nothing is tried again", async ({ page }) => {
  await open(page);
  await set(page, { failWrites: true });
  const form = await dialog(page);
  const input = form.getByLabel("Teillast (d.00), neuer Wert in kW");
  await input.fill("8");
  await form.getByRole("button", { name: "Teillast (d.00) ändern" }).click();
  await confirm(page).getByRole("button", { name: WRITE }).click();
  await expect(form.getByRole("status").filter({ hasText: "Fehlgeschlagen" })).toHaveText(
    "Fehlgeschlagen: Die Therme hat den Wert nicht übernommen, es gilt weiter 5.",
  );
  await expect(input).toHaveValue("8");
  expect(await writes(page)).toEqual([message("partload_kw", 8, 10)]);
});

test("offline: nothing is sent, not even later", async ({ page }) => {
  await open(page);
  const form = await dialog(page);
  await form.getByLabel("Pumpennachlauf (d.01), neuer Wert in min").fill("15");
  await form.getByRole("button", { name: "Pumpennachlauf (d.01) ändern" }).click();
  await page.evaluate(() => {
    (window as unknown as { hass: { disconnect(): void } }).hass.disconnect();
  });
  await confirm(page).getByRole("button", { name: WRITE }).click();
  await expect(form.getByText("Es wurde nichts gesendet.")).toBeVisible();
  expect(await writes(page)).toEqual([]);
});

test("back to the original after the confirmation", async ({ page }) => {
  await open(page);
  const form = await dialog(page);
  const reset = form.getByRole("button", { name: "Sperrzeit (d.02) zurücksetzen auf 15 min" });
  await reset.click();
  await confirm(page).getByRole("button", { name: "Abbrechen" }).click();
  expect(await writes(page)).toEqual([]);
  await reset.click();
  await expect(confirm(page)).toContainText("von 20 min auf 15 min ändern?");
  await confirm(page).getByRole("button", { name: WRITE }).click();
  await expect(form.getByText("Übernommen: 15 min")).toBeVisible();
  await expect(reset).toHaveCount(0);
  expect(await writes(page)).toEqual([message("block_time", 15, 20)]);
});

test("a change from outside: the value follows, the typed input stays", async ({ page }) => {
  await open(page);
  const form = await dialog(page);
  const input = form.getByLabel("Pumpennachlauf (d.01), neuer Wert in min");
  const untouched = form.getByLabel("Sperrzeit (d.02), neuer Wert in min");
  await input.fill("15");
  await page.evaluate(() => {
    (window as unknown as { hass: Hass }).hass.change((state) => {
      state.heat_source = {
        ...state.heat_source,
        boiler_params: state.heat_source.boiler_params.map((p, i) =>
          i < 2 ? { ...p, value: 7 } : p,
        ),
      };
    });
  });
  await expect(untouched).toHaveValue("7");
  await expect(input).toHaveValue("15");
  await form.getByRole("button", { name: "Pumpennachlauf (d.01) ändern" }).click();
  await expect(confirm(page)).toContainText("von 7 min auf 15 min");
  await confirm(page).getByRole("button", { name: WRITE }).click();
  await expect(form.getByText("Übernommen: 15 min")).toBeVisible();
  expect(await writes(page)).toEqual([message("postrun", 15, 7)]);
});

test("by keyboard, with the explanation", async ({ page }) => {
  await open(page);
  await opener(page).focus();
  await page.keyboard.press("Enter");
  const form = card(page).getByRole("dialog", { name: "Thermenwerte ändern" });
  await form.getByRole("button", { name: "Erklärung: Teillast (d.00)" }).press("Enter");
  await expect(form.getByText("nur verringern")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(form.getByText("nur verringern")).toBeHidden();
  await expect(form).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(card(page).getByRole("dialog")).toHaveCount(0);
  await expect(opener(page)).toBeFocused();
});

test("without administrator rights: no button", async ({ page }) => {
  await open(page, "params-user");
  await expect(card(page).getByText("ändert diese Einstellungen nie von selbst")).toBeVisible();
  await expect(opener(page)).toHaveCount(0);
});

test("an older backend: no button", async ({ page }) => {
  await open(page, "heat-source");
  await expect(card(page).getByText("Nur gelesen")).toBeVisible();
  await expect(opener(page)).toHaveCount(0);
});

for (const font of ["", "DejaVu Sans"]) {
  test(`fits 320 px ${font}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page);
    if (font)
      await page.evaluate((family) => {
        const root = document.querySelector("heizplan-heat-source-card")?.shadowRoot;
        const params = root?.querySelector("heizplan-boiler-params")?.shadowRoot;
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(`* { font-family: "${family}" !important; }`);
        params?.adoptedStyleSheets.push(sheet);
      }, font);
    const form = await dialog(page);
    await form.getByLabel("Teillast (d.00), neuer Wert in kW").fill("8");
    expect(await form.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true);
    await form.getByRole("button", { name: "Teillast (d.00) ändern" }).click();
    await confirm(page).getByRole("button", { name: WRITE }).click();
    await expect(form.getByText("Übernommen: 8 kW")).toBeVisible();
    expect(await form.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true);
  });
}

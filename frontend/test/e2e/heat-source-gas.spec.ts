// The gas consumption on the card of the boiler and its dialog (desktop and mobile).
import { expect, test, type Page } from "@playwright/test";

const NOW = new Date("2026-12-10T10:30:00+01:00");

async function open(page: Page, scenario: string): Promise<void> {
  await page.clock.setFixedTime(NOW);
  await page.goto(`/frontend/test/e2e/index.html?s=${scenario}&card=heat-source-card`);
}

const card = (page: Page) => page.locator("heizplan-heat-source-card");
const section = (page: Page) => page.locator("heizplan-gas");

/** Data of the gas actions called so far. */
const gasCalls = (page: Page): Promise<object[]> =>
  page.evaluate(() =>
    (window as unknown as { hass: { calls: { service?: string }[] } }).hass.calls.filter((c) =>
      c.service?.includes("gas"),
    ),
  );

const fits = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

async function dialog(page: Page) {
  await section(page).getByRole("button", { name: "Zählerstand eintragen" }).click();
  return card(page).getByRole("dialog", { name: "Zählerstand eintragen" });
}

test("calibrated: volumes, energy, accuracy and the expected meter", async ({ page }) => {
  await open(page, "gas");
  const gas = section(page);
  await expect(gas.getByText("2,3 m³")).toBeVisible();
  await expect(gas.getByText("24 kWh")).toBeVisible();
  await expect(gas.getByText("Letzte 7 Tage")).toBeVisible();
  await expect(gas.getByText("Geschätzt, Genauigkeit ± 6 %")).toBeVisible();
  await expect(gas.getByText("Gaszähler müsste jetzt etwa 1.235 m³ zeigen")).toBeVisible();
  await card(page).getByRole("button", { name: "Erklärung: Geschätzter Gasverbrauch" }).click();
  await expect(card(page).getByText("Hängt noch ein anderes Gasgerät")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 700 });
  expect(await fits(page)).toBe(true);
});

test("not calibrated: says what is missing", async ({ page }) => {
  await open(page, "gas-new");
  await expect(section(page).getByText("in ein paar Tagen einen zweiten")).toBeVisible();
  await expect(section(page).locator("dl")).toHaveCount(0);
  await open(page, "gas-one");
  await expect(section(page).getByText("Noch eine Ablesung nötig")).toBeVisible();
});

test("counters not read: says so and keeps what was counted", async ({ page }) => {
  await open(page, "gas-stale");
  await expect(section(page).getByText("werden gerade nicht gelesen")).toBeVisible();
  await expect(section(page).getByText("3 erfasste Tage")).toBeVisible();
  await expect(section(page).getByText("Gaszähler müsste")).toHaveCount(0);
});

test("a reading is entered", async ({ page }) => {
  await open(page, "gas");
  const form = await dialog(page);
  const value = form.getByLabel("Zählerstand (m³)");
  await expect(value).toBeFocused();
  await expect(form.getByText("Der Brenner läuft gerade")).toBeVisible();
  await value.fill("1.234");
  await value.press("Enter");
  await expect(form.getByRole("alert")).toContainText("nicht eindeutig");
  expect(await gasCalls(page)).toEqual([]);
  await value.fill("1.234,567");
  await form.getByRole("button", { name: "Eintragen", exact: true }).click();
  await expect(card(page).getByRole("dialog")).toHaveCount(0);
  expect(await gasCalls(page)).toEqual([
    { domain: "heizplan", service: "add_gas_reading", data: { value: 1234.567 } },
  ]);
  await expect(section(page).getByRole("button", { name: "Zählerstand eintragen" })).toBeFocused();
});

test("an earlier reading is sent as wall-clock time, without asking", async ({ page }) => {
  await open(page, "gas");
  const form = await dialog(page);
  await form.getByLabel("früher").check();
  await form.getByLabel("Zählerstand (m³)").fill("1220,5");
  await form.getByRole("button", { name: "Eintragen", exact: true }).click();
  await expect(form.getByRole("alert")).toContainText("Datum und Uhrzeit");
  await form.getByLabel("Datum und Uhrzeit der Ablesung").fill("2026-11-01T08:00");
  await form.getByRole("button", { name: "Eintragen", exact: true }).click();
  await expect(form.getByRole("alert")).toContainText("letzten 14 Tage");
  await form.getByLabel("Datum und Uhrzeit der Ablesung").fill("2026-12-09T08:00");
  await form.getByRole("button", { name: "Eintragen", exact: true }).click();
  await expect(card(page).getByRole("dialog")).toHaveCount(0);
  expect(await gasCalls(page)).toEqual([
    {
      domain: "heizplan",
      service: "add_gas_reading",
      data: { value: 1220.5, at: "2026-12-09T08:00" },
    },
  ]);
});

test("while a reading is being entered the form is locked", async ({ page }) => {
  await open(page, "gas");
  await expect(section(page)).toBeVisible();
  await page.evaluate(() => {
    const { hass } = window as unknown as {
      hass: { callService: (...args: unknown[]) => Promise<unknown> };
    };
    const call = hass.callService.bind(hass);
    hass.callService = async (...args) => {
      await new Promise<void>((resolve) => {
        (window as unknown as { release: () => void }).release = resolve;
      });
      return call(...args);
    };
  });
  const form = await dialog(page);
  await form.getByLabel("Zählerstand (m³)").fill("1234,6");
  await form.getByRole("button", { name: "Eintragen", exact: true }).click();
  await expect(form.getByRole("button", { name: "Wird eingetragen" })).toBeDisabled();
  await expect(form.getByLabel("Zählerstand (m³)")).toBeDisabled();
  await expect(form.getByLabel("früher")).toBeDisabled();
  await page.evaluate(() => {
    (window as unknown as { release: () => void }).release();
  });
  await expect(card(page).getByRole("dialog")).toHaveCount(0);
});

test("an unexpected value is confirmed first", async ({ page }) => {
  await open(page, "gas");
  const form = await dialog(page);
  await form.getByLabel("Zählerstand (m³)").fill("1300");
  await form.getByRole("button", { name: "Eintragen", exact: true }).click();
  const question = card(page).getByRole("dialog", { name: "Bitte bestätigen" });
  await expect(question).toContainText("Erwartet waren etwa 1.234,6 m³");
  await question.getByRole("button", { name: "Abbrechen" }).click();
  await expect(form.getByLabel("Zählerstand (m³)")).toHaveValue("1300");
  expect(await gasCalls(page)).toEqual([]);
  await form.getByRole("button", { name: "Eintragen", exact: true }).click();
  await question.getByRole("button", { name: "Trotzdem eintragen" }).click();
  await expect(card(page).getByRole("dialog")).toHaveCount(0);
  expect(await gasCalls(page)).toHaveLength(1);
});

test("an error of the integration stays in the form", async ({ page }) => {
  await open(page, "gas");
  const form = await dialog(page);
  await page.evaluate(() => {
    (window as unknown as { hass: { failWrites: boolean } }).hass.failWrites = true;
  });
  await form.getByLabel("Zählerstand (m³)").fill("1235");
  await form.getByRole("button", { name: "Eintragen", exact: true }).click();
  await expect(form.getByRole("alert")).toHaveText("Fehlgeschlagen: Schreiben abgelehnt");
  await expect(form.getByLabel("Zählerstand (m³)")).toHaveValue("1235");
  await page.keyboard.press("Escape");
  await expect(card(page).getByRole("dialog")).toHaveCount(0);
});

test("readings are listed and deleted after asking", async ({ page }) => {
  await open(page, "gas");
  const form = await dialog(page);
  const rows = form.getByRole("listitem");
  await expect(rows).toHaveCount(5);
  await expect(rows.first()).toContainText("08.12.2026, 07:45");
  await form.getByRole("button", { name: "alle anzeigen (6)" }).click();
  await expect(rows).toHaveCount(6);
  await form.getByRole("button", { name: "Ablesung vom 08.12.2026, 07:45 löschen" }).click();
  const question = card(page).getByRole("dialog", { name: "Bitte bestätigen" });
  await question.getByRole("button", { name: "Löschen" }).click();
  await expect(rows).toHaveCount(5);
  await expect(form).toBeVisible();
  await expect(form.getByRole("heading", { name: "Ablesungen" })).toBeFocused();
  expect(await gasCalls(page)).toEqual([
    {
      domain: "heizplan",
      service: "remove_gas_reading",
      data: { at: "2026-12-08T06:45:00+00:00" },
    },
  ]);
});

test("the energy content is saved", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page, "gas");
  const form = await dialog(page);
  const energy = form.getByLabel("Energiegehalt (kWh/m³)");
  await expect(energy).toHaveValue("10,5");
  await energy.fill("20");
  await energy.press("Enter");
  await expect(form.getByRole("alert")).toContainText("zwischen 7 und 13");
  await energy.fill("11,2");
  await energy.press("Enter");
  await expect(form.getByRole("status").filter({ hasText: "Gespeichert." })).toBeVisible();
  expect(await gasCalls(page)).toEqual([
    { domain: "heizplan", service: "set_gas_energy", data: { energy: 11.2 } },
  ]);
  expect(await form.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true);
});

test("without administrator rights: values only", async ({ page }) => {
  await open(page, "gas-user");
  await expect(section(page).getByText("Heute")).toBeVisible();
  await expect(section(page).getByRole("button", { name: "Zählerstand eintragen" })).toHaveCount(0);
});

test("an older backend without gas: no section", async ({ page }) => {
  await open(page, "heat-source");
  await expect(card(page).getByText("Verbunden")).toBeVisible();
  await expect(card(page).getByText("Gasverbrauch")).toHaveCount(0);
});

test("the dialog closes when the view is left", async ({ page }) => {
  await open(page, "gas");
  const button = section(page).getByRole("button", { name: "Zählerstand eintragen" });
  await button.click();
  await expect(section(page).locator("dialog.formdialog")).toBeVisible();
  await section(page).evaluate((gas) => {
    const parent = gas.parentNode;
    gas.remove();
    parent?.appendChild(gas);
  });
  await expect(section(page).locator("dialog.formdialog[open]")).toHaveCount(0);
  await button.click();
  await expect(section(page).locator("dialog.formdialog:modal")).toBeVisible();
});

import { expect, test, type Page } from "@playwright/test";

const PAGE = "/frontend/test/e2e/index.html";
// Thursday, 10 Dec 2026, 10:30 in Berlin
const NOW = new Date("2026-12-10T10:30:00+01:00");

async function open(page: Page): Promise<void> {
  await page.clock.setFixedTime(NOW);
  await page.goto(PAGE);
  await expect(page.locator("heizplan-card .room")).toHaveCount(3);
}

const noHorizontalScroll = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test("overview: rooms, status and timeline", async ({ page }, info) => {
  await open(page);
  const card = page.locator("heizplan-card");
  await expect(card.locator(".h1")).toHaveText("Heizplan");
  await expect(card.getByRole("switch", { name: "Heizplan aktiv" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(card.getByRole("button", { name: "Abwesend" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(card.locator(".room .name").first()).toContainText("Arbeitszimmer");
  // boost until 10:00 UTC = 11:00 in Berlin
  await expect(card.getByText("🚀 Boost bis 11:00")).toBeVisible();
  await expect(card.getByText("pausiert")).toBeVisible();
  await expect(card.getByText("🪟 Fenster offen")).toBeVisible();
  // Wohnzimmer: 08:30–16:30 18 °C is the active segment
  const wohnzimmer = card.locator('[data-room="climate.wohnzimmer"]');
  await expect(wohnzimmer.locator(".curpill")).toHaveText("18,0°");
  await expect(wohnzimmer.locator(".seg.cur")).toHaveCount(1);
  expect(await noHorizontalScroll(page)).toBe(true);
  await page.screenshot({ path: info.outputPath("overview.png"), fullPage: true });
});

test("week view, day editor and saving", async ({ page }, info) => {
  await open(page);
  const room = page.locator('[data-room="climate.wohnzimmer"]');
  await room.locator(".name").click();
  await expect(room.locator(".row:not(.ruler)")).toHaveCount(7);
  await expect(room.getByText("Heizdauer heute")).toBeVisible();
  await expect(room.locator(".gl")).toHaveCount(7 * 7);
  // Christmas Eve is outside this week: holiday 25.12. too
  await room.locator(".row.today").click();
  await expect(room.locator(".editor")).toBeVisible();
  await room.locator(".editor").getByRole("button", { name: "wärmer" }).first().click();
  await expect(room.getByText("ungespeichert")).toBeVisible();
  expect(await noHorizontalScroll(page)).toBe(true);
  await page.screenshot({ path: info.outputPath("week-editor.png"), fullPage: true });
  await room.getByRole("button", { name: "Speichern" }).click();
  await expect(room.getByText("ungespeichert")).toHaveCount(0);
  const calls = await page.evaluate(
    () => (window as unknown as { hass: { calls: unknown[] } }).hass.calls,
  );
  expect(calls).toContainEqual(
    expect.objectContaining({ domain: "heizplan", service: "set_plan" }),
  );
});

test("exception for today", async ({ page }) => {
  await open(page);
  const room = page.locator('[data-room="climate.wohnzimmer"]');
  await room.locator(".name").click();
  await room.getByRole("button", { name: "Nur heute anpassen" }).click();
  await expect(room.locator(".editor.ex")).toBeVisible();
  await expect(room.getByText("Gilt nur am Donnerstag, 10.12.")).toBeVisible();
});

test("absences and settings", async ({ page }, info) => {
  await open(page);
  const card = page.locator("heizplan-card");
  await card.getByRole("button", { name: "Abwesenheit planen" }).click();
  await expect(card.getByText("Skiurlaub")).toBeVisible();
  await card.getByRole("button", { name: "Bearbeiten" }).click();
  await expect(card.getByText("Abwesenheit bearbeiten")).toBeVisible();
  await card.getByRole("button", { name: "Einstellungen" }).click();
  await expect(card.getByText("Manuelle Änderungen")).toBeVisible();
  // holiday names from the calendar
  const holidays = card.getByRole("button", { name: /^Feiertage/ });
  if ((await holidays.getAttribute("aria-expanded")) === "false") await holidays.click();
  await expect(card.getByText(/1\. Weihnachtstag/)).toBeVisible();
  // groups start closed on narrow cards
  const backup = card.getByRole("button", { name: /^Sicherung/ });
  if ((await backup.getAttribute("aria-expanded")) === "false") await backup.click();
  await expect(card.getByText("Automatisch in Datei sichern")).toBeVisible();
  // no File notify entity yet: set-up guide with the path, "Jetzt sichern" waits for a target
  await expect(card.getByText("Noch keine Sicherungsdatei eingerichtet.")).toBeVisible();
  await expect(card.getByText("/config/heizplan_backup/heizplan_sicherung.log")).toBeVisible();
  await expect(card.getByRole("button", { name: "Jetzt sichern" })).toBeDisabled();
  expect(await noHorizontalScroll(page)).toBe(true);
  await page.screenshot({ path: info.outputPath("absences-settings.png"), fullPage: true });
});

test("renders only when a shown entity changes", async ({ page }) => {
  await open(page);
  const renders = (): Promise<number> =>
    page.evaluate(() => {
      const w = window as unknown as {
        hass: { states: Record<string, unknown> };
        card: HTMLElement & { hass: unknown; updateComplete: Promise<boolean> };
        renders?: number;
      };
      return w.renders ?? 0;
    });
  await page.evaluate(() => {
    const w = window as unknown as {
      card: { updated: () => void };
      renders: number;
    };
    w.renders = 0;
    const original = w.card.updated.bind(w.card);
    w.card.updated = () => {
      w.renders += 1;
      original();
    };
  });
  const setState = (entityId: string, state: string): Promise<void> =>
    page.evaluate(
      async ([id, value]) => {
        const w = window as unknown as {
          hass: { states: Record<string, { state: string } | undefined> };
          card: HTMLElement & { hass: unknown; updateComplete: Promise<boolean> };
        };
        const old = w.hass.states[id] ?? { entity_id: id, attributes: {} };
        w.hass = { ...w.hass, states: { ...w.hass.states, [id]: { ...old, state: value } } };
        w.card.hass = w.hass;
        await w.card.updateComplete;
      },
      [entityId, state] as const,
    );
  await setState("light.flur", "on");
  expect(await renders()).toBe(0);
  await setState("climate.bad", "unavailable");
  expect(await renders()).toBe(1);
});

test("import keeps the settings when asked to", async ({ page }) => {
  await open(page);
  const card = page.locator("heizplan-card");
  await card.getByRole("button", { name: "Einstellungen" }).click();
  const backup = card.getByRole("button", { name: /^Sicherung/ });
  if ((await backup.getAttribute("aria-expanded")) === "false") await backup.click();
  await card.getByText("Text einfügen statt Datei").click();
  const exported = { version: 1, minor_version: 5, data: { rooms: { "climate.bad": {} } } };
  await card.locator("textarea.paste").fill(JSON.stringify(exported));
  await card.getByRole("button", { name: "Prüfen" }).click();
  await expect(card.getByText("1 Pläne")).toBeVisible();
  const toggle = card.getByRole("switch", { name: "Einstellungen ebenfalls übernehmen" });
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await toggle.click();
  await card.getByRole("button", { name: "Wiederherstellen" }).click();
  await expect(card.getByText("1 Pläne wiederhergestellt.")).toBeVisible();
  const calls = await page.evaluate(
    () => (window as unknown as { hass: { calls: unknown[] } }).hass.calls,
  );
  expect(calls).toContainEqual({
    domain: "heizplan",
    service: "import",
    data: { data: exported, include_settings: false },
  });
});

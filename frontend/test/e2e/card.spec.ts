import { expect, test, type Page } from "@playwright/test";

const WOHNZIMMER_ROOM = '[data-room="climate.wohnzimmer"]';
const PAGE = "/frontend/test/e2e/index.html";
// Thursday, 10 Dec 2026, 10:30 in Berlin
const NOW = new Date("2026-12-10T10:30:00+01:00");

async function open(page: Page): Promise<void> {
  await page.clock.setFixedTime(NOW);
  await page.goto(PAGE);
  await expect(page.locator("heizplan-card .room")).toHaveCount(3);
}

const noHorizontalScroll = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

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
  await expect(card.getByText("Boost bis 11:00")).toBeVisible();
  await expect(card.getByText("pausiert")).toBeVisible();
  await expect(card.getByText("Fenster offen")).toBeVisible();
  // Wohnzimmer: 08:30–16:30 18 °C is the active segment
  const wohnzimmer = card.locator('[data-room="climate.wohnzimmer"]');
  await expect(wohnzimmer.locator(".curpill")).toHaveText("18°");
  await expect(wohnzimmer.locator(".seg.cur")).toHaveCount(1);
  // the flame follows `heating` of the integration, not the raw attributes of the thermostat
  await expect(wohnzimmer.locator(".ring")).not.toHaveClass(/heating/);
  await expect(card.locator('[data-room="climate.bad"] .ring')).toHaveClass(/heating/);
  expect(await noHorizontalScroll(page)).toBe(true);
  await page.screenshot({ path: info.outputPath("overview.png"), fullPage: true });
});

test("week view, edit mode and saving", async ({ page }, info) => {
  await open(page);
  const room = page.locator('[data-room="climate.wohnzimmer"]');
  await room.locator(".name").click();
  // read-only: seven rows Mo..So, no handles, no editor
  await expect(room.locator(".wk .d")).toHaveCount(7);
  await expect(room.locator(".wk .d").first()).toContainText("Mo");
  await expect(room.locator(".wk .d").last()).toContainText("So");
  await expect(room.locator(".gridlines .gl")).toHaveCount(7);
  await expect(room.locator(".knob")).toHaveCount(0);
  await expect(room.locator(".editor")).toHaveCount(0);
  await room.getByText("Verlauf Soll/Ist").click();
  await expect(room.getByText("Heizdauer heute")).toBeVisible();
  await room.getByRole("button", { name: "Wochenplan bearbeiten" }).click();
  await expect(room.locator(".editor")).toBeVisible();
  await expect(room.locator(".knob").first()).toBeVisible();
  await room.locator(".editor").getByRole("button", { name: "wärmer" }).first().click();
  await expect(room.getByText("ungespeichert")).toBeVisible();
  expect(await noHorizontalScroll(page)).toBe(true);
  await page.screenshot({ path: info.outputPath("week-editor.png"), fullPage: true });
  await room.getByRole("button", { name: "Speichern" }).click();
  await expect(room.getByText("ungespeichert")).toHaveCount(0);
  await expect(room.locator(".editor")).toHaveCount(0);
  const calls = await page.evaluate(
    () => (window as unknown as { hass: { calls: unknown[] } }).hass.calls,
  );
  expect(calls).toContainEqual(
    expect.objectContaining({ domain: "heizplan", service: "set_plan" }),
  );
});

test("editor: drag a boundary (snaps to 15 min), keyboard and exact input", async ({ page }) => {
  await open(page);
  const room = page.locator('[data-room="climate.wohnzimmer"]');
  await room.locator(".name").click();
  await room.getByRole("button", { name: "Wochenplan bearbeiten" }).click();
  const knob = room.locator(".knob").first(); // Do 06:00
  await expect(knob).toHaveAttribute("aria-valuenow", "360");
  const track = await room.locator(".daybar .track").boundingBox();
  const handle = await knob.boundingBox();
  if (!track || !handle) throw new Error("no layout");
  const y = handle.y + handle.height / 2;
  const minuteX = (m: number): number => track.x + (m / 1440) * track.width;
  await page.mouse.move(minuteX(360), y);
  await page.mouse.down();
  // 06:20 snaps to 06:15
  await page.mouse.move(minuteX(380), y, { steps: 4 });
  await expect(knob.locator(".tip")).toHaveText("06:15 · 21°");
  await page.mouse.up();
  await expect(knob).toHaveAttribute("aria-valuenow", "375");
  await expect(room.getByText("gezogen, vorher 06:00")).toBeVisible();
  await expect(room.getByLabel("Stunde").first()).toHaveValue("06");
  await expect(room.getByLabel("Minute").first()).toHaveValue("15");
  // a boundary cannot cross its neighbour (08:30): stops 15 min before
  await page.mouse.move(minuteX(375), y);
  await page.mouse.down();
  await page.mouse.move(minuteX(700), y, { steps: 4 });
  await page.mouse.up();
  await expect(knob).toHaveAttribute("aria-valuenow", "495");
  // keyboard: arrow keys move by 15 minutes
  await knob.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(knob).toHaveAttribute("aria-valuenow", "480");
  await page.keyboard.press("ArrowLeft");
  await expect(knob).toHaveAttribute("aria-valuetext", "07:45 Uhr");
});

test("Soll/Ist chart from the history", async ({ page }, info) => {
  await open(page);
  const room = page.locator('[data-room="climate.wohnzimmer"]');
  await room.locator(".name").click();
  const historyCalls = (): Promise<number> =>
    page.evaluate(
      () =>
        (window as unknown as { hass: { calls: { type?: string }[] } }).hass.calls.filter(
          (c) => c.type === "history/history_during_period",
        ).length,
    );
  // nothing is fetched while the fold is closed
  expect(await historyCalls()).toBe(0);
  await room.getByText("Verlauf Soll/Ist").click();
  const chart = room.locator(".chart");
  await expect(chart.locator("path.ist")).toHaveCount(1);
  expect(await historyCalls()).toBe(1); // today only
  await expect(chart.locator("path.soll:not(.plan)")).toHaveAttribute("d", /^M/);
  await expect(chart.locator("path.ist")).toHaveCount(1);
  expect(await chart.locator("rect.heat").count()).toBeGreaterThan(0);
  await expect(chart.locator("path.soll.plan")).toHaveAttribute("d", /^M/);
  // Heute: hour labels of the HA time zone; the now line sits at 10:30
  await expect(chart.locator("text.cx")).toHaveText([
    "0",
    "3",
    "6",
    "9",
    "12",
    "15",
    "18",
    "21",
    "24",
  ]);
  await expect(chart.getByRole("button", { name: "Heute" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await chart.getByRole("button", { name: "7 Tage" }).click();
  await expect.poll(historyCalls).toBe(2); // 7 days are fetched when that range is chosen
  await expect(chart.locator("text.cx")).toHaveText(["Fr", "Sa", "So", "Mo", "Di", "Mi", "Do"]);
  await chart.getByRole("button", { name: "Heute" }).click();
  await chart.locator("svg.csvg").hover({ position: { x: 120, y: 80 } });
  await expect(chart.locator(".ctip text")).toContainText("Do ");
  expect(await noHorizontalScroll(page)).toBe(true);
  await page.screenshot({ path: info.outputPath("chart.png"), fullPage: true });
});

test("deleting a plan asks in a native dialog first", async ({ page }) => {
  await open(page);
  const room = page.locator(WOHNZIMMER_ROOM);
  await room.locator(".name").click();
  await room.getByRole("button", { name: "Wochenplan bearbeiten" }).click();
  await room.getByText("Mehr", { exact: true }).click(); // rare actions
  await room.getByRole("button", { name: "Plan löschen" }).click();
  const dialog = page.locator("heizplan-card dialog.hpdialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(
    "Plan für wohnzimmer wirklich löschen?".replace("wohnzimmer", "Wohnzimmer"),
  );
  await dialog.getByRole("button", { name: "Abbrechen" }).click();
  await expect(dialog).toHaveCount(0);
  const deleted = (): Promise<boolean> =>
    page.evaluate(() =>
      (window as unknown as { hass: { calls: { service?: string }[] } }).hass.calls.some(
        (c) => c.service === "delete_plan",
      ),
    );
  expect(await deleted()).toBe(false);
  await room.getByRole("button", { name: "Plan löschen" }).click();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  expect(await deleted()).toBe(false);
  await room.getByRole("button", { name: "Plan löschen" }).click();
  await dialog.getByRole("button", { name: "Plan löschen" }).click();
  await expect.poll(deleted).toBe(true);
});

test("manual +/- sends one call after the presses stop", async ({ page }) => {
  await open(page);
  const room = page.locator(WOHNZIMMER_ROOM);
  // wide: −/+ in the head; narrow: on top of the opened room
  await room.locator(".name").click();
  const warmer = room.getByRole("button", { name: "Wohnzimmer wärmer" });
  await expect(warmer).toHaveCount(1);
  await warmer.click();
  await warmer.click();
  await warmer.click();
  await expect(room.locator(".temps .sub")).toContainText("Soll 19,5°"); // shown at once
  const sent = (): Promise<unknown[]> =>
    page.evaluate(() =>
      (window as unknown as { hass: { calls: { service?: string; data?: unknown }[] } }).hass.calls
        .filter((c) => c.service === "set_temperature")
        .map((c) => c.data),
    );
  expect(await sent()).toHaveLength(0);
  await expect.poll(sent).toHaveLength(1);
  expect(await sent()).toEqual([
    expect.objectContaining({ entity_id: "climate.wohnzimmer", temperature: 19.5 }),
  ]);
});

test("tile feature: fits the feature height and hides itself without a plan", async ({ page }) => {
  await page.clock.setFixedTime(NOW);
  await page.goto("/frontend/test/e2e/tile.html");
  const features = page.locator("heizplan-timeline");
  await expect(features.locator(".tf")).toHaveCount(2);
  for (const feature of await features.all()) {
    const shown = (await feature.getAttribute("empty")) === null;
    if (!shown) continue;
    const box = await feature.boundingBox();
    expect(box?.height).toBeLessThanOrEqual(42);
    await expect(feature.locator(".ticks2")).toHaveCount(0);
    await expect(feature.locator(".seg .sl")).toHaveCount(0);
  }
  // Küche has no plan: the element is there but hidden
  await expect(features.nth(2)).toHaveAttribute("empty", "");
  await expect(features.nth(2)).toBeHidden();
  // a state change of another entity does not redraw the feature
  await page.evaluate(() => {
    const w = window as unknown as { renders: number };
    w.renders = 0;
    const el = document.querySelector("heizplan-timeline") as unknown as { updated: () => void };
    const original = el.updated.bind(el);
    el.updated = () => {
      w.renders += 1;
      original();
    };
  });
  const setState = (entityId: string, state: string): Promise<void> =>
    page.evaluate(
      async ([id, value]) => {
        const w = window as unknown as {
          hass: { states: Record<string, { state: string } | undefined> };
        };
        const old = w.hass.states[id] ?? { entity_id: id, attributes: {} };
        const hass = { ...w.hass, states: { ...w.hass.states, [id]: { ...old, state: value } } };
        document.querySelectorAll("heizplan-timeline").forEach((el) => {
          (el as unknown as { hass: unknown }).hass = hass;
        });
        await new Promise((r) => setTimeout(r, 50));
      },
      [entityId, state] as const,
    );
  await setState("light.flur", "on");
  expect(await page.evaluate(() => (window as unknown as { renders: number }).renders)).toBe(0);
  await setState("climate.wohnzimmer", "off");
  expect(await page.evaluate(() => (window as unknown as { renders: number }).renders)).toBe(1);
});

test("exception for today", async ({ page }) => {
  await open(page);
  const room = page.locator('[data-room="climate.wohnzimmer"]');
  await room.locator(".name").click();
  await room.getByRole("button", { name: "Nur heute ändern" }).click();
  await expect(room.locator(".editor.ex")).toBeVisible();
  await expect(room.getByText("Gilt nur am Donnerstag, 10.12.")).toBeVisible();
});

test("absences and settings", async ({ page }, info) => {
  await open(page);
  const card = page.locator("heizplan-card");
  await card.getByRole("button", { name: "Abwesenheit planen" }).click();
  await expect(card.getByText("Skiurlaub")).toBeVisible();
  await card.getByRole("button", { name: "Bearbeiten" }).click();
  await expect(card.getByText("Geplante Abwesenheit bearbeiten")).toBeVisible();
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
  const guide = card.locator("details.setup");
  await expect(guide).not.toHaveAttribute("open", ""); // folded until needed
  await guide.locator("summary").click();
  await expect(card.getByText("Noch keine Sicherungsdatei eingerichtet.")).toBeVisible();
  await expect(card.getByText("/config/heizplan_backup/heizplan_sicherung.log")).toBeVisible();
  await expect(card.getByRole("button", { name: "Jetzt sichern" })).toBeDisabled();
  expect(await noHorizontalScroll(page)).toBe(true);
  await page.screenshot({ path: info.outputPath("absences-settings.png"), fullPage: true });
});

test("room order: drag only in the settings, up/down for the keyboard", async ({ page }, info) => {
  await open(page);
  const card = page.locator("heizplan-card");
  // no drag handles in the normal view
  await expect(card.locator(".ohandle")).toHaveCount(0);
  await card.getByRole("button", { name: "Einstellungen" }).click();
  const order = card.getByRole("button", { name: /^Reihenfolge der Räume/ });
  if ((await order.getAttribute("aria-expanded")) === "false") await order.click();
  const names = (): Promise<string[]> => card.locator(".orow .oname").allTextContents();
  expect(await names()).toEqual(["Arbeitszimmer", "Badezimmer", "Wohnzimmer"]);
  // drag Arbeitszimmer below Wohnzimmer
  await card.locator(".olist").scrollIntoViewIfNeeded();
  const first = await card.locator(".orow .ohandle").first().boundingBox();
  const last = await card.locator(".orow").last().boundingBox();
  if (!first || !last) throw new Error("no layout");
  await page.mouse.move(first.x + first.width / 2, first.y + first.height / 2);
  await page.mouse.down();
  await page.mouse.move(first.x + 10, last.y + last.height / 2 + 6, { steps: 6 });
  await expect(card.locator(".orow.lift")).toContainText("wird verschoben");
  await page.screenshot({ path: info.outputPath("order-dragging.png"), fullPage: true });
  await page.mouse.up();
  await expect.poll(names).toEqual(["Badezimmer", "Wohnzimmer", "Arbeitszimmer"]);
  const calls = await page.evaluate(
    () => (window as unknown as { hass: { calls: { service?: string }[] } }).hass.calls,
  );
  expect(calls).toContainEqual(
    expect.objectContaining({ domain: "heizplan", service: "set_order" }),
  );
  // keyboard: arrow keys on the handle
  await card.locator(".orow .ohandle").last().focus();
  await page.keyboard.press("ArrowUp");
  await expect.poll(names).toEqual(["Badezimmer", "Arbeitszimmer", "Wohnzimmer"]);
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

test("an open door shows the hint next to the window hint", async ({ page }) => {
  await page.clock.setFixedTime(NOW);
  await page.goto(`${PAGE}?s=door`);
  const card = page.locator("heizplan-card");
  await expect(card.locator(".room")).toHaveCount(3);
  const wohnzimmer = card.locator(WOHNZIMMER_ROOM);
  await expect(wohnzimmer.locator(".badge.win", { hasText: "Tür offen" })).toBeVisible();
  await expect(wohnzimmer.getByText("Fenster offen")).toHaveCount(0);
  // the window of the study is still shown with its own hint
  await expect(
    card.locator('[data-room="climate.arbeitszimmer"]').getByText("Fenster offen"),
  ).toBeVisible();
});

test("a card older than the integration asks for a reload", async ({ page }) => {
  await page.clock.setFixedTime(NOW);
  await page.goto(`${PAGE}?s=stale`);
  const card = page.locator("heizplan-card");
  await expect(card.getByText("Neue Version installiert – bitte Seite neu laden.")).toBeVisible();
  await expect(card.getByRole("button", { name: "Seite neu laden" })).toBeVisible();
  await expect(card.locator(".room")).toHaveCount(3); // the card keeps working
  await page.goto(PAGE);
  await expect(card.locator(".room")).toHaveCount(3);
  await expect(card.getByText("Neue Version installiert")).toHaveCount(0);
});

test("settings: notify entity on the phone of the action is flagged", async ({ page }) => {
  await page.clock.setFixedTime(NOW);
  await page.goto(`${PAGE}?s=notify-phone`);
  const card = page.locator("heizplan-card");
  await card.getByRole("button", { name: "Einstellungen" }).click();
  const group = card.getByRole("button", { name: /^Benachrichtigungen/ });
  if ((await group.getAttribute("aria-expanded")) === "false") await group.click();
  await expect(card.getByText("Aktion: Nachricht mit Tasten, wird zurückgezogen.")).toBeVisible();
  const warning = card.getByRole("alert").filter({ hasText: "selben Telefon" });
  await expect(warning).toContainText("Pixel");
  expect(await noHorizontalScroll(page)).toBe(true);

  // no warning without the entity, and none for the plain base data
  await page.goto(PAGE);
  await card.getByRole("button", { name: "Einstellungen" }).click();
  const again = card.getByRole("button", { name: /^Benachrichtigungen/ });
  if ((await again.getAttribute("aria-expanded")) === "false") await again.click();
  await expect(card.getByText("Aktion: Nachricht mit Tasten")).toBeVisible();
  await expect(card.getByText("selben Telefon")).toHaveCount(0);
});

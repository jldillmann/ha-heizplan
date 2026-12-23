// Checks of the UX review (docs/ux): layout at narrow widths, touch targets, stable editor columns,
// states without data, paused rooms. The scenarios (?s=...) are in scenarios.js.
import { expect, test, type Locator, type Page } from "@playwright/test";

const NOW = new Date("2026-12-10T10:30:00+01:00");
const WOHNZIMMER = '[data-room="climate.wohnzimmer"]';
const MIN_TOUCH = 40;

async function open(page: Page, scenario = "base", dark = false): Promise<void> {
  await page.clock.setFixedTime(NOW);
  await page.goto(`/frontend/test/e2e/index.html?s=${scenario}${dark ? "&dark" : ""}`);
  await page.waitForSelector("heizplan-card ha-card");
}

// clientWidth, not innerWidth: a mobile viewport grows to the content and would hide the overflow
const noHorizontalScroll = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

async function boxOf(
  locator: Locator,
): Promise<{ x: number; y: number; width: number; height: number }> {
  const box = await locator.boundingBox();
  if (!box) throw new Error("element has no box");
  return box;
}

test.describe("narrow cards", () => {
  test.use({ viewport: { width: 320, height: 700 }, isMobile: true, hasTouch: true });

  for (const scenario of [
    "base",
    "many",
    "offline",
    "window",
    "summer",
    "manual",
    "absence",
    "away",
  ]) {
    test(`no horizontal scroll at 320 px: overview (${scenario})`, async ({ page }) => {
      await open(page, scenario);
      await expect(page.locator("heizplan-card .room").first()).toBeVisible();
      expect(await noHorizontalScroll(page)).toBe(true);
    });
  }

  test("no horizontal scroll at 320 px: week, editor (all seven day tabs) and settings", async ({
    page,
  }) => {
    await open(page, "many");
    const room = page.locator(WOHNZIMMER);
    await room.locator(".name").click();
    expect(await noHorizontalScroll(page)).toBe(true);
    await room.getByRole("button", { name: "Wochenplan bearbeiten" }).click();
    expect(await noHorizontalScroll(page)).toBe(true);
    // the tab "So" is reachable inside the card
    const tab = room.getByRole("button", { name: "Sonntag" });
    await expect(tab).toBeVisible();
    const card = await boxOf(page.locator("heizplan-card ha-card"));
    const sunday = await boxOf(tab);
    expect(sunday.x + sunday.width).toBeLessThanOrEqual(card.x + card.width);
    // the kind selection is not squeezed to a stroke
    const kind = await boxOf(room.locator("select.kind").first());
    expect(kind.width).toBeGreaterThan(120);
    await room.getByRole("button", { name: "Abbrechen" }).click();
    await page.locator("heizplan-card").getByRole("button", { name: "Einstellungen" }).click();
    expect(await noHorizontalScroll(page)).toBe(true);
  });
});

test.describe("room head on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("two lines: name and temperatures above, badges and controls below, nothing cut off", async ({
    page,
  }) => {
    await open(page, "many");
    const rooms = page.locator("heizplan-card .room");
    await expect(rooms).toHaveCount(8);
    for (const room of await rooms.all()) {
      const name = await boxOf(room.locator(".name"));
      const temps = await boxOf(room.locator(".temps"));
      const status = await boxOf(room.locator(".status"));
      const ctl = await boxOf(room.locator(".ctl"));
      const frame = await boxOf(room);
      // line 1: name left of the temperatures; line 2: status and controls below both
      expect(name.x + name.width).toBeLessThanOrEqual(temps.x + 1);
      expect(status.y).toBeGreaterThanOrEqual(name.y + name.height - 1);
      expect(ctl.y).toBeGreaterThanOrEqual(temps.y + temps.height - 1);
      expect(ctl.x + ctl.width).toBeLessThanOrEqual(frame.x + frame.width);
      for (const badge of await room.locator(".badge").all()) {
        const clipped = await badge.evaluate((el) => el.scrollWidth > el.clientWidth + 1);
        expect(clipped).toBe(false);
      }
    }
  });

  test("all badges of a room stay visible (window open, boost, paused)", async ({ page }) => {
    await open(page);
    const card = page.locator("heizplan-card");
    for (const text of ["Fenster offen", "pausiert", "Boost bis 11:00"]) {
      const badge = card.locator(".badge", { hasText: text });
      await expect(badge).toBeVisible();
      const box = await boxOf(badge);
      expect(box.width).toBeGreaterThan(40);
      expect(box.x + box.width).toBeLessThanOrEqual(390);
    }
    // the sollwert is not covered by a badge
    for (const room of await card.locator(".room").all()) {
      const temps = await boxOf(room.locator(".temps"));
      for (const badge of await room.locator(".badge").all()) {
        const b = await boxOf(badge);
        const overlap =
          b.x < temps.x + temps.width &&
          b.x + b.width > temps.x &&
          b.y < temps.y + temps.height &&
          b.y + b.height > temps.y;
        expect(overlap).toBe(false);
      }
    }
  });
});

test.describe("editor", () => {
  test("columns stay put while a boundary is dragged and the hint appears", async ({ page }) => {
    await open(page);
    const room = page.locator(WOHNZIMMER);
    await room.locator(".name").click();
    await room.getByRole("button", { name: "Wochenplan bearbeiten" }).click();
    const columns = async (): Promise<number[][]> =>
      Promise.all(
        (await room.locator(".slot").all()).map(async (slot) => {
          const xs: number[] = [];
          for (const sel of [".hhmm", ".kind", ".del"]) xs.push((await boxOf(slot.locator(sel))).x);
          return xs;
        }),
      );
    const before = await columns();
    const knob = room.locator(".knob").first();
    const track = await boxOf(room.locator(".daybar .track"));
    const handle = await boxOf(knob);
    const y = handle.y + handle.height / 2;
    await page.mouse.move(track.x + (360 / 1440) * track.width, y);
    await page.mouse.down();
    await page.mouse.move(track.x + (400 / 1440) * track.width, y, { steps: 4 });
    await expect(room.locator(".dhint")).toBeVisible();
    expect(await columns()).toEqual(before);
    await page.mouse.up();
    expect(await columns()).toEqual(before);
    // the hint has its own line below the row and offers to undo
    const hint = await boxOf(room.locator(".dhint"));
    const row = await boxOf(room.locator(".slot").first().locator(".hhmm"));
    expect(hint.y).toBeGreaterThan(row.y + row.height);
    await room.getByRole("button", { name: "Rückgängig" }).click();
    await expect(room.locator(".dhint")).toHaveCount(0);
    await expect(room.getByLabel("Minute").first()).toHaveValue("00");
  });

  test("Cancel and Save are the fixed footer; rare actions are under More", async ({ page }) => {
    await open(page);
    const room = page.locator(WOHNZIMMER);
    await room.locator(".name").click();
    await room.getByRole("button", { name: "Wochenplan bearbeiten" }).click();
    const footer = room.locator(".footbar");
    await expect(footer.getByRole("button")).toHaveText(["Abbrechen", "Speichern"]);
    await expect(footer.getByRole("button", { name: "Speichern" })).toBeDisabled();
    await expect(room.getByRole("button", { name: "Plan löschen" })).toBeHidden();
    await room.locator(".more summary").click();
    await expect(room.getByRole("button", { name: "Plan löschen" })).toBeVisible();
    // the same button is always "Abbrechen", also with changes
    await room.locator(".editor").getByRole("button", { name: "wärmer" }).first().click();
    await expect(footer.getByRole("button", { name: "Abbrechen" })).toBeVisible();
    await expect(room.getByRole("button", { name: "Verwerfen" })).toHaveCount(0);
    // cancelling with changes asks first; "Abbrechen" in the dialog keeps the editor
    await footer.getByRole("button", { name: "Abbrechen" }).click();
    const dialog = page.locator("heizplan-card dialog.hpdialog");
    await expect(dialog).toContainText("verwerfen?");
    await dialog.getByRole("button", { name: "Abbrechen" }).click();
    await expect(room.locator(".editor")).toBeVisible();
    await footer.getByRole("button", { name: "Abbrechen" }).click();
    await dialog.getByRole("button", { name: "Änderungen verwerfen" }).click();
    await expect(room.locator(".editor")).toHaveCount(0);
    await expect(room.getByText("ungespeichert")).toHaveCount(0);
  });
});

test.describe("touch targets", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  const tall = async (locator: Locator, what: string, both = false): Promise<void> => {
    expect(await locator.count(), `${what} present`).toBeGreaterThan(0);
    for (const el of await locator.all()) {
      const box = await boxOf(el);
      expect(box.height, `${what} height`).toBeGreaterThanOrEqual(MIN_TOUCH - 0.5);
      if (both) expect(box.width, `${what} width`).toBeGreaterThanOrEqual(MIN_TOUCH - 0.5);
    }
  };

  test("end buttons, day labels and icon buttons are at least 40 px", async ({ page }) => {
    await open(page);
    const card = page.locator("heizplan-card");
    await tall(card.getByRole("button", { name: "Boost beenden" }), "Boost beenden");
    await tall(card.locator(".top .icon"), "top icon buttons", true);
    await tall(card.locator(".room .chev"), "chevron", true);
    await card.locator(WOHNZIMMER).locator(".name").click();
    await tall(card.locator(`${WOHNZIMMER} .wk .d`), "day label");
    await card.locator(WOHNZIMMER).getByRole("button", { name: "Wochenplan bearbeiten" }).click();
    await tall(card.locator(`${WOHNZIMMER} .tab`), "day tab");
    await tall(card.locator(`${WOHNZIMMER} .stepper button`), "stepper", true);
    await tall(card.locator(`${WOHNZIMMER} .slot .del`), "delete slot", true);
    await tall(card.locator(`${WOHNZIMMER} .slot select`), "slot select");
    await tall(card.locator(`${WOHNZIMMER} .chip:not([disabled])`), "chip");
    await tall(card.locator(`${WOHNZIMMER} .footbar .btn`), "footer button");
  });

  test("the reset button of a manual change is a real target too", async ({ page }) => {
    await open(page, "manual");
    await tall(
      page.locator("heizplan-card").getByRole("button", { name: "Manuell beenden" }),
      "Manuell beenden",
    );
  });
});

test.describe("states", () => {
  test("empty: says what to do, without controls that have nothing to control", async ({
    page,
  }) => {
    await open(page, "empty");
    const card = page.locator("heizplan-card");
    await expect(card.getByText("Noch keine Thermostate")).toBeVisible();
    await expect(card.getByRole("button", { name: "Better Thermostat einrichten" })).toBeVisible();
    await expect(card.getByRole("switch", { name: "Heizplan aktiv" })).toHaveCount(0);
    await expect(card.getByRole("button", { name: "Abwesend" })).toHaveCount(0);
    await expect(card.getByRole("button", { name: /Abwesenheit planen/ })).toHaveCount(0);
    expect(await noHorizontalScroll(page)).toBe(true);
  });

  test("loading: placeholder rows instead of a grey line", async ({ page }) => {
    await open(page, "loading");
    const card = page.locator("heizplan-card");
    await expect(card.locator(".room.skel")).toHaveCount(3);
    await expect(card.locator("[role=status][aria-busy=true]")).toBeVisible();
  });

  test("incompatible version: a button reloads the page", async ({ page }) => {
    await open(page, "incompatible");
    await expect(
      page.locator("heizplan-card").getByRole("button", { name: "Seite neu laden" }),
    ).toBeVisible();
  });

  for (const [name, query] of [
    ["plan card", "card"],
    ["heat source card", "heat-source-card"],
    ["overview card", "overview-card"],
  ] as const) {
    test(`newer card, old integration (${name}): restart hint without reload button`, async ({
      page,
    }) => {
      await page.clock.setFixedTime(NOW);
      await page.goto(`/frontend/test/e2e/index.html?s=old-integration&card=${query}`);
      const alert = page.locator(".alert", { hasText: "Schnittstelle 0" });
      await expect(alert).toContainText("Bitte Home Assistant neu starten.");
      await expect(page.getByRole("button", { name: "Seite neu laden" })).toHaveCount(0);
    });
  }

  test("reduced motion: nothing animates", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "loading");
    const skeleton = page.locator("heizplan-card .sk").first();
    await expect(skeleton).toHaveCSS("animation-name", "none");
  });

  test("summer mode: badge, no flame", async ({ page }) => {
    await open(page, "summer");
    const room = page.locator('[data-room="climate.bad"]');
    await expect(room.locator(".badge", { hasText: "Sommerbetrieb" })).toBeVisible();
    await expect(room.locator(".ring")).not.toHaveClass(/heating/);
    // every room with a plan (all three)
    await expect(page.locator(".badge", { hasText: "Sommerbetrieb" })).toHaveCount(3);
  });

  test("unreachable room: grey ring, short badge, no banner for a single room", async ({
    page,
  }) => {
    await open(page, "offline");
    const room = page.locator('[data-room="climate.bad"]');
    await expect(room.locator(".ring")).toHaveClass(/off/);
    await expect(room.locator(".ring")).not.toHaveClass(/heating/);
    await expect(room.locator(".badge.offline")).toHaveText(/offline seit 07:10/);
    await expect(room.locator(".temps .sub")).toContainText("zuletzt");
    await expect(page.locator("heizplan-card .alert")).toHaveCount(0);
  });

  test("a thermostat that is not at the target of the plan says so", async ({ page }) => {
    await open(page, "deviation");
    const badge = page.locator(".badge", { hasText: "Thermostat weicht ab" });
    await expect(badge).toHaveCount(1);
    await expect(page.locator('[data-room="climate.wohnzimmer"]')).toContainText("weicht ab");
  });

  test("paused rooms get no absence overlay or marker (the integration does not lower them)", async ({
    page,
  }) => {
    await open(page, "absence");
    // Arbeitszimmer is paused, Badezimmer and Wohnzimmer follow their plan
    await expect(page.locator('[data-room="climate.arbeitszimmer"] .seg.uov')).toHaveCount(0);
    await expect(page.locator('[data-room="climate.bad"] .seg.uov').first()).toBeVisible();
    const paused = page.locator('[data-room="climate.arbeitszimmer"]');
    await paused.locator(".name").click();
    await expect(paused.locator(".wk .mk.away")).toHaveCount(0);
    await expect(paused.locator(".seg.uov")).toHaveCount(0);
    const wohnzimmer = page.locator(WOHNZIMMER);
    await wohnzimmer.locator(".name").click();
    await expect(wohnzimmer.locator(".wk .mk.away").first()).toBeVisible();
  });

  test("a boost or manual change holds the room above a running absence: no overlay, a note", async ({
    page,
  }) => {
    await open(page, "absence-boost");
    const bad = page.locator('[data-room="climate.bad"]');
    const wohnzimmer = page.locator(WOHNZIMMER);
    // only the time before now (and after the boost) is drawn, never the span that is held
    await expect(bad.locator(".seg.uov")).toHaveCount(2);
    await expect(bad.locator(".seg.uov.cur")).toHaveCount(0);
    await expect(wohnzimmer.locator(".seg.uov")).toHaveCount(1);
    await expect(wohnzimmer.locator(".seg.uov.cur")).toHaveCount(0);
    await expect(bad.locator(".status")).toContainText("danach geplante Abwesenheit bis Mo 18:00");
    await expect(wohnzimmer.locator(".status")).toContainText(
      "Geplante Abwesenheit gilt erst nach „Manuell beenden“",
    );
    // the plan is drawn as it is, with its active segment, and the week has no suitcase markers
    await expect(wohnzimmer.locator(".seg.cur")).toHaveCount(1);
    await wohnzimmer.locator(".name").click();
    // without an end the manual change holds all of the future: only today's past part is marked
    await expect(wohnzimmer.locator(".wk .mk.away")).toHaveCount(1);
    await expect(wohnzimmer.locator(".wk .b:not(.today) .seg.uov")).toHaveCount(0);
    // a boost has an end: the absence applies again after it (Thursday, Friday to Monday)
    await bad.locator(".name").click();
    await expect(bad.locator(".wk .mk.away")).toHaveCount(5);
  });

  test("the absence is reported once while its panel is open", async ({ page }) => {
    await open(page, "absence");
    const card = page.locator("heizplan-card");
    await expect(card.locator(".alert.info", { hasText: "Geplante Abwesenheit" })).toBeVisible();
    await card.getByRole("button", { name: /Abwesenheit planen/ }).click();
    await expect(card.locator(".alert.info", { hasText: "Geplante Abwesenheit" })).toHaveCount(0);
    await expect(card.locator(".upanel")).toBeVisible();
  });
});

test.describe("week view", () => {
  test("labels under an absence are hidden and the whole row shows details above the bar", async ({
    page,
  }) => {
    await open(page, "absence");
    const room = page.locator(WOHNZIMMER);
    await room.locator(".name").click();
    // Monday is covered by the absence until 18:00: only the absence is labelled there
    const monday = room.locator(".wk .wrow").first();
    await expect(monday.locator(".seg.uov .sl")).toHaveText("16°");
    await expect(monday.locator(".seg:not(.uov) .sl", { hasText: "21°" })).toHaveCount(0);
    // a tap on the bar (not on the small label) opens details above the bar
    const bar = monday.locator(".b");
    const box = await boxOf(bar);
    await page.mouse.click(box.x + box.width * 0.3, box.y + box.height / 2);
    const tip = monday.locator(".tip.rowtip");
    await expect(tip).toBeVisible();
    await expect(tip).toContainText("Skiurlaub");
    const tipBox = await boxOf(tip);
    expect(tipBox.y + tipBox.height).toBeLessThanOrEqual(box.y + 1);
    // the timeline is available as text for screen readers
    await expect(bar).toHaveAttribute("aria-label", /^Montag: bis 06:00 /);
  });

  test("details of a row: Enter toggles, a press outside closes, moving inside a quarter hour does not redraw", async ({
    page,
  }) => {
    await open(page);
    const room = page.locator(WOHNZIMMER);
    await room.locator(".name").click();
    const row = room.locator(".wk .wrow").nth(1);
    const label = row.locator(".d");
    const tip = row.locator(".tip.rowtip");
    // keyboard: focus shows the details, Enter hides them, Space shows them again
    await label.focus();
    await expect(tip).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(tip).toHaveCount(0);
    await page.keyboard.press("Space");
    await expect(tip).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tip).toHaveCount(0);
    // pointer: a redraw only when the quarter hour changes
    await label.blur();
    const box = await boxOf(row.locator(".b"));
    const y = box.y + box.height / 2;
    const x = (minute: number): number => box.x + (minute / 1440) * box.width;
    await page.mouse.move(x(7 * 60 + 1), y);
    await expect(tip).toBeVisible();
    await page.evaluate(() => {
      const w = window as unknown as { card: { requestUpdate(): void }; updates: number };
      w.updates = 0;
      const original = w.card.requestUpdate.bind(w.card);
      w.card.requestUpdate = (...args: []) => {
        w.updates++;
        original(...args);
      };
    });
    const updates = (): Promise<number> =>
      page.evaluate(() => (window as unknown as { updates: number }).updates);
    await page.mouse.move(x(7 * 60 + 6), y);
    expect(await updates()).toBe(0);
    await page.mouse.move(x(7 * 60 + 40), y);
    expect(await updates()).toBeGreaterThan(0);
    // a press outside the rows closes the details (phones have no pointer leave)
    await page.mouse.down();
    await page.mouse.up();
    await page.locator("heizplan-card .h1").click();
    await expect(tip).toHaveCount(0);
  });

  test("the active segment has no inner frame, today's row keeps its blue frame", async ({
    page,
  }) => {
    await open(page);
    const room = page.locator(WOHNZIMMER);
    await room.locator(".name").click();
    const cur = room.locator(".wk .b.today .seg.cur");
    await expect(cur).toHaveCount(1);
    expect(await cur.evaluate((el) => getComputedStyle(el).boxShadow)).toBe("none");
    expect(
      await room.locator(".wk .b.today .bar").evaluate((el) => getComputedStyle(el).outlineStyle),
    ).toBe("solid");
  });

  test("presets are solid with a symbol: no hatching without an absence", async ({ page }) => {
    await open(page);
    const room = page.locator(WOHNZIMMER);
    await room.locator(".name").click();
    for (const seg of await room.locator(".wk .seg:not(.uov)").all()) {
      expect(await seg.evaluate((el) => getComputedStyle(el).backgroundImage)).toBe("none");
    }
    await expect(room.locator(".wk .seg .sl svg").first()).toBeVisible();
  });
});

test.describe("settings", () => {
  test("at most two columns, folded backup guide, Done closes", async ({ page }) => {
    await open(page);
    const card = page.locator("heizplan-card");
    await card.getByRole("button", { name: "Einstellungen" }).click();
    const xs = new Set<number>();
    for (const g of await card.locator(".sgroup").all()) xs.add(Math.round((await boxOf(g)).x));
    expect(xs.size).toBeLessThanOrEqual(2);
    const guide = card.locator("details.setup");
    if ((await card.locator(".shead[aria-expanded=false]").count()) > 0) {
      await card.getByRole("button", { name: /^Sicherung/ }).click();
    }
    if (await guide.count()) await expect(guide).not.toHaveAttribute("open", "");
    await card.getByRole("button", { name: "Fertig" }).click();
    await expect(card.locator(".settings")).toHaveCount(0);
  });
});

test('tile: a planned absence reads "Geplante Abwesenheit bis …" with the suitcase', async ({
  page,
}) => {
  await page.clock.setFixedTime(NOW);
  await page.goto("/frontend/test/e2e/tile.html?s=absence");
  const tile = page.locator("heizplan-timeline").first();
  await expect(tile).toContainText("Geplante Abwesenheit bis Mo 18:00");
  await expect(tile.locator(".meta svg")).toBeVisible();
  await expect(tile).not.toContainText("Status:");
});

test("dark theme: selected chips are tinted with normal text", async ({ page }) => {
  await open(page, "base", true);
  const room = page.locator(WOHNZIMMER);
  await room.locator(".name").click();
  await room.getByRole("button", { name: "Wochenplan bearbeiten" }).click();
  const tab = room.locator(".tab.on");
  const [bg, fg] = await tab.evaluate((el) => {
    const css = getComputedStyle(el);
    return [css.backgroundColor, css.color];
  });
  expect(fg).not.toBe("rgb(255, 255, 255)");
  expect(bg).not.toBe("rgb(79, 195, 247)");
});

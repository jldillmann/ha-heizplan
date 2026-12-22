import { expect, test, type Locator, type Page } from "@playwright/test";

/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument,
   @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call,
   @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return
   -- the page's mock is plain JavaScript */
type Win = typeof window & { hass: any; card: any };

const ROOM = "climate.wohnzimmer";

async function open(page: Page, query = ""): Promise<void> {
  await page.clock.install({ time: new Date("2026-12-10T10:30:00+01:00") });
  await page.goto(`/frontend/test/e2e/index.html${query}`);
  await page.clock.runFor(500);
  await expect(page.locator("ha-card").first()).toBeVisible();
}

const room = (page: Page): Locator => page.locator(`[data-room="${ROOM}"]`);

async function openEditor(page: Page): Promise<Locator> {
  const r = room(page);
  await r.locator(".name").click();
  await r.getByRole("button", { name: "Wochenplan bearbeiten" }).click();
  return r;
}

/** Writes of an action, with their data. */
const writes = (page: Page, service: string): Promise<any[]> =>
  page.evaluate(
    (s) => (window as Win).hass.calls.filter((c: any) => c.service === s).map((c: any) => c.data),
    service,
  );

/** The plan switch Heizplan creates on the device of the thermostat. */
const addPlanSwitch = (page: Page): Promise<void> =>
  page.evaluate((id) => {
    const { hass, card } = window as Win;
    const sw = "switch.wohnzimmer_heizplan_aktiv";
    hass.entities = {
      ...hass.entities,
      [id]: { ...hass.entities[id], device_id: "d1" },
      [sw]: {
        entity_id: sw,
        device_id: "d1",
        platform: "heizplan",
        translation_key: "plan_enabled",
      },
    };
    hass.states[sw] = { entity_id: sw, state: "on", attributes: { room: id } };
    card.hass = { ...hass };
  }, ROOM);

test.describe("inputs show what will be saved", () => {
  test("temperature of a slot after typing, stepping, clamping and switching the day", async ({
    page,
  }) => {
    await open(page);
    const r = await openEditor(page);
    const input = r.locator(".tval").first();
    await input.fill("25");
    await input.press("Tab");
    await r.locator(".slot").first().getByRole("button", { name: "wärmer" }).click();
    await expect(input).toHaveValue("25,5");
    await input.fill("99");
    await input.press("Tab");
    await expect(input).toHaveValue("30,0");
    await input.fill("99");
    await input.press("Tab");
    await expect(input).toHaveValue("30,0");
    await r.getByRole("button", { name: "Freitag", exact: true }).click();
    await expect(input).toHaveValue("21,0");
  });

  test("selects after the slots were sorted again and after switching the day", async ({
    page,
  }) => {
    await open(page);
    const r = await openEditor(page);
    const hours = r.getByLabel("Stunde");
    await hours.first().selectOption("17");
    // 06:00 became 17:00 and moved to the third place
    await expect(hours.nth(0)).toHaveValue("08");
    await expect(hours.nth(1)).toHaveValue("16");
    await expect(hours.nth(2)).toHaveValue("17");
    await r.getByLabel("Art").first().selectOption("eco");
    await r.getByRole("button", { name: "Dienstag" }).click();
    await expect(r.getByLabel("Art").first()).toHaveValue("__temp");
    await expect(hours.first()).toHaveValue("06");
  });

  test("name of an absence after switching to another one", async ({ page }) => {
    await open(page);
    await page.evaluate(() => {
      (window as Win).hass.change((state: any) => {
        state.absences = [
          ...state.absences,
          {
            ...state.absences[0],
            id: "a2",
            name: "Kur",
            start: "2027-01-05T08:00",
            end: "2027-01-09T08:00",
          },
        ];
      });
    });
    await page.getByRole("button", { name: /Abwesenheit planen/ }).click();
    const name = page.locator(".utext");
    await page.getByRole("button", { name: "Bearbeiten" }).first().click();
    await name.fill("Winterurlaub");
    await page.getByRole("button", { name: "Bearbeiten" }).last().click();
    await expect(name).toHaveValue("Kur");
  });

  test("day buttons say which day is shown", async ({ page }) => {
    await open(page);
    const r = await openEditor(page);
    await r.getByRole("button", { name: "Freitag", exact: true }).press("Enter");
    await expect(r.getByRole("button", { name: "Freitag", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(r.getByRole("tab")).toHaveCount(0);
  });
});

test.describe("saving a plan keeps changes made elsewhere", () => {
  const elsewhere = (page: Page, day: number): Promise<void> =>
    page.evaluate(
      ([id, d]) => {
        (window as Win).hass.change((state: any) => {
          const plan = structuredClone(state.rooms[id]);
          plan.enabled = false;
          plan.days[d] = [{ t: "05:00", temp: 19 }];
          plan.exceptions["2026-12-31"] = [{ t: "09:00", temp: 20 }];
          state.rooms = { ...state.rooms, [id]: plan };
        });
      },
      [ROOM, day] as const,
    );

  const editThursday = async (page: Page): Promise<Locator> => {
    const r = await openEditor(page);
    await r.locator(".slot").first().getByRole("button", { name: "wärmer" }).click();
    return r;
  };

  test("untouched parts take the stored value", async ({ page }) => {
    await open(page);
    const r = await editThursday(page);
    await elsewhere(page, 4);
    await r.getByRole("button", { name: "Speichern" }).click();
    await expect.poll(() => writes(page, "set_plan")).toHaveLength(1);
    const [{ plan }] = await writes(page, "set_plan");
    expect(plan.enabled).toBe(false);
    expect(plan.days[3][0].temp).toBe(21.5);
    expect(plan.days[4]).toEqual([{ t: "05:00", temp: 19 }]);
    expect(Object.keys(plan.exceptions)).toEqual(["2026-12-24", "2026-12-31"]);
  });

  test("the same day changed on both sides: asks first", async ({ page }) => {
    await open(page);
    const r = await editThursday(page);
    await elsewhere(page, 3);
    await r.getByRole("button", { name: "Speichern" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Der Plan wurde inzwischen geändert");
    await dialog.getByRole("button", { name: "Abbrechen" }).click();
    expect(await writes(page, "set_plan")).toEqual([]);
    await r.getByRole("button", { name: "Speichern" }).click();
    await dialog.getByRole("button", { name: "Meine Änderung speichern" }).click();
    await expect.poll(() => writes(page, "set_plan")).toHaveLength(1);
    const [{ plan }] = await writes(page, "set_plan");
    expect(plan.days[3][0].temp).toBe(21.5);
    expect(plan.enabled).toBe(false);
  });

  test("pausing uses the room's switch and leaves the plan alone", async ({ page }) => {
    await open(page);
    await addPlanSwitch(page);
    await room(page).getByRole("switch").click();
    await expect.poll(() => writes(page, "turn_off")).toHaveLength(1);
    expect(await writes(page, "set_plan")).toEqual([]);
    await expect(room(page)).toHaveClass(/paused/);
  });

  test("pausing while editing is not undone by saving", async ({ page }) => {
    await open(page);
    await addPlanSwitch(page);
    const r = await editThursday(page);
    await r.getByRole("switch").click();
    await expect(r).toHaveClass(/paused/);
    await r.getByRole("button", { name: "Speichern" }).click();
    await expect.poll(() => writes(page, "set_plan")).toHaveLength(1);
    expect((await writes(page, "set_plan"))[0].plan.enabled).toBe(false);
  });
});

test.describe("several presses and failed writes", () => {
  const openSettings = async (page: Page): Promise<void> => {
    await page.getByRole("button", { name: "Einstellungen" }).click();
    const closed = page.locator(".sgroup.closed .shead");
    while (await closed.count()) await closed.first().click();
  };
  const setMock = (page: Page, values: Record<string, unknown>): Promise<void> =>
    page.evaluate((v) => {
      Object.assign((window as Win).hass, v);
    }, values);

  test("fast clicks on a number add up and are sent once", async ({ page }) => {
    await open(page);
    await setMock(page, { writeDelay: 2000 });
    await openSettings(page);
    const boost = page.locator(".srow", { hasText: "Dauer" }).last().locator(".stepper");
    const more = boost.getByRole("button", { name: "mehr" });
    await more.click();
    await more.click();
    await more.click();
    const shown = await boost.locator(".tnow").innerText();
    expect(parseInt(shown)).toBeGreaterThan(40);
    await page.clock.runFor(1000);
    await expect.poll(() => writes(page, "set_settings")).toHaveLength(1);
    await expect(boost.locator(".tnow")).toHaveText(shown);
    await page.clock.runFor(3000);
    await expect(boost.locator(".tnow")).toHaveText(shown);
  });

  test("a failed select, preset and room order go back", async ({ page }) => {
    await open(page);
    await setMock(page, { failWrites: true });
    const order = (): Promise<(string | null)[]> =>
      page.locator(".orow").evaluateAll((rows) => rows.map((r) => r.getAttribute("data-entity")));
    await openSettings(page);
    const before = await order();
    await page.locator(".ohandle").first().press("ArrowDown");
    await expect(page.getByRole("alert").filter({ hasText: "Fehlgeschlagen" })).toBeVisible();
    await expect.poll(order).toEqual(before);
    const companion = page.locator(".srow", { hasText: "Companion App" }).locator("select");
    await companion.selectOption({ index: 1 });
    await expect(companion).toHaveValue("");
    const r = room(page);
    await r.locator(".name").click();
    await r.locator("summary", { hasText: "Jetzt" }).click();
    const preset = r.getByLabel("Preset");
    await preset.selectOption("eco");
    await expect(preset).toHaveValue("none");
  });
});

test.describe("connection", () => {
  for (const [query, name] of [
    ["", "week card"],
    ["?card=overview-card", "overview card"],
    ["?card=heat-source-card", "boiler card"],
  ] as const) {
    test(`the ${name} says how old its state is`, async ({ page }) => {
      await open(page, query);
      await page.evaluate(() => (window as Win).hass.disconnect());
      const note = page.getByText("Keine Verbindung – Stand von 10:30");
      await expect(note).toBeVisible();
      await page.evaluate(() => (window as Win).hass.reconnect());
      await page.clock.runFor(500);
      await expect(note).toHaveCount(0);
    });
  }
});

test("the pipes move in steps and stop while the card is out of sight", async ({ page }) => {
  await open(page, "?card=overview-card&s=overview");
  const animations = (): Promise<{ state: string; easing: string }[]> =>
    page.evaluate(() =>
      (window as Win).card.shadowRoot
        .querySelector(".pipes")
        .getAnimations({ subtree: true })
        .map((a: any) => ({
          state: a.playState,
          easing: getComputedStyle(a.effect.target).animationTimingFunction,
        })),
    );
  await expect.poll(async () => (await animations()).length).toBeGreaterThan(0);
  for (const a of await animations()) {
    expect(a.state).toBe("running");
    expect(a.easing).toMatch(/^steps/);
  }
  await page.evaluate(() => {
    (window as Win).card.style.marginTop = "4000px";
  });
  await expect.poll(async () => (await animations()).map((a) => a.state)).not.toContain("running");
});

test("a render while typing does not wipe the temperature", async ({ page }) => {
  await open(page);
  const r = await openEditor(page);
  const input = r.locator(".tval").first();
  await input.fill("25");
  await page.evaluate((id) => {
    const { hass, card } = window as Win;
    hass.states[id] = { ...hass.states[id], state: "auto" };
    card.hass = { ...hass };
    card.requestUpdate();
  }, ROOM);
  await page.clock.runFor(61_000);
  await expect(input).toHaveValue("25");
  await input.press("Tab");
  await expect(input).toHaveValue("25,0");
  await r.getByRole("button", { name: "Speichern" }).click();
  await expect.poll(() => writes(page, "set_plan")).toHaveLength(1);
  expect((await writes(page, "set_plan"))[0].plan.days[3][0].temp).toBe(25);
});

for (const event of ["pagehide", "visibilitychange"]) {
  test(`a debounced press is written on ${event}`, async ({ page }) => {
    await open(page);
    const r = room(page);
    await r.locator(".name").click();
    await r
      .getByRole("button", { name: /wärmer/ })
      .first()
      .click();
    await page.getByRole("button", { name: "Einstellungen" }).click();
    const closed = page.locator(".sgroup.closed .shead");
    while (await closed.count()) await closed.first().click();
    const boost = page.locator(".srow", { hasText: "Dauer" }).last();
    await boost.getByRole("button", { name: "mehr" }).click();
    // the clicks above took less than the debounce of the page clock
    await page.evaluate((type) => {
      Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
      (type === "pagehide" ? window : document).dispatchEvent(new Event(type));
    }, event);
    expect(await writes(page, "set_settings")).toHaveLength(1);
    expect(await writes(page, "set_temperature")).toHaveLength(1);
  });
}

for (const finish of [true, false]) {
  test(`edits made while the plan is saved stay (finish=${finish})`, async ({ page }) => {
    await open(page);
    const r = await openEditor(page);
    const warmer = r.locator(".slot").first().getByRole("button", { name: "wärmer" });
    await warmer.click();
    await page.evaluate(
      ([id, done]) => {
        const { hass, card } = window as Win;
        hass.writeDelay = 2000;
        void card.save(id, card.drafts[id], done);
      },
      [ROOM, finish] as const,
    );
    await warmer.click();
    await page.clock.runFor(3000);
    await expect(r.locator(".tval").first()).toHaveValue("22,0");
    await expect(r.getByRole("button", { name: "Speichern" })).toBeEnabled();
    expect((await writes(page, "set_plan"))[0].plan.days[3][0].temp).toBe(21.5);
  });
}

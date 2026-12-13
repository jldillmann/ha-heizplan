// Beta feedback: icons centred in their boxes, −/+ of the target at the room, compact end
// buttons, rooms without a plan. Runs in both projects (desktop and mobile) and with the
// stand-in for Home Assistant's <ha-icon> (ha-icon.js) as well as the card's SVG fallback.
import { expect, test, type Locator, type Page } from "@playwright/test";

const NOW = new Date("2026-12-10T10:30:00+01:00");
const WOHNZIMMER = '[data-room="climate.wohnzimmer"]';
const KUECHE = '[data-room="climate.kueche"]';
const TOLERANCE = 1;
const DEBOUNCE_MS = 600; // src/manual.ts

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

async function open(page: Page, scenario = "base", extra = ""): Promise<void> {
  await page.clock.setFixedTime(NOW);
  await page.goto(`/frontend/test/e2e/index.html?dark&s=${scenario}${extra}`);
  await expect(page.locator("heizplan-card .room").first()).toBeVisible();
}

const centre = (b: Box): { x: number; y: number } => ({
  x: b.x + b.width / 2,
  y: b.y + b.height / 2,
});

/** Box of the drawn glyph of an icon: the <svg> (inside ha-icon's shadow roots, if any). */
function glyphBox(icon: Locator): Promise<Box> {
  return icon.evaluate((el) => {
    let svg: Element | null = el instanceof SVGElement ? el : null;
    let node: Element | null = el;
    while (!svg && node?.shadowRoot) {
      const root: ShadowRoot = node.shadowRoot;
      svg = root.querySelector("svg");
      node = root.querySelector("ha-svg-icon");
    }
    const r = (svg ?? el).getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
}

/** Box of the text of an element (without its icon). */
function textBox(el: Locator): Promise<Box> {
  return el.evaluate((node) => {
    const range = document.createRange();
    const texts = [...node.childNodes].filter((n) => n.nodeType === 3 && n.textContent?.trim());
    const first = texts[0];
    const last = texts[texts.length - 1];
    if (!first || !last) throw new Error("no text");
    range.setStart(first, 0);
    range.setEnd(last, last.textContent?.length ?? 0);
    const r = range.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
}

type Win = Window & {
  hass: {
    calls: { service?: string; data?: { temperature?: number } }[];
    callWS: (message: { type: string; service?: string }) => Promise<unknown>;
  };
  card: { hass: unknown };
  release?: () => void;
};

/** set_temperature calls are recorded but only answered on `window.release()`. */
async function holdTemperatureCalls(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as Win;
    const original = w.hass.callWS.bind(w.hass);
    w.hass.callWS = (message) => {
      if (message.service !== "set_temperature") return original(message);
      void original(message); // records the call
      return new Promise((resolve) => {
        w.release = () => {
          resolve({ context: {}, response: null });
        };
      });
    };
    w.card.hass = { ...w.hass };
  });
}

/** Calls of `service` fail (and are not recorded). */
async function failCalls(page: Page, service: string): Promise<void> {
  await page.evaluate((name) => {
    const w = window as unknown as Win;
    const original = w.hass.callWS.bind(w.hass);
    w.hass.callWS = (message) =>
      message.service === name ? Promise.reject(new Error("Testfehler")) : original(message);
    w.card.hass = { ...w.hass };
  }, service);
}

const sentTemperatures = (page: Page): Promise<(number | undefined)[]> =>
  page.evaluate(() =>
    (window as unknown as Win).hass.calls
      .filter((c) => c.service === "set_temperature")
      .map((c) => c.data?.temperature),
  );

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox();
  if (!box) throw new Error("element has no box");
  return box;
}

function expectCentred(a: Box, b: Box, what: string, axes: "xy" | "y" = "xy"): void {
  const ca = centre(a);
  const cb = centre(b);
  expect(Math.abs(ca.y - cb.y), `${what}: vertical centre`).toBeLessThanOrEqual(TOLERANCE);
  if (axes === "xy")
    expect(Math.abs(ca.x - cb.x), `${what}: horizontal centre`).toBeLessThanOrEqual(TOLERANCE);
}

for (const icons of ["ha-icon", "fallback"] as const) {
  const extra = icons === "fallback" ? "&fallback" : "";

  test.describe(`icons are centred (${icons})`, () => {
    test("ring symbol in the centre of the ring, also offline", async ({ page }) => {
      for (const scenario of ["base", "offline"]) {
        await open(page, scenario, extra);
        const rings = page.locator("heizplan-card .room .ring");
        expect(await rings.count()).toBeGreaterThan(0);
        for (const ring of await rings.all()) {
          const circle = await boxOf(ring.locator("svg").first());
          const glyph = await glyphBox(ring.locator(".flame .ic"));
          expectCentred(glyph, circle, `ring ${scenario}`);
        }
      }
    });

    test("icon and text of buttons, chips and badges share their vertical centre", async ({
      page,
    }) => {
      await open(page, "base", extra);
      const card = page.locator("heizplan-card");
      // header: icon buttons centre their symbol, the "Zuhause" chip its icon and text
      for (const button of await card.locator(".top .icon").all())
        expectCentred(await glyphBox(button.locator(".ic")), await boxOf(button), "header icon");
      const home = card.locator(".top .pill");
      expectCentred(await glyphBox(home.locator(".ic")), await textBox(home), "Zuhause", "y");
      // badges with a symbol (boost, window)
      for (const badge of await card.locator(".room .badge:has(.ic)").all())
        expectCentred(await glyphBox(badge.locator(".ic")), await textBox(badge), "badge", "y");

      const room = card.locator(WOHNZIMMER);
      await room.locator(".name").click();
      for (const name of ["Wochenplan bearbeiten", "Boost"]) {
        const button = room.locator(".actions .btn", { hasText: name });
        const glyph = await glyphBox(button.locator(".ic"));
        expectCentred(glyph, await textBox(button), name, "y");
        expectCentred(glyph, await boxOf(button), `${name} in its button`, "y");
      }
      for (const button of await room.locator(".qbtn:visible, .chev").all())
        expectCentred(await glyphBox(button.locator(".ic")), await boxOf(button), "icon button");
    });
  });
}

test.describe("end a manual change or boost", () => {
  test("compact, as high as the chip and on its centre line; still a 40 px target", async ({
    page,
  }) => {
    await open(page, "absence-boost");
    for (const [room, label] of [
      ['[data-room="climate.bad"]', "Boost beenden"],
      [WOHNZIMMER, "Manuell beenden"],
    ] as const) {
      const status = page.locator(`${room} .status`);
      const button = status.getByRole("button", { name: label });
      const drawn = await boxOf(button.locator(".endbody"));
      const chip = await boxOf(status.locator(".badge").first());
      expect(Math.abs(drawn.height - chip.height), `${label} height`).toBeLessThanOrEqual(1);
      expectCentred(drawn, chip, label, "y");
      expect(drawn.width, `${label} width`).toBeLessThan(110);
      const target = await boxOf(button);
      expect(target.height).toBeGreaterThanOrEqual(39.5);
      expect(target.width).toBeGreaterThanOrEqual(39.5);
    }
  });
});

test.describe("−/+ of the target at the room", () => {
  test("in the head on wide cards, on top of the opened room on narrow ones", async ({
    page,
  }, info) => {
    await open(page);
    const room = page.locator(WOHNZIMMER);
    const head = room.locator(".qstep.head");
    const top = room.locator(".qstep.top");
    if (info.project.name === "desktop") {
      await expect(head).toBeVisible();
      // beside the temperatures, on their line
      const temps = await boxOf(room.locator(".temps"));
      const step = await boxOf(head);
      expect(step.x).toBeGreaterThanOrEqual(temps.x + temps.width - 1);
      await room.locator(".name").click();
      await expect(top).toBeHidden();
    } else {
      await expect(head).toBeHidden();
      await room.locator(".name").click();
      await expect(top).toBeVisible();
      // first thing of the opened room, before the week and the actions
      const step = await boxOf(top);
      expect(step.y).toBeLessThan((await boxOf(room.locator(".wk"))).y);
      for (const b of await top.locator(".qbtn").all()) {
        const box = await boxOf(b);
        expect(box.height).toBeGreaterThanOrEqual(39.5);
        expect(box.width).toBeGreaterThanOrEqual(39.5);
      }
    }
  });

  test("rapid presses send the final value once, inside the thermostat's range", async ({
    page,
  }) => {
    await open(page);
    await page.evaluate(() => {
      const w = window as unknown as {
        hass: { states: Record<string, { attributes: Record<string, unknown> }> };
        card: { hass: unknown };
      };
      const attrs = w.hass.states["climate.wohnzimmer"]?.attributes;
      if (attrs) attrs.max_temp = 19;
      w.card.hass = { ...w.hass };
    });
    const room = page.locator(WOHNZIMMER);
    await room.locator(".name").click();
    const warmer = room.getByRole("button", { name: "Wohnzimmer wärmer" });
    await warmer.click();
    await warmer.click(); // 18 → 18.5 → 19: the maximum
    await expect(room.locator(".temps .sub")).toContainText("Soll 19,0°");
    await expect(warmer).toBeDisabled(); // at the thermostat's maximum
    const sent = (): Promise<unknown[]> =>
      page.evaluate(() =>
        (
          window as unknown as { hass: { calls: { service?: string; data?: unknown }[] } }
        ).hass.calls
          .filter((c) => c.service === "set_temperature")
          .map((c) => c.data),
      );
    await expect.poll(sent).toEqual([{ entity_id: "climate.wohnzimmer", temperature: 19 }]);
    // nothing follows once the presses stopped
    await page.waitForTimeout(DEBOUNCE_MS + 400);
    expect(await sent()).toHaveLength(1);
  });

  test("a press while a call is in flight continues from the pending value", async ({ page }) => {
    await open(page);
    await holdTemperatureCalls(page);
    const room = page.locator(WOHNZIMMER);
    await room.locator(".name").click();
    const warmer = room.getByRole("button", { name: "Wohnzimmer wärmer" });
    await warmer.click(); // 18 → 18.5
    await expect.poll(() => sentTemperatures(page)).toEqual([18.5]);
    await warmer.click(); // in flight: continues from 18.5, not from the thermostat's 18
    await expect(room.locator(".temps .sub")).toContainText("Soll 19,0°");
    await page.evaluate(() => {
      (window as unknown as { release: () => void }).release();
    });
    // the first call returned without the state changing: the display does not jump back
    await expect(room.locator(".temps .sub")).toContainText("Soll 19,0°");
    await expect.poll(() => sentTemperatures(page)).toEqual([18.5, 19]);
  });

  test("a failed call reports the error and shows the thermostat's target again", async ({
    page,
  }) => {
    await open(page);
    await failCalls(page, "set_temperature");
    const room = page.locator(WOHNZIMMER);
    await room.locator(".name").click();
    await room.getByRole("button", { name: "Wohnzimmer wärmer" }).click();
    await expect(room.locator(".temps .sub")).toContainText("Soll 18,5°");
    await expect(page.locator("heizplan-card .alert")).toContainText("Fehlgeschlagen");
    await expect(room.locator(".temps .sub")).toContainText("Soll 18,0°");
  });

  test("hidden while the thermostat is offline", async ({ page }) => {
    await open(page, "offline");
    const room = page.locator('[data-room="climate.bad"]');
    await expect(room.locator(".qstep")).toHaveCount(0);
    await room.locator(".name").click();
    await expect(room.locator(".qstep")).toHaveCount(0);
  });
});

test.describe("room rows: the temperatures stay in one column", () => {
  // base: boost button on one row only, a boost and a paused room; absence-boost: boost and
  // manual with long target lines; offline: no −/+; noplan: a room without plan
  for (const scenario of ["base", "absence-boost", "offline", "noplan", "many"]) {
    test(`same left and right edge in every row (${scenario})`, async ({ page }) => {
      await open(page, scenario);
      const temps = await page.locator("heizplan-card .room .temps").all();
      expect(temps.length).toBeGreaterThan(2);
      const boxes = await Promise.all(temps.map((t) => boxOf(t)));
      const first = boxes[0] as Box;
      for (const b of boxes) {
        expect(Math.abs(b.x - first.x), "left edge").toBeLessThanOrEqual(0.5);
        expect(Math.abs(b.x + b.width - (first.x + first.width)), "right edge").toBeLessThanOrEqual(
          0.5,
        );
      }
      // current over target, both inside the block
      for (const t of temps) {
        const block = await boxOf(t);
        const big = await boxOf(t.locator(".big"));
        const sub = await boxOf(t.locator(".sub"));
        expect(sub.y).toBeGreaterThanOrEqual(big.y + big.height - 1);
        expect(sub.x).toBeGreaterThanOrEqual(block.x - 0.5);
        expect(sub.x + sub.width).toBeLessThanOrEqual(block.x + block.width + 0.5);
      }
    });
  }
});

test.describe("desktop room rows", () => {
  test("−/+, switch and chevron line up across rooms with and without boost", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "desktop", "a wide card only");
    await open(page, "noplan");
    for (const part of [".qstep.head", ".ctl .swwrap", ".ctl .chev"]) {
      const xs = new Set<number>();
      for (const el of await page.locator(`heizplan-card .room ${part}`).all())
        xs.add(Math.round((await boxOf(el)).x));
      expect([...xs], part).toHaveLength(1);
    }
  });
});

test.describe("room without a stored plan", () => {
  test("shows the template as inactive; the switch adopts it with a confirmation", async ({
    page,
  }) => {
    await open(page, "noplan");
    const room = page.locator(KUECHE);
    await expect(room).toHaveClass(/template/);
    await expect(room.locator(".badge")).toHaveText("Vorlage – nicht aktiv");
    const opacity = await room
      .locator(".mini .bar")
      .evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(opacity).toBeLessThan(0.6);
    const toggle = room.getByRole("switch", { name: "Plan aktiv: Küche" });
    await expect(toggle).toBeEnabled();
    await toggle.click();
    const saved = (): Promise<unknown> =>
      page.evaluate(
        () =>
          (
            window as unknown as {
              hass: { calls: { service?: string; data?: { entity_id?: string } }[] };
            }
          ).hass.calls.find(
            (c) => c.service === "set_plan" && c.data?.entity_id === "climate.kueche",
          )?.data,
      );
    await expect
      .poll(saved)
      .toMatchObject({ entity_id: "climate.kueche", plan: { enabled: true } });
    await expect(page.locator("heizplan-card .alert.ok")).toContainText("Standardplan");
    await expect(room).not.toHaveClass(/template/);
    await expect(toggle).toHaveAttribute("aria-checked", "true");
  });

  test("adopting while the editor is open saves the draft and leaves nothing unsaved", async ({
    page,
  }) => {
    await open(page, "noplan");
    const room = page.locator(KUECHE);
    await room.locator(".name").click();
    await room.getByRole("button", { name: "Plan anlegen" }).click();
    await room.locator(".editor").getByRole("button", { name: "wärmer" }).first().click();
    await expect(room.getByText("ungespeichert")).toBeVisible();
    await room.getByRole("switch", { name: "Plan aktiv: Küche" }).click();
    await expect(page.locator("heizplan-card .alert.ok")).toContainText("Plan für Küche");
    await expect(room.getByText("ungespeichert")).toHaveCount(0);
    await expect(room.locator(".editor")).toBeVisible(); // the editor stays open
    const plan = await page.evaluate(
      () =>
        (
          window as unknown as {
            hass: { calls: { service?: string; data?: { plan?: { enabled?: boolean } } }[] };
          }
        ).hass.calls.find((c) => c.service === "set_plan")?.data?.plan,
    );
    expect(plan?.enabled).toBe(true);
  });

  test("a failed adoption leaves the switch off and the template inactive", async ({ page }) => {
    await open(page, "noplan");
    await failCalls(page, "set_plan");
    const room = page.locator(KUECHE);
    const toggle = room.getByRole("switch", { name: "Plan aktiv: Küche" });
    await toggle.click();
    await expect(page.locator("heizplan-card .alert")).toContainText("Fehlgeschlagen");
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expect(room).toHaveClass(/template/);
  });
});

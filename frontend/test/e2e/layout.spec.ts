// Beta feedback: icons centred in their boxes, −/+ of the target at the room, compact end
// buttons, rooms without a plan. Runs in both projects (desktop and mobile) and with the
// stand-in for Home Assistant's <ha-icon> (ha-icon.js) as well as the card's SVG fallback.
import { expect, test, type Locator, type Page } from "@playwright/test";

const NOW = new Date("2026-12-10T10:30:00+01:00");
const WOHNZIMMER = '[data-room="climate.wohnzimmer"]';
const KUECHE = '[data-room="climate.kueche"]';
const TOLERANCE = 1;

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
    for (let i = 0; i < 4; i++) await warmer.click();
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
  });

  test("hidden while the thermostat is offline", async ({ page }) => {
    await open(page, "offline");
    const room = page.locator('[data-room="climate.bad"]');
    await expect(room.locator(".qstep")).toHaveCount(0);
    await room.locator(".name").click();
    await expect(room.locator(".qstep")).toHaveCount(0);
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
});

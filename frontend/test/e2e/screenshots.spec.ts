// Screenshots for review (desktop/mobile × light/dark), written to docs/screenshots/.
// Also checks that nothing scrolls horizontally in any of the views.
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";

const OUT = "../docs/screenshots";
const NOW = new Date("2026-12-10T10:30:00+01:00");
const WOHNZIMMER = '[data-room="climate.wohnzimmer"]';

const noHorizontalScroll = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

/** Make the viewport as tall as the page, so that the sticky editor footer sits at the end. */
async function fitHeight(page: Page): Promise<void> {
  const width = page.viewportSize()?.width ?? 1280;
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width, height: Math.max(400, height) });
}

for (const theme of ["light", "dark"] as const) {
  const query = theme === "dark" ? "?dark" : "";

  test.describe(theme, () => {
    test.beforeAll(() => {
      mkdirSync(OUT, { recursive: true });
    });

    async function open(page: Page, file = "index.html", scenario = "base"): Promise<void> {
      await page.clock.setFixedTime(NOW);
      const sep = query ? "&" : "?";
      await page.goto(
        `/frontend/test/e2e/${file}${query}${file === "index.html" ? `${sep}s=${scenario}` : ""}`,
      );
    }

    test("screenshots of the card", async ({ page }, info) => {
      const shot = async (name: string): Promise<void> => {
        expect(await noHorizontalScroll(page)).toBe(true);
        await fitHeight(page);
        await page.screenshot({
          path: `${OUT}/${name}-${info.project.name}-${theme}.png`,
          fullPage: true,
        });
      };
      await open(page);
      await expect(page.locator("heizplan-card .room")).toHaveCount(3);
      await shot("overview");

      const room = page.locator(WOHNZIMMER);
      await room.locator(".name").click();
      await room.getByText("Verlauf Soll/Ist").click();
      await expect(room.locator(".chart path.ist")).toHaveCount(1);
      await room.locator(".wk .d").nth(0).focus(); // tooltip of the first row
      await shot("week");

      await room.getByRole("button", { name: "Wochenplan bearbeiten" }).click();
      await room.locator(".knob").first().focus();
      await shot("editor");
      await room.getByRole("button", { name: "Abbrechen" }).click();
      await room.locator(".name").click(); // close

      const card = page.locator("heizplan-card");
      await card.getByRole("button", { name: "Einstellungen" }).click();
      const order = card.getByRole("button", { name: /^Reihenfolge der Räume/ });
      if ((await order.getAttribute("aria-expanded")) === "false") await order.click();
      await expect(card.locator(".orow")).toHaveCount(3);
      await shot("settings-order");
    });

    test("screenshots of the UX scenarios", async ({ page }, info) => {
      const shot = async (name: string): Promise<void> => {
        expect(await noHorizontalScroll(page)).toBe(true);
        await fitHeight(page);
        await page.screenshot({
          path: `${OUT}/${name}-${info.project.name}-${theme}.png`,
          fullPage: true,
        });
      };
      const card = page.locator("heizplan-card");
      const wohnzimmer = page.locator(WOHNZIMMER);

      await open(page, "index.html", "absence");
      await expect(card.locator(".room")).toHaveCount(3);
      await shot("ux-absence");
      await wohnzimmer.locator(".name").click();
      const bar = wohnzimmer.locator(".wk .wrow").first().locator(".b");
      const box = await bar.boundingBox();
      if (!box) throw new Error("no layout");
      await page.mouse.click(box.x + box.width * 0.3, box.y + box.height / 2);
      await expect(wohnzimmer.locator(".tip.rowtip")).toBeVisible();
      await shot("ux-absence-week");

      await open(page, "index.html", "absence-boost");
      await expect(
        card.locator(".room .status", { hasText: "danach geplante Abwesenheit" }),
      ).toBeVisible();
      await shot("ux-absence-boost");

      await open(page, "index.html", "offline");
      await expect(card.locator(".room.offline")).toHaveCount(1);
      await shot("ux-offline");

      await open(page, "index.html", "many");
      await expect(card.locator(".room")).toHaveCount(8);
      await shot("ux-many");

      await open(page, "index.html", "empty");
      await expect(card.getByText("Noch keine Thermostate")).toBeVisible();
      await shot("ux-empty");

      await open(page, "index.html", "loading");
      await expect(card.locator(".room.skel")).toHaveCount(3);
      await shot("ux-loading");

      await open(page, "index.html", "base");
      await wohnzimmer.locator(".name").click();
      await wohnzimmer.getByRole("button", { name: "Wochenplan bearbeiten" }).click();
      const track = await wohnzimmer.locator(".daybar .track").boundingBox();
      const knob = await wohnzimmer.locator(".knob").first().boundingBox();
      if (!track || !knob) throw new Error("no layout");
      await page.mouse.move(track.x + (360 / 1440) * track.width, knob.y + knob.height / 2);
      await page.mouse.down();
      await page.mouse.move(track.x + (405 / 1440) * track.width, knob.y + knob.height / 2, {
        steps: 4,
      });
      await page.mouse.up();
      await expect(wohnzimmer.locator(".dhint")).toBeVisible();
      await shot("ux-editor-hint");
    });

    test("screenshot of the heat source card", async ({ page }, info) => {
      await open(page, "index.html", "heat-source&card=heat-source-card");
      await expect(page.locator("heizplan-heat-source-card path.hflow")).toHaveCount(1);
      expect(await noHorizontalScroll(page)).toBe(true);
      await fitHeight(page);
      await page.screenshot({
        path: `${OUT}/therme-${info.project.name}-${theme}.png`,
        fullPage: true,
      });
    });

    test("screenshot of the tile feature", async ({ page }, info) => {
      await open(page, "tile.html");
      await expect(page.locator("heizplan-timeline .tf")).toHaveCount(2);
      await expect(page.locator("heizplan-timeline").first()).toContainText(
        "Plan · ab 16:30 21,5°",
      );
      // one statement per tile: the plan, or the status that overrides it
      await expect(page.locator("heizplan-timeline").first()).not.toContainText("Status:");
      await expect(page.locator("heizplan-timeline").nth(1)).toContainText("Boost bis");
      expect(await noHorizontalScroll(page)).toBe(true);
      await page.screenshot({
        path: `${OUT}/tile-${info.project.name}-${theme}.png`,
        fullPage: true,
      });
    });
  });
}

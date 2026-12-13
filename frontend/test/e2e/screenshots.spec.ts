// Screenshots for review (desktop/mobile × light/dark), written to docs/screenshots/.
// Also checks that nothing scrolls horizontally in any of the views.
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";

const OUT = "../docs/screenshots";
const NOW = new Date("2026-12-10T10:30:00+01:00");
const WOHNZIMMER = '[data-room="climate.wohnzimmer"]';

const noHorizontalScroll = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

for (const theme of ["light", "dark"] as const) {
  const query = theme === "dark" ? "?dark" : "";

  test.describe(theme, () => {
    test.beforeAll(() => {
      mkdirSync(OUT, { recursive: true });
    });

    async function open(page: Page, file = "index.html"): Promise<void> {
      await page.clock.setFixedTime(NOW);
      await page.goto(`/frontend/test/e2e/${file}${query}`);
    }

    test("screenshots of the card", async ({ page }, info) => {
      const shot = async (name: string): Promise<void> => {
        expect(await noHorizontalScroll(page)).toBe(true);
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

    test("screenshot of the tile feature", async ({ page }, info) => {
      await open(page, "tile.html");
      await expect(page.locator("heizplan-timeline .tf")).toHaveCount(2);
      await expect(page.locator("heizplan-timeline").first()).toContainText(
        "Plan · ab 16:30 21,5°",
      );
      await expect(page.locator("heizplan-timeline").first()).toContainText("Status: Plan");
      await expect(page.locator("heizplan-timeline").nth(1)).toContainText("Status: Boost");
      expect(await noHorizontalScroll(page)).toBe(true);
      await page.screenshot({
        path: `${OUT}/tile-${info.project.name}-${theme}.png`,
        fullPage: true,
      });
    });
  });
}

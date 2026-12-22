// The dialog of a room with the Better Thermostat card (a stub), desktop and mobile.
import { expect, test, type Page } from "@playwright/test";

const NOW = new Date("2026-12-10T10:30:00+01:00");
const TAG = "better-thermostat-normal-climate-card";

type Win = Window & {
  hass: {
    states: Record<string, { attributes: Record<string, unknown> }>;
    calls: { type?: string; entityId?: string }[];
  };
  card: { hass: object; setConfig(config: object): void };
};

async function open(page: Page, query = ""): Promise<void> {
  await page.clock.setFixedTime(NOW);
  await page.goto(`/frontend/test/e2e/index.html?s=overview&card=overview-card${query}`);
  await expect(page.locator("heizplan-overview-card .tile")).toHaveCount(5);
}

/** Registered after the card, as HACS resources may be. */
const defineStub = (page: Page, broken = false): Promise<void> =>
  page.evaluate(
    ([tag, fails]) => {
      customElements.define(
        tag,
        class extends HTMLElement {
          entity = "";
          setConfig(config: { type: string; entity: string }): void {
            if (fails) throw new Error("broken");
            this.entity = config.entity;
          }
          set hass(hass: Win["hass"]) {
            const current = hass.states[this.entity]?.attributes.current_temperature;
            this.textContent = `Stub ${this.entity}: ${String(current)}`;
            if (this.querySelector("button")) return;
            const b = document.createElement("button");
            b.textContent = "intern";
            b.addEventListener("click", () => {
              this.dispatchEvent(
                new CustomEvent("hass-more-info", {
                  detail: { entityId: this.entity },
                  bubbles: true,
                  composed: true,
                }),
              );
            });
            this.append(b);
          }
        },
      );
    },
    [TAG, broken] as const,
  );

const moreInfos = (page: Page): Promise<(string | undefined)[]> =>
  page.evaluate(() =>
    (window as unknown as Win).hass.calls
      .filter((c) => c.type === "more-info")
      .map((c) => c.entityId),
  );

test("shows the Better Thermostat card and passes updates on", async ({ page }) => {
  await open(page);
  await defineStub(page);
  const card = page.locator("heizplan-overview-card");
  const tile = card.locator('.tile[data-room="climate.bad"]');
  await tile.click();
  const dialog = card.getByRole("dialog", { name: "Badezimmer" });
  await expect(dialog.locator(TAG)).toContainText("Stub climate.bad: 22.1");
  expect(await moreInfos(page)).toEqual([]);
  await page.evaluate(() => {
    const w = window as unknown as Win;
    const old = w.hass.states["climate.bad"] as Win["hass"]["states"][string];
    w.hass.states["climate.bad"] = {
      ...old,
      attributes: { ...old.attributes, current_temperature: 23.4 },
    };
    w.card.hass = { ...w.hass };
  });
  await expect(dialog.locator(TAG)).toContainText("23.4");
  const box = await dialog.getByRole("button", { name: "Schließen" }).boundingBox();
  expect(Math.min(box?.width ?? 0, box?.height ?? 0)).toBeGreaterThanOrEqual(40);

  await page.keyboard.press("Escape");
  await expect(card.getByRole("dialog")).toHaveCount(0);
  await expect(tile).toBeFocused();

  await tile.click();
  await dialog.getByRole("button", { name: "Schließen" }).click();
  await expect(card.getByRole("dialog")).toHaveCount(0);

  await tile.click();
  // a tap inside keeps it, one on the backdrop closes it
  await dialog.locator("h2").click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(3, 3);
  await expect(card.getByRole("dialog")).toHaveCount(0);
  expect(await moreInfos(page)).toEqual([]);
});

test("closes before the dialog of Home Assistant opens", async ({ page }) => {
  await open(page);
  await defineStub(page);
  const card = page.locator("heizplan-overview-card");
  const tile = card.locator('.tile[data-room="climate.bad"]');
  for (const name of ["Weitere Infos", "intern"]) {
    await tile.click();
    await card.getByRole("dialog").getByRole("button", { name }).click();
    await expect(card.getByRole("dialog")).toHaveCount(0);
  }
  expect(await moreInfos(page)).toEqual(["climate.bad", "climate.bad"]);
});

test("without the card, with a broken one or by option: the normal dialog", async ({ page }) => {
  await open(page);
  const card = page.locator("heizplan-overview-card");
  const tile = card.locator('.tile[data-room="climate.bad"]');
  await tile.click();
  expect(await moreInfos(page)).toEqual(["climate.bad"]);
  await defineStub(page, true);
  await tile.click();
  await expect(card.getByRole("dialog")).toHaveCount(0);
  expect(await moreInfos(page)).toHaveLength(2);

  await open(page);
  await defineStub(page);
  await page.evaluate(() => {
    (window as unknown as Win).card.setConfig({
      type: "custom:heizplan-overview-card",
      room_dialog: "more-info",
    });
  });
  await tile.click();
  await expect(card.getByRole("dialog")).toHaveCount(0);
  expect(await moreInfos(page)).toEqual(["climate.bad"]);
});

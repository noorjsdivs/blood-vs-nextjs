import { type App, buyButton, expect, left, openDrop, type Page, shopper, size, test } from "./app.ts";

const sell = async (app: App, n: number, count: number, from = 100) => {
  for (let i = 0; i < count; i++) expect((await app.buy("switchback", `size=${n}`, shopper(from + i))).where).toContain("/pairs/");
};
// Inside the page's content: Next.js adds a hidden alert of its own that reads out page changes.
const alert = (page: Page) => page.locator("main").getByRole("alert");
const status = (page: Page, text: string) => expect(page.getByText(text, { exact: true })).toBeVisible();

test("home shows every drop and its real stock", async ({ app, page }) => {
  await app.buy("switchback", "size=42");
  await page.goto("/");
  await expect(page).toHaveTitle("Hundred");
  for (const text of ["99 pairs left", "Sold out", "Opens next", "Opens after Night Bus", "$140", "$120", "$160", "$130"]) await status(page, text);
  await page.getByRole("link", { name: /^Switchback/ }).click();
  await expect(page).toHaveURL(/\/drops\/switchback$/);
  await expect(page).toHaveTitle("Switchback | Hundred");
  await expect(left(page)).toHaveText("99");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("you can buy, see your pair, and come back to it", async ({ app, page }) => {
    await page.goto("/drops/switchback");
    await expect(buyButton(page)).toHaveText("Buy for $140");
    await buyButton(page).click();
    await expect(page).toHaveURL(/\/drops\/switchback$/); // the browser asks for a size
    await size(page, 42).click();
    await buyButton(page).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pair 1 of 100 is yours");
    await expect(page.locator("dl")).toContainText("Switchback");
    await expect(page.locator("dl")).toContainText("42");
    await expect(page.locator("dl")).toContainText("$140");
    await page.getByRole("link", { name: "Watch the rest sell" }).click();
    await status(page, "Pair 1 is yours.");
    await expect(left(page)).toHaveText("99");
    expect(app.sql("SELECT count(*) AS n FROM orders WHERE drop_id = 1")).toMatchObject([{ n: 1 }]);
  });
});

test("picking a size updates the text and the button, and buying works", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && !m.location().url.endsWith("/favicon.ico") && errors.push(m.text()));
  await openDrop(page);
  await status(page, "Pick one. Each box is one pair.");
  await status(page, "1 person here");
  await size(page, 42).click();
  await status(page, "Size 42: 16 pairs left.");
  await expect(buyButton(page)).toHaveText("Buy size 42 for $140");
  await buyButton(page).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pair 1 of 100 is yours");
  expect(errors).toEqual([]);
});

test("the picked size is lime, also while the mouse is still on it", async ({ page }) => {
  await openDrop(page);
  const color = () => size(page, 42).locator(".box").first().evaluate((e) => getComputedStyle(e, "::before").backgroundColor);
  await size(page, 42).hover();
  await expect.poll(color).toBe("rgb(244, 245, 240)");
  await size(page, 42).click();
  await expect.poll(color).toBe("rgb(200, 255, 61)");
});

test("a size picked before the code arrives can still be bought", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((r) => (release = r));
  await page.route(/\.(wasm|js)(\?|$)/, async (route) => { await held; await route.continue(); });
  await page.goto("/drops/switchback", { waitUntil: "commit" });
  await size(page, 45).click();
  const stream = page.waitForResponse((r) => r.url().endsWith("/live"));
  release();
  await stream;
  await expect(page.locator('input[value="45"]')).toBeChecked();
  await buyButton(page).click();
  await expect(page.locator("dl")).toContainText("45");
});

test("stock moves in a second window", async ({ app, browser, page }) => {
  const other = await browser.newPage();
  await openDrop(page);
  await other.goto(`${app.url}/drops/switchback`);
  await status(page, "2 people here");
  await size(other, 38).click();
  await buyButton(other).click();
  await expect(left(page)).toHaveText("99");
  await expect(size(page, 38).locator("[data-sold]")).toHaveCount(1);
  await expect(page.getByRole("radio", { name: "Size 38, 3 pairs left" })).toBeEnabled();
  await other.close();
});

test("your size sells out while you look", async ({ app, page }) => {
  await openDrop(page);
  await size(page, 47).click();
  await status(page, "Size 47: 4 pairs left.");
  await sell(app, 47, 4);
  await expect(alert(page)).toHaveText("Pick another size.");
  await expect(buyButton(page)).toHaveText("Size 47 just sold out");
  await expect(buyButton(page)).toBeDisabled();
  await expect(page.getByRole("radio", { name: "Size 47, sold out" })).toBeDisabled();
  await size(page, 46).click();
  await expect(alert(page)).toHaveCount(0);
  await expect(buyButton(page)).toHaveText("Buy size 46 for $140");
  await expect(buyButton(page)).toBeEnabled();
});

test("someone was faster", async ({ app, page }) => {
  await page.route("**/live", (r) => r.abort()); // this window doesn't hear about the sale
  await page.goto("/drops/switchback");
  await size(page, 47).click();
  await sell(app, 47, 4);
  await buyButton(page).click();
  await expect(page).toHaveURL(/\?late=47$/);
  await expect(alert(page)).toHaveText("Too late for 47. Pick another.");
  await expect(buyButton(page)).toHaveText("Buy for $140");
  await page.goto("/drops/switchback?late=99");
  await expect(alert(page)).toHaveCount(0);
});

test("a sold-out window comes back to life after a restock", async ({ app, page }) => {
  await page.goto("/drops/paperboy");
  await status(page, "All 100 are gone.");
  await expect(left(page)).toHaveText("0");
  await expect(buyButton(page)).toHaveCount(0);
  await expect(page.getByText("person here")).toBeVisible();
  expect(await app.restock("paperboy")).toBe(204);
  await expect(left(page)).toHaveText("100");
  await expect(buyButton(page)).toHaveText("Buy for $120");
});

test("every pair is listed in the order it sold, and yours is lime", async ({ app, page }) => {
  await page.goto("/drops/switchback/record");
  await expect(page).toHaveTitle("Every pair of Switchback | Hundred");
  await status(page, "Nobody has bought a pair yet. All 100 are waiting.");
  await sell(app, 43, 2);
  await openDrop(page);
  await size(page, 38).click();
  await buyButton(page).click();
  await page.getByRole("link", { name: "See every pair" }).click();
  await expect(page.getByText(/^3 sold, 97 left\. The newest sold \d+ seconds? after the first\.$/)).toBeVisible();
  const pairs = page.locator("main ol li");
  await expect(pairs).toHaveCount(100);
  expect((await pairs.allInnerTexts()).slice(0, 4).map((t) => t.split(/\s+/).slice(0, 2).join(" "))).toEqual(["1 43", "2 43", "3 38", "4 not"]);
  const color = (i: number) => pairs.nth(i).evaluate((e) => getComputedStyle(e).backgroundColor);
  expect([await color(0), await color(2), await color(3)]).toEqual(["rgb(244, 245, 240)", "rgb(200, 255, 61)", "rgba(0, 0, 0, 0)"]);
  await page.getByRole("link", { name: "Back to Switchback" }).click();
  await status(page, "Pair 3 is yours.");
});

test("a sold-out drop leads to its list, and an unknown shoe has none", async ({ app, page }) => {
  await page.goto("/drops/paperboy");
  await page.getByRole("link", { name: "See every pair", exact: true }).click();
  await status(page, "All 100 sold in 41 seconds.");
  await expect(page.locator("main ol li").getByText("not sold")).toHaveCount(0);
  await page.goto("/drops/nightbus/record");
  await status(page, "This drop hasn't opened yet. All 100 pairs are waiting.");
  expect((await fetch(`${app.url}/drops/nope/record`)).status).toBe(404);
});

test("below the fold: the shoe's story, a size guide and the way to every pair", async ({ page }) => {
  await openDrop(page);
  const about = page.getByRole("complementary", { name: "About Switchback" });
  await expect(about).toContainText("Red suede with a cream leather stripe");
  await expect(about.getByText("26.5 cm")).toBeVisible();
  await expect(about).not.toBeInViewport();
  await about.getByRole("link", { name: "See every pair, in the order they sold" }).click();
  await expect(page).toHaveURL(/\/drops\/switchback\/record$/);
});

test("a drop that isn't open can't be bought", async ({ page }) => {
  await openDrop(page, "nightbus");
  await status(page, "This drop hasn't opened yet.");
  await expect(buyButton(page)).toHaveCount(0);
  for (const radio of await page.getByRole("radio").all()) await expect(radio).toBeDisabled();
});

test("reconnects by itself, with the stock kept", async ({ app, page }) => {
  await openDrop(page);
  await sell(app, 43, 2);
  await expect(left(page)).toHaveText("98");
  await app.stop();
  await status(page, "Reconnecting. Stock may be out of date.");
  await app.start();
  await sell(app, 43, 1, 200);
  await expect(left(page)).toHaveText("97", { timeout: 20_000 });
  await status(page, "1 person here");
});

test("keyboard only", async ({ page }) => {
  await openDrop(page);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radio").first()).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('input[value="39"]')).toBeChecked();
  expect(await size(page, 39).evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("solid");
  await page.keyboard.press("Tab");
  await expect(buyButton(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("dl")).toContainText("39");
});

test("the theme button wins over the system and is kept", async ({ page }) => {
  const paper = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  await page.goto("/about");
  expect(await paper()).toBe("rgb(11, 12, 10)");
  await page.getByRole("button", { name: "Use light theme" }).click();
  await expect(page.getByRole("button", { name: "Use dark theme" })).toBeVisible();
  await expect(page).toHaveURL(/\/about$/);
  await page.goto("/drops/switchback");
  expect(await paper()).toBe("rgb(244, 245, 240)");
});

test("screen readers hear the stock, but not every sale", async ({ app, page }) => {
  await openDrop(page);
  const said = page.locator("main [role=status]");
  await expect(said).toHaveText("");
  await sell(app, 43, 3);
  await expect(left(page)).toHaveText("97");
  await expect(said).toHaveText("");
  await expect(said).toHaveText("97 pairs left.", { timeout: 13_000 });
});

test("boxes only move with transform and opacity, and not with reduced motion", async ({ page }) => {
  await openDrop(page);
  const motion = () => page.locator(".box").first().evaluate((e) => { const s = getComputedStyle(e, "::before"); return [s.transitionProperty, s.transitionDuration.split(", ")[0]]; });
  expect(await motion()).toEqual(["transform, opacity, background-color", "0.3s"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect((await motion())[1]).toBe("0.001s");
});

test("may be shown inside the stage, and nowhere else", async ({ app }) => {
  for (const path of ["/", "/about", "/drops/switchback", "/drops/switchback/record"]) {
    const { headers } = await fetch(app.url + path);
    expect(headers.get("content-security-policy")).toMatch(/frame-ancestors 'self' http:\/\/127\.0\.0\.1:4400(;|$)/);
    expect(headers.get("origin-agent-cluster")).toBe("?1");
  }
});

for (const [width, height] of [[360, 740], [390, 844], [720, 700], [768, 1024], [960, 880], [1024, 768], [1440, 900], [1920, 1080]] as const) {
  test(`fits at ${width} px`, async ({ app, page }) => {
    await page.setViewportSize({ width, height });
    await openDrop(page);
    await sell(app, 43, 1);
    const fit = () => page.evaluate(() => {
      const shown = [...document.querySelectorAll<HTMLElement>("a, button, label.size")].filter((e) => e.offsetParent && !e.closest(".sr-only") && !e.matches("[href='#content']"));
      return { sideways: document.documentElement.scrollWidth - innerWidth, small: shown.filter((e) => e.getBoundingClientRect().height < 48).map((e) => e.innerText) };
    });
    for (const path of ["/drops/switchback", "/drops/switchback?late=43", "/drops/paperboy", "/drops/nightbus", "/drops/paperboy/record", "/", "/about", "/nope"]) {
      await page.goto(path);
      expect(await fit(), path).toEqual({ sideways: 0, small: [] });
    }
    await page.goto("/drops/switchback");
    await expect(buyButton(page)).toBeInViewport({ ratio: 1 });
    await size(page, 42).click();
    await buyButton(page).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("is yours");
    expect(await fit(), "your pair").toEqual({ sideways: 0, small: [] });
  });
}

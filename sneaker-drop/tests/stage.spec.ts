// The stage with both stores in it. Everything here goes through the page, the way you use it on camera.
import { type ChildProcess, spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "./playwright.ts";
import { expect, type Page } from "./app.ts";

let stage: ChildProcess, log = "";
test.beforeAll(async () => {
  stage = spawn(process.execPath, [`${import.meta.dirname}/../stage/stage.ts`], { env: { ...process.env, STAGE_GUEST: "tests" } });
  for (const out of [stage.stdout!, stage.stderr!]) out.on("data", (d) => (log += d));
  await expect.poll(() => log, { timeout: 15_000 }).toContain("The stage is open");
});
test.afterAll(async () => {
  const gone = new Promise((r) => stage.once("exit", r));
  stage.kill();
  await gone;
  // Nothing keeps running afterwards.
  for (const url of log.match(/http:\/\/127\.0\.0\.1:\d+/g)!) await expect(fetch(url)).rejects.toThrow();
});

const store = (page: Page, name: string) => page.frameLocator(`iframe[name=${name}]`);
const left = async (page: Page) => Promise.all(["blood", "next"].map(async (n) => Number(await store(page, n).locator(".text-count").innerText())));
/** Blood first, then Next.js. */
const reading = async (page: Page, name: string) => (await page.locator(`[data-value=${name}]`).allInnerTexts()).map((t) => (t === "" ? NaN : Number(t)));
const status = (page: Page) => page.locator("#status");
const press = (page: Page, name: RegExp) => page.getByRole("button", { name }).click();
const addresses = (page: Page) => page.locator("iframe").evaluateAll((all) => all.map((f) => (f as HTMLIFrameElement).src));

async function restock(page: Page) {
  const done = page.waitForResponse((r) => r.url().endsWith("/restock"));
  await press(page, /^Restock/);
  expect((await done).status()).toBe(204);
  await expect(status(page)).toHaveText("All 100 pairs are back in both stores.");
  await expect(page.getByRole("button", { name: /^Send/ })).toBeEnabled();
  await expect.poll(() => left(page)).toEqual([100, 100]);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await restock(page);
});

test("1,000 shoppers empty both shelves at the same moment, and nothing is oversold", async ({ page }) => {
  await press(page, /^Send in 1,000 shoppers/);
  for (const name of ["blood", "next"]) await expect(store(page, name).getByText("1,001 people here")).toBeVisible({ timeout: 15_000 });
  // Halfway through the rush, both are about equally empty.
  await expect.poll(async () => Math.max(...(await left(page))), { timeout: 15_000, intervals: [50] }).toBeLessThan(60);
  const [a, b] = await left(page);
  expect(Math.abs(a! - b!)).toBeLessThan(15);
  await expect(status(page)).toHaveText("Blood sold 100. Next.js sold 100.", { timeout: 35_000 });
  expect(await left(page)).toEqual([0, 0]);
  expect(await reading(page, "twice")).toEqual([0, 0]);
  for (const ms of await reading(page, "delay")) expect(ms).toBeGreaterThan(0);
  for (const mb of await reading(page, "memory")) expect(mb).toBeGreaterThan(1);
  for (const name of ["blood", "next"]) await expect(store(page, name).getByText("1 person here")).toBeVisible();
});

test("the sold number is what really left the shelf, also with a few shoppers", async ({ page }) => {
  await page.getByText("10", { exact: true }).click();
  await press(page, /^Send in 10 shoppers/);
  await expect(status(page)).toHaveText("Blood sold 10. Next.js sold 10.", { timeout: 40_000 });
  expect(await left(page)).toEqual([90, 90]);
});

test("restocking sends the shoppers away and fills both shelves", async ({ page }) => {
  await page.getByText("200", { exact: true }).click();
  await press(page, /^Send in 200 shoppers/);
  await expect.poll(async () => Math.max(...(await left(page))), { timeout: 20_000 }).toBeLessThan(97);
  await expect(page.getByRole("button", { name: /^Send/ })).toBeDisabled();
  await press(page, /^Restock/);
  await expect.poll(() => left(page)).toEqual([100, 100]);
  for (const name of ["blood", "next"]) await expect(store(page, name).getByText("1 person here")).toBeVisible();
  await page.waitForTimeout(1500);
  expect(await left(page)).toEqual([100, 100]);
  await expect(page.getByRole("button", { name: /^Send/ })).toBeEnabled();
});

test("reloading on slow 4G measures both, and a crowd goes back to the normal connection", async ({ page }) => {
  const normal = await addresses(page);
  await press(page, /^Try slow 4G/);
  await expect(status(page)).toHaveText("Stock is live in both stores.", { timeout: 30_000 });
  const times = await reading(page, "live");
  // One round trip to connect, one for the page, and then the code. Anything faster didn't go through the slow link.
  for (const s of times) { expect(s).toBeGreaterThan(0.4); expect(s).toBeLessThan(20); }
  const slow = await addresses(page);
  expect(slow.filter((url) => normal.includes(url))).toEqual([]);
  expect(await left(page)).toEqual([100, 100]);
  await press(page, /^Restock/);
  await expect.poll(() => addresses(page)).toEqual(normal);
  await expect.poll(() => reading(page, "live")).toEqual(times);
});

test("pressing buttons quickly one after another never mixes things up", async ({ page }) => {
  const buttons = [/^Send/, /^Restock/, /^Try slow 4G/];
  // Without waiting for a button to be ready, as a hurried person would.
  for (const i of [1, 2, 1, 0, 1, 1, 2, 0, 1]) await page.getByRole("button", { name: buttons[i]! }).click({ force: true });
  await expect(status(page)).toHaveText("All 100 pairs are back in both stores.");
  await page.waitForTimeout(4000);
  await expect(status(page)).toHaveText("All 100 pairs are back in both stores.");
  expect(await left(page)).toEqual([100, 100]);
  for (const name of ["blood", "next"]) await expect(store(page, name).getByText("1 person here")).toBeVisible();
});

test("the buttons always come back after a quick restock", async ({ page }) => {
  for (let i = 0; i < 15; i++) {
    const done = page.waitForResponse((r) => r.url().endsWith("/restock"));
    await press(page, /^Restock/);
    await done;
    // The next update comes within 200 ms. Any later means the page only heard by luck, from another change.
    await expect(page.getByRole("button", { name: /^Send/ })).toBeEnabled({ timeout: 400 });
  }
});

test("you can buy in both stores by hand, and the next run shows the shelf again", async ({ page }) => {
  for (const name of ["blood", "next"]) {
    await store(page, name).locator("label.size", { has: page.locator('input[value="42"]') }).click();
    await store(page, name).getByRole("button", { name: "Buy size 42 for $140" }).click();
    await expect(store(page, name).getByRole("heading", { name: "Pair 1 of 100 is yours" })).toBeVisible();
  }
  await press(page, /^Restock/);
  await expect.poll(() => left(page)).toEqual([100, 100]);
});

test("one busy store can't freeze the other", async ({ page }) => {
  const pause = page.frame("next")!.evaluate(async () => {
    let last = performance.now(), worst = 0;
    for (const end = last + 1200; last < end; ) {
      await new Promise((r) => setTimeout(r, 5));
      worst = Math.max(worst, performance.now() - last);
      last = performance.now();
    }
    return worst;
  });
  await page.waitForTimeout(200);
  await page.frame("blood")!.evaluate(() => { for (const end = performance.now() + 700; performance.now() < end; ); });
  expect(await pause).toBeLessThan(400);
});

test("with the names hidden, nothing says which store is which", async ({ page }) => {
  await press(page, /^Hide names/);
  await expect(page.getByText("Which one is Next.js?")).toBeVisible();
  await expect(page.locator("table")).toBeHidden();
  await page.getByText("10", { exact: true }).click();
  await press(page, /^Send in 10 shoppers/);
  await expect(status(page)).toHaveText("Store A sold 10. Store B sold 10.", { timeout: 40_000 });
  expect((await page.locator("main").innerText()).replace("Which one is Next.js?", "")).not.toMatch(/Blood|Next\.js/);
  await press(page, /^Show names/);
  await expect(status(page)).toHaveText("Blood sold 10. Next.js sold 10.");
  await expect(page.locator("table")).toBeVisible();
});

test("every pair: after a run, both lists show exactly what was sold", async ({ page }) => {
  await page.getByText("200", { exact: true }).click();
  await press(page, /^Send in 200 shoppers/);
  await expect(status(page)).toHaveText(/^Blood sold (\d+)\. Next\.js sold \1\.$/, { timeout: 40_000 });
  const sold = Number(/\d+/.exec(await status(page).innerText())![0]);
  await press(page, /^Every pair/);
  for (const name of ["blood", "next"]) {
    await expect(store(page, name).getByRole("heading", { name: "Every pair of Switchback" })).toBeVisible();
    await expect(store(page, name).locator("main ol li").filter({ hasNotText: "not sold" })).toHaveCount(sold);
  }
});

const topics = { live: "Until the stock is live, on slow 4G", delay: "Until others see a sale", memory: "Server memory with 1,000 visitors", twice: "Why no pair is sold twice" };
test("the window explains a sale and every reading, and stays closed while the names are hidden", async ({ page }) => {
  const explain = page.locator("#explain");
  await press(page, /^What is happening/);
  await expect(explain.getByRole("heading", { name: "What happens in one sale" })).toBeVisible();
  await expect(explain.getByRole("listitem")).toHaveCount(4);
  await page.keyboard.press("Escape");
  await expect(explain).toBeHidden();
  // Each label in the middle opens its own explanation.
  for (const [id, title] of Object.entries(topics)) {
    await page.locator(`#readings [data-topic=${id}]`).click();
    await expect(explain.getByRole("heading", { name: title })).toBeVisible();
    await expect(explain.locator("section:visible")).toHaveCount(1);
    await page.keyboard.press("Escape");
  }
  await press(page, /^Hide names/);
  await expect(page.getByRole("button", { name: /^What is happening/ })).toBeHidden();
  for (const b of await page.locator("#readings [data-topic]").all()) await expect(b).toBeDisabled();
});

for (const [width, height] of [[390, 844], [549, 853], [900, 1000], [1200, 800]] as const)
  test(`a narrow window, ${width}x${height}, still shows both stores next to each other`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    const boxes = await Promise.all(["blood", "next"].map((n) => page.locator(`iframe[name=${n}]`).boundingBox()));
    expect(Math.abs(boxes[0]!.width - boxes[1]!.width)).toBeLessThan(1);
    expect(boxes[0]!.y).toBe(boxes[1]!.y);
    expect(boxes[1]!.x).toBeCloseTo(width / 2, 0);
    for (const name of ["blood", "next"]) {
      // The whole wall with its sizes, and the button below it. Nothing is cut off at the side.
      const look = await store(page, name).locator("fieldset").evaluate((wall) => ({
        wall: wall.getBoundingClientRect().bottom, buy: [...document.querySelectorAll("button")].find((b) => b.textContent!.startsWith("Buy"))!.getBoundingClientRect().toJSON(), high: innerHeight, sideways: document.documentElement.scrollWidth - innerWidth, wide: innerWidth,
      }));
      expect(look.wall).toBeLessThanOrEqual(look.buy.top);
      expect(look.buy.bottom).toBeLessThanOrEqual(look.high);
      expect(look.sideways).toBe(0);
      expect(look.wide).toBeGreaterThanOrEqual(359);
    }
    // Every explanation can be read there too.
    await press(page, /^What is happening/);
    expect(await page.locator("#explain").evaluate((d) => d.scrollWidth - d.clientWidth)).toBe(0);
  });

test("every explanation fits a 1280x720 recording", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  for (const id of ["sale", ...Object.keys(topics)]) {
    await page.evaluate((id) => document.querySelector<HTMLElement>(`#explain [data-topic=${id}]`)!.click(), id);
    expect(await page.locator("#explain").evaluate((d) => d.scrollHeight - d.clientHeight), id).toBe(0);
  }
});

test("the results page says what RESULTS.md says, with a reason for each", async ({ page }) => {
  const results = readFileSync(`${import.meta.dirname}/../RESULTS.md`, "utf8");
  await page.goto("/results");
  const rows = { code: "**JavaScript + WebAssembly**", memory: "1,000 live connections", deploy: "Deploy folder", lines: "**All**" };
  for (const [id, label] of Object.entries(rows)) {
    const [, , blood, next, better] = results.split("\n").find((l) => l.startsWith(`| ${label} |`))!.split("|").map((c) => c.trim().replace(/ \(.*/, ""));
    await expect(page.locator(`#${id} dd`)).toHaveText([blood!, next!]);
    await expect(page.locator(`#${id} dl > div:has(.bg-lime) dt`)).toHaveText(better!);
    await expect(page.locator(`#${id}`).getByRole("heading", { name: "Why" })).toBeVisible();
  }
  // Every link at the top leads somewhere, and the limits are there.
  for (const a of await page.locator("header a[href^='#']").all()) await expect(page.locator((await a.getAttribute("href"))!)).toHaveCount(1);
  await expect(page.getByText("Nothing about maturity.")).toBeVisible();
  for (const width of [360, 549, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}`).toBe(0);
  }
  await page.getByRole("link", { name: "Back to both stores" }).click();
  await expect(page.getByRole("button", { name: /^Send/ })).toBeVisible();
});

test("keyboard only", async ({ page }) => {
  await page.getByRole("radio", { name: "1,000" }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("button", { name: "Send in 200 shoppers" })).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(status(page)).toContainText("shoppers are in both stores");
  await expect(page.getByRole("button", { name: /^Send/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(status(page)).toHaveText("All 100 pairs are back in both stores.");
});

test("no other site can press the buttons or show the stage", async ({ request }) => {
  for (const headers of [{}, { origin: "http://example.com" }, { origin: "http://127.0.0.1:4101" }] as Record<string, string>[])
    expect((await request.post("/restock", { headers })).status()).toBe(403);
  expect((await request.get("/", { headers: { host: "example.com:4400" } })).status()).toBe(403);
  expect((await request.get("/")).headers()["content-security-policy"]).toBe("frame-ancestors 'self'");
  // "localhost" leads to the right address, but can't press anything.
  const other = await request.get("/results", { headers: { host: "localhost:4400" }, maxRedirects: 0 });
  expect([other.status(), other.headers().location]).toEqual([302, "http://127.0.0.1:4400/results"]);
  expect((await request.post("/restock", { headers: { host: "localhost:4400", origin: "http://localhost:4400" } })).status()).toBe(403);
});

for (const [width, height] of [[1280, 720], [1440, 900], [1920, 1080]] as const)
  for (const colorScheme of ["dark", "light"] as const)
    test(`fits ${width}x${height}, ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width, height });
      await expect(page.locator("[data-value=memory]").first()).not.toBeEmpty();
      // The largest numbers we expect to see.
      await page.evaluate(() => document.querySelectorAll("[data-value]").forEach((e) => (e.textContent = { live: "12.8", delay: "1,188", memory: "388", twice: "0" }[(e as HTMLElement).dataset.value!]!)));
      const look = await page.evaluate(() => ({
        sideways: document.documentElement.scrollWidth - innerWidth,
        down: document.documentElement.scrollHeight - innerHeight,
        // Every number stays inside its own space, and every line of text inside the bar.
        touching: [...document.querySelectorAll("[data-value]")].filter((e) => e.getBoundingClientRect().width > e.parentElement!.getBoundingClientRect().width).length,
        cut: [...document.querySelectorAll("#steps li, #status, table, #send button, #restock, #slow, #pairs")].filter((e) => e.getBoundingClientRect().bottom > innerHeight || e.scrollWidth > e.clientWidth || (e.tagName !== "TABLE" && e.scrollHeight > e.clientHeight + 1)).map((e) => e.id || e.textContent),
      }));
      expect(look).toEqual({ sideways: 0, down: 0, touching: 0, cut: [] });
      for (const name of ["blood", "next"]) await expect(store(page, name).getByRole("button", { name: "Buy for $140" })).toBeInViewport({ ratio: 1 });
      // The whole wall is in view, and nothing lies on top of it.
      for (const name of ["blood", "next"]) {
        const wall = await store(page, name).locator("fieldset").boundingBox(), buy = await store(page, name).getByRole("button", { name: "Buy for $140" }).boundingBox();
        expect(wall!.y + wall!.height).toBeLessThanOrEqual(buy!.y);
      }
      // Both stores and the stage show the same theme.
      const colors = await Promise.all([page.locator("html"), store(page, "blood").locator("html"), store(page, "next").locator("html")].map((e) => e.evaluate((h) => getComputedStyle(h).backgroundColor)));
      expect(new Set(colors).size).toBe(1);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/fit-${width}-${colorScheme}.png` });
    });

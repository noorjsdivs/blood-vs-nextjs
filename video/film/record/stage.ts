// Films the stage while a thousand shoppers really come:  node video/film/record/stage.ts [rush-hidden rush-named slow-hidden]
// Both production builds must be there. Close other programs first: this runs in real time.
import { spawn } from "node:child_process";
import { join } from "node:path";
import { chromium, type Page } from "../../../tests/node_modules/@playwright/test/index.mjs";
import { live } from "../tools/take.mjs";

const REPO = join(import.meta.dirname, "../../.."), URL_ = "http://127.0.0.1:4400", asked = process.argv.slice(2), wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const stage = spawn(process.execPath, [join(REPO, "sneaker-drop/stage/stage.ts")], { stdio: ["ignore", "pipe", "inherit"] });
process.on("exit", () => stage.kill());
await new Promise<void>((done, fail) => { stage.stdout.on("data", (d) => String(d).includes("open at") && done()); stage.on("exit", () => fail(new Error("The stage ended"))); });
// The sharpness belongs to the whole browser. Set for one page only, Chrome gives the stores inside it half their width.
const SIZE = { width: 1600, height: 900 }, SHARP = Number(process.env.SHARP ?? 2);
const browser = await chromium.launch({ channel: "chrome", headless: true, args: [`--force-device-scale-factor=${SHARP}`, `--window-size=${SIZE.width},${SIZE.height}`, "--hide-scrollbars", "--use-angle=metal"] });
const start = async (query: string) => {
  const context = await browser.newContext({ viewport: null, colorScheme: "dark" }), page = await context.newPage();
  const tab = await context.newCDPSession(page), { windowId, bounds } = await tab.send("Browser.getWindowForTarget"), [w, h] = await page.evaluate(() => [innerWidth, innerHeight]);
  await tab.send("Browser.setWindowBounds", { windowId, bounds: { width: bounds.width! + SIZE.width - w!, height: bounds.height! + SIZE.height - h! } });
  await wait(300);
  const now = await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio]);
  if (now[0] !== SIZE.width || now[1] !== SIZE.height) throw new Error(`The window is ${now}`);
  await page.goto(URL_ + query); await page.addStyleTag({ content: "*{caret-color:transparent!important}:focus-visible{outline:none!important}" });
  await wait(1500);
  return page;
};
const boxes = (page: Page) => ({ left: page.locator("#stores > div").nth(0), right: page.locator("#stores > div").nth(1), readings: page.locator("#readings"), stores: page.locator("#stores") });
const left = (page: Page) => Promise.all(["blood", "next"].map((n) => page.frame({ name: n })!.locator(".box:not([data-sold])").count()));
const free = (page: Page) => page.waitForFunction(() => document.querySelector("#send button")!.getAttribute("aria-disabled") !== "true", undefined, { timeout: 90_000 });
/** Waits until both walls have at most `n` pairs. */
const until = async (page: Page, n: number, all = true) => { for (;;) { const l = await left(page); if (all ? l.every((x) => x <= n) : l.some((x) => x <= n)) return l; await wait(16); } };
async function rush(page: Page, mark: (m: string) => void) {
  await page.getByRole("button", { name: /Send in/ }).click(); mark("send");
  await until(page, 99, false); mark("first");
  await until(page, 50); mark("half");
  await until(page, 0); mark("gone");
  await free(page); await wait(700); mark("after");
}
const TAKES: Record<string, () => Promise<void>> = {
  "rush-hidden": async () => {
    const page = await start("/?names=hidden");
    // Once without the camera, so nothing is done for the first time.
    await rush(page, () => {}); await page.locator("#restock").click(); await free(page); await wait(1500);
    await live("rush-hidden", page, { ...SIZE, boxes: boxes(page) }, async ({ mark }: { mark: (m: string) => void }) => { mark("ready"); await wait(600); await rush(page, mark); await wait(4000); });
    await page.context().close();
  },
  "rush-named": async () => {
    const page = await start("/?names=hidden");
    await page.locator("#restock").click(); await free(page); await wait(1500);
    await live("rush-named", page, { ...SIZE, boxes: boxes(page) }, async ({ mark }: { mark: (m: string) => void }) => {
      mark("hidden"); await wait(1500);
      await page.evaluate(() => (window as any).setView({ names: true, readings: "all" })); mark("names"); await wait(3500);
      await rush(page, mark); await wait(1500);
      await page.locator("#pairs").click(); mark("pairs"); await wait(5000);
    });
    await page.context().close();
  },
  "slow-hidden": async () => {
    const page = await start("/?names=hidden&readings=live");
    await page.locator("#restock").click(); await free(page); await wait(1200);
    await live("slow-hidden", page, { ...SIZE, boxes: boxes(page) }, async ({ mark }: { mark: (m: string) => void }) => {
      mark("ready"); await wait(800);
      await page.locator("#slow").click(); mark("go");
      const value = (s: string) => page.locator(`[data-reading=live] [data-store=${s}] [data-value]`).textContent().then((t) => !!t);
      await page.waitForFunction(() => document.querySelector("#status")!.textContent!.includes("Loading"), undefined, { timeout: 5000 }).catch(() => {});
      for (;;) { const l = await left(page).catch(() => [0, 0]); if (l.every((n) => n === 100)) break; await wait(16); } mark("shown");
      for (;;) { if ((await value("blood")) || (await value("next"))) break; await wait(16); } mark("one");
      for (;;) { if ((await value("blood")) && (await value("next"))) break; await wait(16); } mark("both");
      await wait(4000);
    });
    await page.context().close();
  },
};
for (const [name, film] of Object.entries(TAKES)) if (!asked.length || asked.includes(name)) await film();
await browser.close();
stage.kill();
process.exit();

// Takes the same screenshot in both apps and counts the pixels that differ.
// Run: node compare.ts [widths]      Pictures: docs/compare/ (both apps side by side), and any mismatch.
import { type Browser, type Page, chromium } from "@playwright/test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { App, type Stack } from "./app.ts";

const ALL = [360, 390, 768, 1024, 1440, 1920];
const WIDTHS = process.argv.length > 2 ? process.argv.slice(2).map(Number) : ALL;
const THEMES = ["dark", "light"] as const;
const STACKS: Stack[] = ["blood", "next"];
const OUT = join(import.meta.dirname, "../docs/compare");
const LONG = "What should the team build first when every customer asks for something different and there are only two weeks left until launch day?";

const option = (page: Page, label: string) => page.getByRole("button", { name: new RegExp(`^${label}\\b`) });

type State = { name: string; path: string; act?: (page: Page, app: App) => Promise<unknown>; show?: boolean };
const STATES: State[] = [
  { name: "home", path: "/", show: true },
  { name: "poll", path: "/p/1", show: true },
  { name: "poll-voted", path: "/p/1", act: async (p) => { await option(p, "Loading").click(); await p.getByText("You voted for Loading. Tap").waitFor(); await p.mouse.move(0, 0); } },
  { name: "poll-focus", path: "/p/2", act: async (p) => { await p.locator("#content").focus(); await p.keyboard.press("Tab"); } },
  { name: "poll-closed", path: "/p/4" },
  { name: "poll-no-votes", path: "/p/5" },
  { name: "poll-long-6-options", path: "/p/6", show: true },
  { name: "new", path: "/new" },
  { name: "new-errors", path: "/new", act: async (p) => { await p.getByRole("button", { name: "Add option" }).click(); await p.getByRole("button", { name: "Create poll" }).click(); await p.getByText("Write a question.").waitFor(); await p.mouse.move(0, 0); } },
  { name: "about", path: "/about", act: (p) => p.getByText("This one is").evaluate((e) => { e.textContent = e.textContent!.replace(/This one is .*/, "This one is X."); }) },
  { name: "not-found", path: "/missing" },
  // Last, because these stop the server
  { name: "poll-reconnecting-vote-failed", path: "/p/1", act: async (p, app) => { await app.stop(); await p.getByText("Reconnecting", { exact: true }).waitFor(); await option(p, "Empty").click(); await p.getByRole("alert").filter({ hasText: "saved" }).waitFor(); await p.mouse.move(0, 0); } },
];

/** Counts differing pixels in the browser and draws both pictures next to each other. */
function diff(page: Page, a: Buffer, b: Buffer) {
  return page.evaluate(
    async ([a, b]) => {
      const load = async (s: string) => createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
      const [x, y] = [await load(a!), await load(b!)];
      const width = Math.max(x.width, y.width);
      const height = Math.max(x.height, y.height);
      const pixels = (image: ImageBitmap) => {
        const c = new OffscreenCanvas(width, height).getContext("2d")!;
        c.drawImage(image, 0, 0);
        return c.getImageData(0, 0, width, height).data;
      };
      const [p, q] = [pixels(x), pixels(y)];
      let count = 0;
      let most = 0;
      let top = height;
      let bottom = 0;
      for (let i = 0; i < p.length; i += 4) {
        const d = Math.max(Math.abs(p[i]! - q[i]!), Math.abs(p[i + 1]! - q[i + 1]!), Math.abs(p[i + 2]! - q[i + 2]!), Math.abs(p[i + 3]! - q[i + 3]!));
        if (!d) continue;
        count++;
        most = Math.max(most, d);
        const row = Math.floor(i / 4 / width);
        top = Math.min(top, row);
        bottom = Math.max(bottom, row);
      }
      const sheet = document.createElement("canvas");
      sheet.width = x.width + y.width + 24;
      sheet.height = height;
      const c = sheet.getContext("2d")!;
      c.fillStyle = "#808080";
      c.fillRect(0, 0, sheet.width, sheet.height);
      c.drawImage(x, 0, 0);
      c.drawImage(y, x.width + 24, 0);
      return { count, most, rows: count ? `${top}-${bottom}` : "", size: `${x.width}x${x.height} / ${y.width}x${y.height}`, sheet: sheet.toDataURL("image/png").split(",")[1]! };
    },
    [a.toString("base64"), b.toString("base64")],
  );
}

async function compareWidth(browser: Browser, width: number) {
  const lines: string[] = [];
  let pairs = 0;
  let different = 0;
  const canvas = await browser.newPage();
  for (const theme of THEMES) {
    const apps = STACKS.map((s) => new App(s));
    const pages = await Promise.all(apps.map(async (app) => {
      await app.start();
      await app.post("/api/polls", { question: LONG, options: ["The one the biggest customer asked for last month", "Search", "Offline mode", "Exports", "Dark theme", "Nothing new, fix what we have"] });
      const context = await browser.newContext({ baseURL: app.url, viewport: { width, height: width < 768 ? 800 : 1000 }, colorScheme: theme, reducedMotion: "reduce" });
      return context.newPage();
    }));
    for (const { name, path, act, show } of STATES) {
      const [a, b] = await Promise.all(pages.map(async (page, i) => {
        await page.goto(path, { waitUntil: "networkidle" });
        await act?.(page, apps[i]!);
        await page.evaluate(() => document.fonts.ready);
        return page.screenshot({ fullPage: true, animations: "disabled", caret: "hide" });
      }));
      const r = await diff(canvas, a!, b!);
      pairs++;
      if (r.count) {
        different++;
        lines.push(`DIFFERENT ${name} ${width} ${theme}: ${r.count} pixels, strongest ${r.most}/255, rows ${r.rows}, ${r.size}`);
      }
      if (r.count || (show && theme === (name === "home" ? "light" : "dark"))) writeFileSync(join(OUT, `${r.count ? "DIFFERENT-" : ""}${name}-${width}-${theme}.png`), Buffer.from(r.sheet, "base64"));
    }
    for (const page of pages) await page.context().close();
    for (const app of apps) { await app.stop(); rmSync(app.dir, { recursive: true }); }
  }
  await canvas.close();
  return { width, pairs, different, lines };
}

if (WIDTHS === ALL) rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const queue = [...WIDTHS];
const results: Awaited<ReturnType<typeof compareWidth>>[] = [];
await Promise.all([1, 2, 3].map(async () => { for (let w; (w = queue.shift()); ) results.push(await compareWidth(browser, w)); }));
await browser.close();
results.sort((a, b) => a.width - b.width);
for (const r of results) console.log(`${r.width}px: ${r.pairs - r.different} of ${r.pairs} pairs identical`, ...r.lines.map((l) => `\n  ${l}`));
process.exitCode = results.some((r) => r.different) ? 1 : 0;

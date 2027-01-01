// Puts the real store in every state of the design and compares the pictures, pixel by pixel.
// Run: node tests/compare.ts blood|next [folder for pictures]
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { App, type Browser, chromium, FULL, listen, type Page, type Stack } from "./app.ts";

const stack = process.argv[2] as Stack;
if (stack !== "blood" && stack !== "next") throw new Error("Say which store: blood or next");
const shots = process.argv[3];
if (shots) mkdirSync(shots, { recursive: true });
const design = join(import.meta.dirname, "../design");
const sh = (cmd: string, args: string[]) => { const r = spawnSync(cmd, args, { cwd: design, encoding: "utf8" }); if (r.status) throw new Error(r.stderr); };
sh("node", ["render.mjs"]);
sh("../../.tools/tailwindcss", ["-i", "preview.css", "-o", "dist/preview.css", "--minify"]);

const TYPES: Record<string, string> = { ".html": "text/html", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const files = createServer((req, res) => {
  const path = join(design, "dist", req.url!);
  if (!existsSync(path)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "text/plain" }).end(readFileSync(path));
});
await new Promise<void>((done) => files.listen(0, "127.0.0.1", done));
const designUrl = `http://127.0.0.1:${(files.address() as { port: number }).port}`;

const SIZES = [[360, 740], [390, 844], [720, 700], [768, 1024], [960, 880], [1024, 768], [1440, 900], [1920, 1080]] as const;
const SOME = [3, 4, 6, 8, 9, 11, 9, 7, 4, 2];
const ME = "a".repeat(32);

/** `orders`: this many pairs of Switchback are sold, as in the drawing. */
type State = { path: string; orders?: number; stock?: number[]; pick?: number; here?: string; offline?: boolean; order?: boolean; then?: number[] };
const states: Record<string, State> = {
  open: { path: "/drops/switchback", here: "1 person here" },
  picked: { path: "/drops/switchback", stock: SOME, pick: 42, here: "412 people here" },
  rush: { path: "/drops/switchback", stock: [0, 2, 3, 5, 4, 6, 4, 3, 2, 0], pick: 43, here: "1,001 people here" },
  // Size 42 has one pair when it is picked, and sells out while the page is open.
  gone: { path: "/drops/switchback", stock: [0, 1, 0, 2, 1, 3, 1, 0, 1, 0], pick: 42, then: [0, 1, 0, 2, 0, 3, 1, 0, 1, 0], here: "1,001 people here" },
  soldout: { path: "/drops/switchback", stock: FULL.map(() => 0), here: "640 people here" },
  bought: { path: "/drops/switchback", stock: SOME, order: true, here: "412 people here" },
  offline: { path: "/drops/switchback", stock: SOME, pick: 42, offline: true },
  late: { path: "/drops/switchback?late=47", stock: [3, 4, 6, 8, 9, 11, 9, 7, 4, 0], here: "412 people here" },
  soon: { path: "/drops/nightbus", here: "12 people here" },
  home: { path: "/", stock: SOME },
  order: { path: "/drops/switchback/pairs/38", order: true },
  about: { path: "/about" },
  record: { path: "/drops/switchback/record", orders: 46, order: true },
  recordfull: { path: "/drops/paperboy/record" },
  recordempty: { path: "/drops/switchback/record" },
};

const setStock = (app: App, unsold: number[]) => {
  unsold.forEach((n, i) => app.sql(`UPDATE stock SET unsold = ${n} WHERE drop_id = 1 AND size = ${38 + i}`));
  app.sql("UPDATE drops SET version = version + 1 WHERE id = 1");
};

/** Number of pixels that differ by more than 8 of 255 in any color, and the picture sizes. */
const differ = (page: Page, a: Buffer, b: Buffer) =>
  page.evaluate(async (pictures) => {
    const [x, y] = await Promise.all(pictures.map(async (p) => {
      const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${p}`)).blob());
      const c = new OffscreenCanvas(img.width, img.height).getContext("2d")!;
      c.drawImage(img, 0, 0);
      return c.getImageData(0, 0, img.width, img.height);
    }));
    if (x!.width !== y!.width || x!.height !== y!.height) return Infinity;
    let n = 0;
    for (let i = 0; i < x!.data.length; i += 4) if ([0, 1, 2].some((k) => Math.abs(x!.data[i + k]! - y!.data[i + k]!) > 8)) n++;
    return n;
  }, [a.toString("base64"), b.toString("base64")]);

const rows: { view: string; pixels: number }[] = [];
async function check(browser: Browser, name: string, s: State) {
  const app = new App(stack);
  await app.start();
  try {
    if (s.stock) setStock(app, s.stock);
    // The drawing shows the first orders of the sold-out shoe. Pair 38 is ours.
    if (s.orders) app.sql(`INSERT INTO orders SELECT 1, pair, size, CASE pair WHEN 38 THEN '${ME}' ELSE shopper END, placed_at FROM orders WHERE drop_id = 2 AND pair <= ${s.orders}`);
    else if (s.order) app.sql(`INSERT INTO orders (drop_id, pair, size, shopper, placed_at) VALUES (1, 38, 42, '${ME}', 0)`);
    for (const theme of ["dark", "light"]) {
      const context = await browser.newContext({ reducedMotion: "reduce" });
      await context.addCookies([{ name: "theme", value: theme, url: app.url }, ...(s.order ? [{ name: "shopper", value: ME, url: app.url }] : [])]);
      const real = await context.newPage(), wanted = await context.newPage(), tool = await context.newPage();
      if (s.offline) await real.route("**/live", (r) => r.abort());
      for (const [width, height] of SIZES) {
        if (s.then) setStock(app, s.stock!);
        await Promise.all([real, wanted].map((p) => p.setViewportSize({ width, height })));
        const live = s.here && real.waitForResponse((r) => r.url().endsWith("/live"));
        await Promise.all([real.goto(app.url + s.path), wanted.goto(`${designUrl}/${name}${name === "about" && stack === "next" ? "-next" : ""}-${theme}.html`), live]);
        if (s.pick) await real.locator("label.size", { has: real.locator(`input[value="${s.pick}"]`) }).click();
        if (s.pick) await real.getByText(`Buy size ${s.pick}`).waitFor();
        if (s.offline) await real.getByText("Reconnecting.").waitFor();
        if (s.then) {
          setStock(app, s.then);
          const other = await listen(app); // one more person: the store reads the stock again
          await real.getByText("Pick another size.").waitFor();
          other.close();
          await real.getByText("1 person here", { exact: true }).waitFor(); // or the count changes after it is filled in below
        }
        // The number of people is the one thing that can't be the same as in the drawing.
        if (s.here) await real.getByText(/(person|people) here$/).evaluate((e, text) => (e.textContent = text), s.here);
        await real.mouse.move(0, 0);
        await real.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); // the mouse has left
        const shoot = () => Promise.all([real, wanted].map(async (p) => { await p.evaluate(() => document.fonts.ready); return p.screenshot({ fullPage: true }); }));
        let [a, b] = await shoot(), pixels = a!.equals(b!) ? 0 : await differ(tool, a!, b!);
        // Chrome sometimes draws the Buy button's round corners differently, 11 to 16 pixels, also when a page is compared with itself.
        // A real difference is there every time, so look again before believing one.
        for (let again = 0; again < 5 && pixels > 5; again++) {
          await Promise.all([real, wanted].map((p) => p.evaluate(() => { document.body.style.opacity = "0.99"; void document.body.offsetWidth; return new Promise((r) => requestAnimationFrame(() => { document.body.style.opacity = ""; requestAnimationFrame(r); })); })));
          [a, b] = await shoot();
          pixels = Math.min(pixels, a!.equals(b!) ? 0 : await differ(tool, a!, b!));
        }
        const view = `${name}-${theme}-${width}`;
        rows.push({ view, pixels });
        if (shots) { writeFileSync(join(shots, `${view}.png`), a!); if (pixels) writeFileSync(join(shots, `${view}-design.png`), b!); }
      }
      await context.close();
    }
  } finally {
    await app.stop();
    rmSync(app.dir, { recursive: true, force: true });
  }
}

const browser = await chromium.launch({ channel: "chrome" });
const todo = Object.entries(states);
const failed: string[] = [];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let next; (next = todo.shift()); ) await check(browser, ...next).catch((e) => failed.push(`${next![0]}: ${e.message}`));
}));
await browser.close();
files.close();
// Chrome sometimes draws a pixel or two of a curve differently. Up to 5 pixels don't count; they are still listed.
const different = rows.filter((r) => r.pixels > 0).sort((a, b) => b.pixels - a.pixels);
console.log(`${rows.length} pictures, ${rows.length - different.length} exactly like the design`);
for (const r of different.slice(0, 40)) console.log(`${r.view}: ${r.pixels} pixels differ`);
if (failed.length) console.log(`could not check:\n${failed.join("\n")}`);
process.exitCode = failed.length || different.some((r) => r.pixels > 5) ? 1 : 0;

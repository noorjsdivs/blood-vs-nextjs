// Builds both stores again, step by step from an empty folder, as the video does, and films every checkpoint.
//   node video/film/record/steps.ts <empty folder> [step ...]
// It writes public/takes/* and what the terminal really said (src/real/terminal.json). Ports 4131 and 4231 must be free.
import { type ChildProcess, spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { type BrowserContext, chromium, type Page } from "../../../tests/node_modules/@playwright/test/index.mjs";
import { after, files, REPO, STEPS } from "../../tools/steps.ts";
import { Take } from "../tools/take.mjs";

const [, , dir, ...asked] = process.argv, REAL = join(import.meta.dirname, "../src/real/terminal.json");
if (!dir) throw new Error("Give an empty folder");
const said: Record<string, string[]> = existsSync(REAL) ? JSON.parse(readFileSync(REAL, "utf8")) : {};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const PATH = `${process.env.HOME}/.blood/bin:${process.env.PATH}`, env = { ...process.env, HUNDRED_KEY: "demo", TAILWIND: join(REPO, ".tools/tailwindcss"), PATH, NO_COLOR: "1", FORCE_COLOR: "0", NEXT_TELEMETRY_DISABLED: "1" };

/** The terminal as a viewer sees it: no colors, the folder from the video, and the ports that the stores use by themselves. */
const clean = (text: string) => text.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "").replaceAll(dir!, "~/hundred").replaceAll("/private~", "~").replaceAll("4131", "4101").replaceAll("4231", "4201").split("\n").map((l) => l.split("\r").filter(Boolean).at(-1) ?? "").map((l) => (l.length > 76 ? `${l.slice(0, 75)}…` : l)).filter((l, k, a) => !/^npm notice run|^Done in .*µs/.test(l) && !/^Done in .*µs/.test(a[k - 1] ?? "") || !!l.trim() && !/^npm notice run|^Done in .*µs/.test(l)).filter((l, k, a) => l.trim() || a[k - 1]?.trim());

function write(id: string) {
  for (const file of files(id)) {
    const to = join(dir!, file);
    mkdirSync(dirname(to), { recursive: true });
    if (/\.woff2$/.test(file)) { if (!existsSync(to)) copyFileSync(join(REPO, file), to); continue; }
    const text = after(id, file)!;
    if (!existsSync(to) || readFileSync(to, "utf8") !== text) writeFileSync(to, text, { mode: statSync(join(REPO, file)).mode });
  }
}
const run = (command: string, cwd: string) => new Promise<string>((done, fail) => {
  const p = spawn("sh", ["-c", command], { cwd, env });
  let out = "";
  for (const s of [p.stdout, p.stderr]) s.on("data", (d) => (out += d));
  p.on("close", (code) => (code ? fail(new Error(`${command}: ${code}\n${out.slice(-3000)}`)) : done(out)));
});

const browser = await chromium.launch({ channel: "chrome" });
const WIDE = { width: 1440, height: 810, sharp: 2 }, HALF = { width: 704, height: 660, sharp: 2.5 };
type Size = typeof WIDE;
const open = ({ width, height, sharp }: Size, more = {}) => browser.newContext({ viewport: { width, height }, deviceScaleFactor: sharp, colorScheme: "dark", ...more });
const steady = async (page: Page, url: string) => { await page.goto(url); await page.evaluate(() => document.fonts.ready.then(() => undefined)).catch(() => {}); await wait(600); };
const size = (page: Page, n: number) => page.locator(`label:has(input[value="${n}"]) > span`).last(), buy = (page: Page) => page.locator('button[type="submit"]', { hasText: "Buy" });

async function home(name: string, url: string, blood: boolean) {
  const context = await open(WIDE), page = await context.newPage(), t = await Take.start(name, page, WIDE);
  await steady(page, url);
  t.mark("home"); await t.roll(1.2);
  await t.to(page.getByRole("link", { name: /Paperboy/ }).first()); await t.roll(0.6);
  await t.press(page.getByRole("button", { name: "Use light theme" }), "theme");
  if (blood) await t.cut(); else await t.roll(0.4);
  await t.roll(2.5);
  t.save(); await context.close();
}
async function wall(name: string, url: string, sizes: number[]) {
  const context = await open(WIDE), page = await context.newPage(), t = await Take.start(name, page, WIDE);
  await steady(page, `${url}/drops/switchback`);
  await t.box("wall", page.locator("fieldset")); await t.box("buy", buy(page));
  t.mark("open"); await t.roll(0.8);
  for (const [k, n] of sizes.entries()) { await t.press(size(page, n), ["first", "second"][k]); await t.roll(1.1); }
  await t.roll(1.5);
  t.save(); await context.close();
}
async function missing(name: string, url: string) {
  const context = await open(WIDE), page = await context.newPage(), t = await Take.start(name, page, WIDE);
  await steady(page, `${url}/drops/switchback`);
  await size(page, 43).click(); await wait(300);
  t.mark("ready"); await t.roll(0.8);
  await t.press(buy(page), "buy"); await t.cut("missing"); await t.roll(2.5);
  t.save(); await context.close();
}
async function purchase(name: string, url: string, n: number, script: boolean) {
  const context = await open(WIDE, { javaScriptEnabled: script }), page = await context.newPage(), t = await Take.start(name, page, WIDE);
  await steady(page, `${url}/drops/switchback`);
  await t.box("wall", page.locator("fieldset"));
  t.mark("ready"); await t.roll(0.8);
  await t.press(size(page, n), "pick"); await t.roll(0.9);
  await t.press(buy(page), "buy"); await t.cut("mine");
  await t.box("number", page.locator("h1")); await t.roll(3);
  t.save(); await context.close();
}
/** Two people look at the same shoe. One buys. */
async function two(name: string, url: string, n: number, live: boolean) {
  const [a, b] = [await open(HALF), await open(HALF)], [left, right] = [await a.newPage(), await b.newPage()];
  const l = await Take.start(`${name}-left`, left, HALF), r = await Take.start(`${name}-right`, right, { ...HALF, mouse: { x: -500, y: -500, down: false } });
  await Promise.all([left, right].map((p) => steady(p, `${url}/drops/switchback`)));
  l.also = r;
  const sold = () => right.locator(".box[data-sold]").count(), before = await sold();
  const mark = (m: string) => { l.mark(m); r.mark(m); };
  mark("ready"); await l.roll(0.8);
  await l.press(size(left, n)); await l.roll(0.6);
  await l.to(buy(left)); mark("buy"); await l.press(buy(left));
  if (live) {
    for (let k = 0; k < 90 && (await sold()) === before; k++) await l.frame();
    if ((await sold()) === before) throw new Error("the other window heard nothing");
    mark("after"); await l.roll(0.4); await l.cut(); await l.roll(3);
  } else { await l.cut(); await l.roll(0.8); mark("after"); await l.roll(3); if ((await sold()) !== before) throw new Error("the other window changed"); }
  l.save(); r.save(); await a.close(); await b.close();
}
/** The whole way through the finished store: home, shoe, size, order, and the last two pages. */
async function shop(side: string, url: string) {
  const context = await open(WIDE), page = await context.newPage(), t = await Take.start(`shop-${side}`, page, WIDE);
  await steady(page, url);
  t.mark("home"); await t.roll(1);
  t.mark("scroll"); await t.scroll(500, 1.2); await t.roll(0.3); await t.scroll(0, 0.9);
  await t.press(page.getByRole("link", { name: /Switchback/ }).first(), "open", { x: 0.5, y: 0.55 });
  if (side === "blood") await t.cut(); else { await page.waitForURL(/switchback/); await t.cut(); }
  await wait(500);
  await t.box("wall", page.locator("fieldset")); await t.roll(0.8);
  await t.to(size(page, 44)); t.mark("look"); await t.to(size(page, 40)); await t.roll(0.4);
  await t.press(size(page, 43), "pick"); await t.roll(0.9);
  await t.press(buy(page), "buy"); await t.cut("mine"); await t.box("number", page.locator("h1")); await t.roll(5);
  t.save();
  // Some company, so the last page has something to show.
  for (let i = 0; i < 37; i++) await fetch(`${url}/api/drops/switchback/buy`, { method: "POST", redirect: "manual", headers: { origin: url, "content-type": "application/x-www-form-urlencoded", cookie: `shopper=${(i + 1).toString(16).padStart(32, "0")}` }, body: `size=${[43, 42, 44, 41, 45, 43, 42, 40, 46, 43][i % 10]}` });
  for (const [name, path] of [["record", "/drops/switchback/record"], ["about", "/about"]]) {
    const p = await context.newPage(), s = await Take.start(`${name}-${side}`, p, WIDE);
    await steady(p, url + path);
    s.mark("top"); await s.roll(1.5); s.mark("scroll"); await s.scroll(700, 1.8); await s.roll(1.5);
    s.save(); await p.close();
  }
  await context.close();
}
/** A word changes in the editor, and the page follows. The size that was picked stays. */
async function reload(name: string, url: string, file: string) {
  const context = await open(WIDE), page = await context.newPage(), t = await Take.start(name, page, WIDE), text = readFileSync(file, "utf8");
  await steady(page, `${url}/drops/switchback`);
  await size(page, 43).click(); await wait(1500);
  await t.box("word", page.locator("legend")); await t.box("wall", page.locator("fieldset"));
  t.mark("ready"); await t.roll(1);
  try {
    writeFileSync(file, text.replace('"EU size"', '"EU shoe size"').replace(">EU size<", ">EU shoe size<"));
    for (let k = 0; !(await page.getByText("EU shoe size").count()); k++) { if (k > 400) throw new Error("the page never changed"); await wait(25); }
    t.mark("changed"); await t.roll(3);
    console.log("      the picked size", (await page.locator("input:checked").count()) ? "is still there" : "WAS LOST");
  } finally { writeFileSync(file, text); }
  t.save(); await context.close();
}

const FILM: Record<string, (url: string, cwd: string) => Promise<void>> = {
  "b-home": (u) => home("home-blood", u, true), "n-home": (u) => home("home-next", u, false),
  "b-wall": async (u) => { await wall("wall-blood", u, [42, 44]); await missing("wall-blood-404", u); }, "n-wall": (u) => wall("wall-next", u, [42]),
  "b-buy": async (u) => { await purchase("buy-blood", u, 43, true); await purchase("noscript-blood", u, 43, false); await two("two-silent", u, 43, false); },
  "n-buy": async (u) => { await purchase("buy-next", u, 42, true); await purchase("noscript-next", u, 42, false); },
  "b-live": (u) => two("two-blood", u, 43, true), "n-live": (u) => two("two-next", u, 43, true),
  "b-rest": (u) => shop("blood", u), "n-rest": (u) => shop("next", u),
  "b-reload": (u, cwd) => reload("reload-blood", u, join(cwd, "ui/wall.blood")),
};
const NAME: Record<string, string> = { "b-packages": "packages", "b-home": "home", "b-wall": "wall", "b-buy": "buy", "b-live": "live", "b-rest": "rest", "b-reload": "reload", "n-project": "ci", "n-home": "dev", "n-live": "devkey", "n-rest": "production" };

for (const step of STEPS) {
  write(step.id);
  if (!step.run || (asked.length && !asked.includes(step.id) && !(step.id === "b-packages" && asked.some((a) => a.startsWith("b-"))) && !(step.id === "n-project" && asked.some((a) => a.startsWith("n-"))))) continue;
  const blood = step.id.startsWith("b-"), cwd = join(dir, "sneaker-drop", blood ? "blood" : "next"), port = blood ? 4131 : 4231, url = `http://127.0.0.1:${port}`, shown: string[] = [];
  if (step.id === "n-project" && asked.length && existsSync(join(cwd, "node_modules"))) continue;
  console.log(step.title);
  let server: ChildProcess | undefined, log = "";
  try {
    for (const command of step.run) {
      shown.push(`$ ${command}`);
      if (!step.check || command !== step.run.at(-1)) { shown.push(...clean(await run(command, cwd))); continue; }
      const db = join(cwd, `film-${step.id}.db`);
      for (const end of ["", "-wal", "-shm"]) rmSync(db + end, { force: true });
      server = spawn("sh", ["-c", command], { cwd, env: { ...env, PORT: String(port), HUNDRED_DB: db }, detached: true });
      for (const s of [server.stdout!, server.stderr!]) s.on("data", (d) => (log += d));
      let ready = false;
      for (let i = 0; i < 400 && !ready; i++) { ready = await fetch(url + step.check[0]!.path).then((r) => r.status === 200, () => false); if (!ready) await wait(250); }
      if (!ready) throw new Error(`${step.id} never answered\n${log.slice(-2000)}`);
      shown.push(...clean(log));
      // The dev server makes each page when it is first asked for. That happens before the camera runs.
      for (const path of ["/", "/drops/switchback", "/nope"]) await fetch(url + path).catch(() => {});
      if (step.id === "n-buy") { const w = await open(WIDE), p = await w.newPage(); await p.goto(`${url}/drops/lowtide`); await size(p, 43).click().catch(() => {}); await buy(p).click({ timeout: 4000 }).catch(() => {}); await wait(2500); await w.close(); }
    }
    while (shown.at(-1) === "") shown.pop();
    if (NAME[step.id]) { Object.assign(said, existsSync(REAL) ? JSON.parse(readFileSync(REAL, "utf8")) : {}, { [NAME[step.id]!]: shown }); writeFileSync(REAL, JSON.stringify(said, null, 1)); }
    await FILM[step.id]?.(url, cwd);
  } finally {
    if (server?.pid) { try { process.kill(-server.pid, "SIGTERM"); } catch {} await wait(700); }
  }
}
await browser.close();
void ((_: BrowserContext) => _);

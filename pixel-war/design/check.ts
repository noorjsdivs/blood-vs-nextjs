// Checks the preview at every width: no sideways scroll, 48px targets, everything on one screen. Then takes pictures.
import { createServer } from "node:http";
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "../../tests/app.ts";

const dist = new URL("./dist/", import.meta.url), shots = new URL("./screenshots/", import.meta.url).pathname;
mkdirSync(shots, { recursive: true });
const TYPES: Record<string, string> = { html: "text/html", css: "text/css", woff2: "font/woff2" };
const server = createServer((req, res) => {
  let body;
  try { body = readFileSync(new URL(`.${req.url}`, dist)); } catch { return res.writeHead(404).end(); }
  res.writeHead(200, { "content-type": TYPES[req.url!.split(".").at(-1)!] ?? "text/plain" }).end(body);
});
await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
const url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;

const SIZES = [[360, 740], [390, 844], [768, 1024], [960, 990], [1024, 768], [1440, 900], [1920, 1080]] as const;
const SHOTS = new Set(["war-dark-390", "war-dark-960", "war2-dark-960", "war-dark-1440", "war2-light-1440", "blank-light-390", "blank-dark-1440", "offline-dark-390", "nohelper-light-960", "few-light-1440", "tied-dark-960", "unsaved-light-390", "war-dark-768", "war-dark-1024", "war-dark-1920"]);
const browser = await chromium.launch({ channel: "chrome" });
let bad = 0;
await Promise.all(SIZES.map(async ([width, height]) => {
  const page = await browser.newPage({ viewport: { width, height } });
  for (const state of ["war", "war2", "next", "unsaved", "few", "blank", "tied", "offline", "nohelper"]) for (const theme of ["dark", "light"]) {
    await page.goto(`${url}/${state}-${theme}.html`);
    await page.evaluate(() => document.fonts.ready);
    const m = await page.evaluate(() => {
      const wall = document.querySelector(".wall")!.getBoundingClientRect(), img = document.querySelector("img")!;
      return {
        sideways: document.documentElement.scrollWidth > innerWidth,
        tall: document.documentElement.scrollHeight - innerHeight,
        small: [...document.querySelectorAll<HTMLElement>("a:not([href='#content']), button")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 48).map((e) => e.innerText),
        cut: [...document.querySelectorAll<HTMLElement>("aside *, h1")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").map((e) => e.innerText),
        wall: `${Math.round(wall.width)}x${Math.round(wall.height)}`, ratio: wall.width / wall.height, drawn: img.naturalWidth === 160 && img.naturalHeight === 100,
      };
    });
    const problems = [m.sideways && "scrolls sideways", m.tall > 0 && `${m.tall}px below the screen`, m.small.length && `small targets: ${m.small}`, m.cut.length && `cut text: ${m.cut}`, Math.abs(m.ratio - 1.6) > 0.01 && `wall ratio ${m.ratio}`, !m.drawn && "wall image not drawn"].filter(Boolean);
    if (problems.length) { bad++; console.log(`${state}-${theme} ${width}x${height}: ${problems.join("; ")}`); }
    if (state === "war" && theme === "dark") console.log(`${width}x${height}: wall ${m.wall}`);
    if (SHOTS.has(`${state}-${theme}-${width}`)) await page.screenshot({ path: `${shots}${state}-${theme}-${width}.png` });
  }
  await page.close();
}));
// Two 960px windows next to each other, as in the recording
const both = await browser.newPage({ viewport: { width: 1920, height: 990 } });
await both.goto(`${url}/pair.html`);
await both.waitForTimeout(500);
await both.screenshot({ path: `${shots}side-by-side-1920.png` });
await browser.close();
server.close();
console.log(bad ? `${bad} problems` : "every state fits at every size");
process.exitCode = bad ? 1 : 0;

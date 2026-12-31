// Checks every page and state at every width, then takes the pictures in screenshots/.
import { createServer } from "node:http";
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "../../tests/app.ts";

const dist = new URL("./dist/", import.meta.url), shots = new URL("./screenshots/", import.meta.url).pathname;
mkdirSync(shots, { recursive: true });
const TYPES: Record<string, string> = { html: "text/html", css: "text/css", woff2: "font/woff2", svg: "image/svg+xml" };
const server = createServer((req, res) => {
  let body;
  try { body = readFileSync(new URL(`.${req.url}`, dist)); } catch { return res.writeHead(404).end(); }
  res.writeHead(200, { "content-type": TYPES[req.url!.split(".").at(-1)!] ?? "text/plain" }).end(body);
});
await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
const url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;

// 960 and 720 are half of a 1920 and a 1440 screen, the way the stage shows them
const SIZES = [[360, 740], [390, 844], [720, 700], [768, 1024], [960, 880], [1024, 768], [1440, 900], [1920, 1080]] as const;
const SHOTS = new Set(["open-dark-390", "picked-light-390", "gone-dark-390", "late-light-360", "home-dark-390", "order-dark-390", "picked-dark-1440", "picked-light-1440", "soldout-dark-1440", "soon-dark-1440", "bought-light-960", "rush-dark-960", "rush-dark-720", "offline-dark-768", "home-dark-1440", "home-light-960", "order-light-1440", "about-light-1440", "picked-dark-1920", "open-dark-1024"]);
const files = (JSON.parse(readFileSync(new URL("states.json", dist), "utf8")) as string[]).flatMap((s) => [`${s}-dark`, `${s}-light`]);
const browser = await chromium.launch({ channel: "chrome" });
const problems: string[] = [];
const look = () => {
  const visible = (e: HTMLElement) => e.offsetParent && !e.closest(".sr-only") && !e.matches("[href='#content']");
  const all = <T extends HTMLElement>(q: string) => [...document.querySelectorAll<T>(q)].filter(visible);
  const buy = document.querySelector<HTMLElement>("button.bg-lime");
  return {
    sideways: document.documentElement.scrollWidth - innerWidth,
    buyBelow: buy ? Math.ceil(buy.getBoundingClientRect().bottom - innerHeight) : 0,
    covered: (() => { const last = document.querySelector("label.size"), bar = document.querySelector(".sticky"); return last && bar ? Math.ceil(last.getBoundingClientRect().bottom - bar.getBoundingClientRect().top) : 0; })(),
    small: all("a, button, label.size").filter((e) => e.getBoundingClientRect().height < 48 || e.getBoundingClientRect().width < 24).map((e) => e.innerText.trim()),
    cut: all("h1, h2, p, dd, button, a, legend").filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").map((e) => e.innerText.trim()),
    broken: [...document.images].filter((i) => !i.naturalWidth).length,
  };
};
const report = (name: string, m: ReturnType<typeof look>) => {
  const bad = [m.sideways > 0 && `${m.sideways}px sideways`, m.buyBelow > 0 && `Buy is ${m.buyBelow}px below the screen`, m.covered > 0 && `sizes covered by ${m.covered}px`, m.small.length && `small: ${m.small}`, m.cut.length && `cut: ${m.cut}`, m.broken && `${m.broken} broken images`].filter(Boolean);
  if (bad.length) problems.push(`${name}: ${bad.join("; ")}`);
};
await Promise.all(SIZES.flatMap((size) => ["dark", "light"].map((theme) => [...size, theme] as const)).map(async ([width, height, theme]) => {
  const page = await browser.newPage({ viewport: { width, height } });
  for (const file of files.filter((f) => f.endsWith(theme))) {
    await page.goto(`${url}/${file}.html`);
    await page.evaluate(() => document.fonts.ready);
    report(`${file} ${width}x${height}`, await page.evaluate(look));
    if (SHOTS.has(`${file}-${width}`)) await page.screenshot({ path: `${shots}${file}-${width}.png` });
  }
  await page.close();
}));
for (const [width, height] of [[1440, 900], [1920, 1080]]) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${url}/stage.html`, { waitUntil: "networkidle" });
  report(`stage ${width}x${height}`, await page.evaluate(look));
  await page.screenshot({ path: `${shots}stage-${width}.png` });
}
await browser.close();
server.close();
console.log(problems.join("\n") || `${files.length} pages fit at all ${SIZES.length} sizes, and the stage at 2`);
process.exitCode = problems.length ? 1 : 0;

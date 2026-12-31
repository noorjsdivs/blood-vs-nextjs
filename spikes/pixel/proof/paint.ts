// Real Chrome: paint in window A by mouse and by touch, and compare every pixel with window B.
import { chromium, type Page } from "../../../tests/app.ts";

const url = process.env.URL ?? "http://127.0.0.1:4300";
const browser = await chromium.launch({ channel: "chrome" });
const errors: string[] = [];
const open = async (options = {}) => {
  const page = await (await browser.newContext(options)).newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => r.status() >= 400 && !r.url().endsWith("/favicon.ico") && errors.push(`${r.status()} ${r.url()}`));
  page.on("console", (m) => m.type() === "error" && !m.location().url.endsWith("/favicon.ico") && errors.push(m.text())); // the spike has no icon
  await page.goto(url);
  await page.getByText("Live", { exact: true }).waitFor();
  await page.waitForTimeout(200);
  return page;
};
/** The canvas as one color string per cell. */
const pixels = (page: Page) =>
  page.evaluate(() => {
    const c = document.querySelector("canvas")!;
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    return Array.from({ length: d.length / 4 }, (_, i) => `${d[i * 4]},${d[i * 4 + 1]},${d[i * 4 + 2]}`);
  });
const count = (all: string[], color: string) => all.filter((p) => p === color).length;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name} ${detail}`);
  if (!ok) process.exitCode = 1;
};
const LIME = "200,255,61", RED = "255,77,77";

const a = await open(), b = await open();
const before = await pixels(a);
const box = (await a.locator("canvas").boundingBox())!;
const at = (x: number, y: number) => [box.x + ((x + 0.5) / 160) * box.width, box.y + ((y + 0.5) / 100) * box.height] as const;

await a.mouse.move(...at(10, 50));
await a.mouse.down();
await a.mouse.move(...at(149, 50)); // one jump across the board, like a very fast stroke
await a.mouse.up();
await a.waitForTimeout(400);
const pa = await pixels(a), pb = await pixels(b);
const row = pa.slice(50 * 160 + 10, 50 * 160 + 150);
check("a fast stroke has no gaps", row.every((p) => p === LIME), `${count(row, LIME)} of 140 cells`);
check("window B shows the same picture", pa.every((p, i) => p === pb[i]), `${pa.filter((p, i) => p !== before[i]).length} cells changed`);

await a.mouse.move(...at(20, 20));
await a.waitForTimeout(200);
check("moving without pressing paints nothing", (await pixels(a)).every((p, i) => p === pa[i]));

const phone = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await phone.getByRole("button", { name: "Color 3" }).tap();
const pbox = (await phone.locator("canvas").boundingBox())!;
const cdp = await phone.context().newCDPSession(phone);
const y = pbox.y + pbox.height * 0.25;
const touch = (type: "touchStart" | "touchMove" | "touchEnd", x?: number) =>
  cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y }] });
await touch("touchStart", pbox.x + 40);
for (let x = 60; x <= 300; x += 20) await touch("touchMove", pbox.x + x);
await touch("touchEnd");
await phone.waitForTimeout(400);
const pp = await pixels(phone), pb2 = await pixels(b);
check("touch drag paints on a phone", count(pp, RED) > 90, `${count(pp, RED)} red cells`);
check("the desktop window shows the phone's stroke", pp.every((p, i) => p === pb2[i]));

const late = await open();
check("a window opened later gets the whole board", (await pixels(late)).every((p, i) => p === pp[i]));
check("no browser errors", errors.length === 0, errors.join(" | "));
await a.screenshot({ path: new URL("../target/paint.png", import.meta.url).pathname });
await browser.close();

// Records real pages for the film. Two ways:
//   Take.start(...)  sixty pictures for every second, however long each one needs: the page's own animations wait between two pictures.
//   live(...)        what Chrome shows in real time. For the crowd, because a thousand shoppers can't wait for a camera.
// The mouse is not in the pictures. Its place is written down, and the film draws it, so it stays sharp when the camera comes close.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const OUT = join(import.meta.dirname, "../public/takes");
const STEP = 1000 / 60;
/** While a page is being left, Chrome sometimes never answers. Then this picture is skipped. */
const soon = (promise, ms, otherwise) => Promise.race([promise, new Promise((r) => setTimeout(r, ms, otherwise))]);
const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const list = () => writeFileSync(join(OUT, "list.json"), JSON.stringify(readdirSync(OUT).filter((f) => f.endsWith(".json") && f !== "list.json").map((f) => f.slice(0, -5))));

function holdAnimations() {
  const time = new WeakMap(), over = new WeakSet();
  window.filmTick = (ms) => {
    for (const a of document.getAnimations()) {
      if (over.has(a) || a.timeline !== document.timeline) continue;
      const known = time.get(a);
      if (known === undefined) a.pause();
      const now = known === undefined ? 0 : known + ms, end = Number(a.effect?.getComputedTiming().endTime ?? 0);
      if (now >= end) { over.add(a); a.finish(); } else { a.currentTime = now; time.set(a, now); }
    }
  };
  addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = "nextjs-portal{display:none!important}*{caret-color:transparent!important}html{scrollbar-width:none}"; document.head.append(s); });
}

export class Take {
  pictures = 0; last = ""; frames = []; marks = {}; rests = []; cuts = []; boxes = {}; left = -1;
  constructor(name, page, camera, { width, height, sharp, mouse }) {
    Object.assign(this, { name, page, camera, width, height, sharp, mouse: mouse ?? { x: width * 0.68, y: height * 0.8, down: false } });
    page.on("framenavigated", (f) => { if (f === page.mainFrame()) this.left = this.frames.length; });
  }
  /** Call it before the first page is opened. */
  static async start(name, page, { width = 1440, height = 810, sharp = 2, mouse } = {}) {
    rmSync(join(OUT, name), { recursive: true, force: true });
    mkdirSync(join(OUT, name), { recursive: true });
    await page.context().addInitScript(holdAnimations);
    return new Take(name, page, await page.context().newCDPSession(page), { width, height, sharp, mouse });
  }
  mark(name) { this.marks[name] = this.frames.length; }
  async box(name, target) {
    const b = await target.boundingBox();
    if (!b) throw new Error(`${this.name}: "${name}" is not on the screen`);
    this.boxes[name] = [b.x, b.y, b.width, b.height].map(Math.round);
  }
  /** One picture. A picture that is the same as the one before isn't stored again. */
  async frame() {
    const tops = await Promise.all(this.page.frames().map((f) => soon(f.evaluate((ms) => { window.filmTick?.(ms); return window.scrollY; }, STEP).catch(() => 0), 700, 0)));
    const data = await soon(this.camera.send("Page.captureScreenshot", { format: "jpeg", quality: 90, optimizeForSpeed: true, clip: { x: 0, y: tops[0], width: this.width, height: this.height, scale: this.sharp } }).then((p) => p.data, () => null), 2500, null);
    const hash = data && createHash("md5").update(data).digest("hex");
    if (data && hash !== this.last) { this.last = hash; writeFileSync(join(OUT, this.name, `${String(++this.pictures).padStart(4, "0")}.jpg`), Buffer.from(data, "base64")); }
    this.frames.push([this.pictures, Math.round(this.mouse.x), Math.round(this.mouse.y), this.mouse.down ? 1 : 0]);
    // A second window next to this one, in the same step.
    await this.also?.frame();
  }
  async roll(seconds) { for (let n = Math.round(seconds * 60); n > 0; n--) await this.frame(); }
  /** A new page took the screen: the film blends the two. */
  async cut(mark) {
    await this.page.waitForLoadState("load").catch(() => {});
    await this.page.evaluate(() => document.fonts.ready.then(() => undefined));
    await this.page.waitForTimeout(350);
    if (!this.also && this.left >= 0 && this.frames.length - this.left < 60) this.frames.length = this.left;
    this.left = -1;
    this.cuts.push(this.frames.length);
    if (mark) this.mark(mark);
    await this.frame();
  }
  async to(target, at = { x: 0.5, y: 0.5 }) {
    const box = async () => { const b = await target.boundingBox(); if (!b) throw new Error(`${this.name}: nowhere to go`); return b; };
    let b = await box();
    if (b.y < 60 || b.y + b.height > this.height - 24) { const top = await this.page.evaluate(() => window.scrollY); await this.scroll(top + b.y + b.height / 2 - this.height * 0.55, 0.8); b = await box(); }
    this.rests.push(this.frames.length);
    const from = { ...this.mouse }, goal = { x: b.x + b.width * at.x, y: b.y + b.height * at.y }, far = Math.hypot(goal.x - from.x, goal.y - from.y), steps = Math.round(18 + Math.min(30, far / 24));
    for (let n = 1; n <= steps; n++) {
      const d = ease(n / steps), bend = Math.sin(Math.PI * d) * Math.min(36, far * 0.06);
      this.mouse.x = from.x + (goal.x - from.x) * d; this.mouse.y = from.y + (goal.y - from.y) * d - bend;
      await this.page.mouse.move(this.mouse.x, this.mouse.y);
      await this.frame();
    }
  }
  async press(target, mark, at) {
    await this.to(target, at);
    await this.roll(0.07);
    if (mark) this.mark(mark);
    this.mouse.down = true; await this.page.mouse.down(); await this.roll(0.08);
    this.mouse.down = false; await this.page.mouse.up(); await this.roll(0.05);
  }
  async scroll(to, seconds = 1.1) {
    this.rests.push(this.frames.length);
    const [from, end] = await this.page.evaluate(() => [scrollY, document.documentElement.scrollHeight - innerHeight]);
    to = Math.max(0, Math.min(to, end));
    if (Math.abs(to - from) < 2) return;
    const steps = Math.round(seconds * 60);
    for (let n = 1; n <= steps; n++) { await this.page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), from + (to - from) * ease(n / steps)); await this.frame(); }
  }
  save() {
    const { width, height, marks, rests, cuts, boxes, frames } = this;
    writeFileSync(join(OUT, `${this.name}.json`), JSON.stringify({ width, height, marks, rests, cuts, boxes, frames }));
    list();
    console.log(`${this.name}: ${(frames.length / 60).toFixed(1)} s, ${this.pictures} pictures, marks ${JSON.stringify(marks)}`);
  }
}

/** Films what Chrome draws, as it happens. `act` gets `mark(name)`. Nothing is made faster or slower here. */
export async function live(name, page, { width, height, boxes = {} }, act) {
  rmSync(join(OUT, name), { recursive: true, force: true });
  mkdirSync(join(OUT, name), { recursive: true });
  const camera = await page.context().newCDPSession(page), shots = [], marks = {};
  camera.on("Page.screencastFrame", ({ data, metadata, sessionId }) => { shots.push([metadata.timestamp, data]); camera.send("Page.screencastFrameAck", { sessionId }).catch(() => {}); });
  const size = await page.evaluate(() => devicePixelRatio);
  await camera.send("Page.startScreencast", { format: "jpeg", quality: 88, maxWidth: width * size, maxHeight: height * size, everyNthFrame: 1 });
  await page.waitForTimeout(400);
  const wall = {};
  await act({ mark: (m) => { wall[m] = Date.now() / 1000; } });
  await camera.send("Page.stopScreencast");
  const start = shots[0][0], end = shots.at(-1)[0], frames = [];
  shots.forEach(([, data], k) => writeFileSync(join(OUT, name, `${String(k + 1).padStart(4, "0")}.jpg`), Buffer.from(data, "base64")));
  for (let t = start, k = 0; t <= end; t += 1 / 60) { while (k + 1 < shots.length && shots[k + 1][0] <= t) k++; frames.push([k + 1, -500, -500, 0]); }
  for (const [m, t] of Object.entries(wall)) marks[m] = Math.max(0, Math.min(frames.length - 1, Math.round((t - start) * 60)));
  const where = {};
  for (const [k, target] of Object.entries(boxes)) { const b = await target.boundingBox(); if (b) where[k] = [b.x, b.y, b.width, b.height].map(Math.round); }
  writeFileSync(join(OUT, `${name}.json`), JSON.stringify({ width, height, marks, rests: [], cuts: [], boxes: where, frames }));
  list();
  const gaps = shots.slice(1).map(([t], k) => t - shots[k][0]);
  console.log(`${name}: ${(end - start).toFixed(1)} s, ${shots.length} pictures, ${(shots.length / (end - start)).toFixed(0)} a second, longest wait ${(Math.max(...gaps) * 1000).toFixed(0)} ms, marks ${JSON.stringify(marks)}`);
}

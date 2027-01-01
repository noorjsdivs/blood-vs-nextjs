// Films a few seconds of Blood Royale, a game written in Blood, while it plays itself:  node video/film/tools/game.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "../../../tests/node_modules/@playwright/test/index.mjs";
const OUT = join(import.meta.dirname, "../public/pages"), raw = join(OUT, "royale-raw"), place = join(OUT, "royale"), SECONDS = 9;
for (const d of [raw, place]) { rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); }
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--mute-audio"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 810 } }), shots = [];
await page.goto("https://cleto.dev/bloodroyale/");
await page.waitForTimeout(5000);
await page.getByText("watch", { exact: true }).first().click();
await page.waitForTimeout(6000);
await page.addStyleTag({ content: "button{visibility:hidden!important}" });
const cdp = await page.context().newCDPSession(page);
cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => { const f = join(raw, `${String(shots.length).padStart(4, "0")}.jpg`); writeFileSync(f, data, "base64"); shots.push([f, metadata.timestamp]); cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {}); });
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, everyNthFrame: 1 });
await page.waitForTimeout(SECONDS * 1000);
await cdp.send("Page.stopScreencast");
await browser.close();
const list = shots.map(([f, t], k) => `file '${f}'\nduration ${Math.max(0.001, (shots[k + 1]?.[1] ?? t + 0.03) - t)}`).join("\n");
writeFileSync(join(raw, "list.txt"), list);
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(raw, "list.txt"), "-vf", "fps=30", "-q:v", "3", join(place, "%04d.jpg")]);
rmSync(raw, { recursive: true, force: true });
const index = join(OUT, "royale.json"), frames = readdirSync(place).length;
writeFileSync(index, JSON.stringify({ url: "https://cleto.dev/bloodroyale/", frames }));
console.log(`${shots.length} pictures filmed, ${frames} kept, 30 in a second`);

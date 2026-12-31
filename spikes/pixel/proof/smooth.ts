// Frames per second in a real Chrome window: quiet, then while a crowd of 1,000 paints.
import { spawn } from "node:child_process";
import { chromium } from "../../../tests/app.ts";

const browser = await chromium.launch({ channel: "chrome" });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
await page.goto("http://127.0.0.1:4300");
await page.getByText("Live", { exact: true }).waitFor();
const frames = () =>
  page.evaluate(() => new Promise<{ fps: number; slowest: number }>((done) => {
    const at: number[] = [];
    const step = (t: number) => { at.push(t); if (t - at[0]! < 5000) return requestAnimationFrame(step); const gaps = at.slice(1).map((x, i) => x - at[i]!); done({ fps: Math.round((gaps.length / (t - at[0]!)) * 1000), slowest: Math.round(Math.max(...gaps)) }); };
    requestAnimationFrame(step);
  }));
console.log("quiet:   ", JSON.stringify(await frames()));
const crowd = spawn("node", [new URL("crowd.ts", import.meta.url).pathname, "1000", "200"], { stdio: ["ignore", "pipe", "inherit"] });
let log = "";
crowd.stdout.on("data", (d) => (log += d));
while (!log.includes("connections open")) await page.waitForTimeout(100);
await page.waitForTimeout(1500);
console.log("crowd:   ", JSON.stringify(await frames()), await page.locator(".status").innerText().then((t) => t.replace(/\s+/g, " ")));
await page.screenshot({ path: new URL("../target/crowd.png", import.meta.url).pathname });
await new Promise((done) => crowd.on("exit", done));
console.log(log);
await browser.close();

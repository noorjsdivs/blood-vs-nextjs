// Memory and delay with 200 and 1,000 live connections.
// 60 pairs are sold one after another, at uneven moments so they don't fall in step with the stores' 50 ms beat.
// The delay runs from sending the order until another connection shows that pair as sold.
import { type ClientRequest, get } from "node:http";
import { shopper, type Stock } from "../tests/store.ts";
import { type App, measure, median, sleep, usage, withApp } from "./lib.ts";

const SALES = 60;
type Window = { stream: ClientRequest; seen: { at: number; left: number }[] };

const open = (app: App) =>
  new Promise<Window>((done, fail) => {
    const seen: Window["seen"] = [];
    const stream = get(`${app.url}/api/drops/switchback/live`, { agent: false }, (res) => {
      let text = "";
      res.setEncoding("utf8").on("error", () => {}).on("data", (part) => {
        const at = performance.now();
        text += part;
        for (let end; (end = text.indexOf("\n\n")) >= 0; text = text.slice(end + 2)) {
          const data = text.slice(0, end).split("\n").find((l) => l.startsWith("data:"));
          if (data) seen.push({ at, left: (JSON.parse(data.slice(5)) as Stock).unsold.reduce((a, b) => a + b, 0) });
        }
        if (seen.length) done({ stream, seen });
      });
    });
    stream.on("error", fail);
  });

async function sell(app: App, windows: Window[], first: number) {
  if ((await app.restock()) !== 204) throw new Error("no restock");
  await sleep(500);
  const before = usage(app);
  const sales: { at: number; pair: number }[] = [];
  const sizes = [43, 42, 44, 41, 45]; // the five sizes with at least 10 pairs, 12 sales each at most
  for (let i = 0; i < SALES; i++) {
    const at = performance.now();
    const { where } = await app.buy("switchback", `size=${sizes[i % sizes.length]}`, shopper(first + i));
    const pair = Number(/\/pairs\/(\d+)$/.exec(where ?? "")?.[1]);
    if (pair) sales.push({ at, pair });
    await sleep(70 + ((i * 37) % 50));
  }
  await sleep(500);
  const after = usage(app);
  const shows = (w: Window, s: { at: number; pair: number }) => w.seen.find((e) => e.at >= s.at && e.left <= 100 - s.pair)!.at - s.at;
  // A different window for every sale, because a server tells its windows one after another
  const one = sales.map((s, i) => shows(windows[(i * 97) % windows.length]!, s));
  const last = sales.map((s) => Math.max(...windows.map((w) => shows(w, s))));
  return { sold: sales.length, oneWindowMs: median(one), lastWindowMs: median(last), afterMB: after.mb, afterRssMB: after.rssMB, saleCpuMs: after.cpuMs - before.cpuMs, delays: one.map((n) => Math.round(n * 10) / 10) };
}

await measure("live", `Memory (MB, server and child processes) and delay (ms) with 200 and 1,000 live connections, while ${SALES} orders come in.`, (stack) =>
  withApp(stack, async (app) => {
    await sleep(2000);
    const idle = usage(app);
    const windows: Window[] = [];
    const out: Record<string, object> = {};
    for (const count of [200, 1000]) {
      // 50 at a time, because macOS lets only 128 new connections wait
      while (windows.length < count) windows.push(...(await Promise.all(Array.from({ length: 50 }, () => open(app)))));
      await sleep(2000);
      out[count] = { ...usage(app), ...(await sell(app, windows, count * 10)) };
    }
    for (const w of windows) w.stream.destroy();
    return { idle, ...out };
  }),
);

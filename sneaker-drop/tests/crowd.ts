// Sends in the crowd from SPEC.md: everyone connects within 3 seconds, and after t seconds (t / 20)² of them have ordered.
// Run: node tests/crowd.ts blood|next [shoppers] [--watch]   With --watch you get 10 seconds to open the store first, and 30 to look afterwards.
// One run on a busy Mac is a check, not a result.
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import { Agent, get, request } from "node:http";
import { App, FULL, shopper, SIZES, type Stack, type Stock } from "./app.ts";

const stack = process.argv[2] as Stack;
if (stack !== "blood" && stack !== "next") throw new Error("Say which store: blood or next");
const watching = process.argv.includes("--watch");
const shoppers = Number(process.argv[3] ?? 1000);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const middle = (n: number[]) => [...n].sort((a, b) => a - b)[Math.floor(n.length / 2)]!;

// The same random numbers every time, so every store gets the same crowd.
let seed = 42;
const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const pickSize = () => { let n = random() * 100; return SIZES[FULL.findIndex((made) => (n -= made) < 0)]!; };
const crowd = Array.from({ length: shoppers }, (_, i) => ({ at: 20_000 * Math.sqrt((i + 1) / shoppers), size: pickSize(), second: pickSize(), joins: random() * 3000 }));

const app = new App(stack);
await app.start();
/** The server and all its child processes, in MB. */
function memory() {
  const all = spawnSync("ps", ["-axo", "pid=,ppid=,rss="], { encoding: "utf8" }).stdout.trim().split("\n").map((l) => l.trim().split(/\s+/).map(Number) as [number, number, number]);
  const tree = [app.pid!];
  for (const pid of tree) for (const [child, parent] of all) if (parent === pid) tree.push(child);
  return all.filter(([pid]) => tree.includes(pid)).reduce((n, [, , kb]) => n + kb, 0) / 1024;
}
await sleep(1000);
const idle = memory();
if (watching) {
  console.log(`Open ${app.url}/drops/switchback now. The crowd comes in 10 seconds.`);
  await sleep(10_000);
}

/** When each window first showed this many pairs left, or fewer. */
const seen = crowd.map(() => [] as { at: number; left: number }[]);
let messages = 0, peak = 0, most = 0, broken = 0;
const streams = await Promise.all(crowd.map(async ({ joins }, i) => {
  await sleep(joins);
  return new Promise<ReturnType<typeof get>>((done) => {
    const req = get(`${app.url}/api/drops/switchback/live`, { agent: false }, (res) => {
      let text = "";
      res.setEncoding("utf8").on("data", (part) => {
        text += part;
        for (let end; (end = text.indexOf("\n\n")) >= 0; text = text.slice(end + 2)) {
          const data = text.slice(0, end).split("\n").find((l) => l.startsWith("data:"));
          if (!data) continue;
          const stock: Stock = JSON.parse(data.slice(5));
          const left = stock.unsold.reduce((a, b) => a + b, 0);
          messages++;
          most = Math.max(most, stock.here);
          if (seen[i]!.at(-1)?.left !== left) seen[i]!.push({ at: performance.now(), left });
        }
      });
      res.on("error", () => {});
      done(req);
    });
    req.on("error", () => { broken++; done(req); });
  });
}));
const watch = setInterval(() => (peak = Math.max(peak, memory())), 1000);

const agent = new Agent({ keepAlive: true });
const buy = (i: number, size: number) =>
  new Promise<{ sent: number; took: number; status: number; where: string }>((done, fail) => {
    const sent = performance.now();
    const req = request(`${app.url}/api/drops/switchback/buy`, { method: "POST", agent, headers: { "content-type": "application/x-www-form-urlencoded", origin: app.url, ...shopper(i + 1) } }, (res) => {
      res.resume().on("end", () => done({ sent, took: performance.now() - sent, status: res.statusCode!, where: res.headers.location ?? "" }));
    });
    req.on("error", fail).end(`size=${size}`);
  });

const start = performance.now();
const replies = (await Promise.all(crowd.map(async (s, i) => {
  await sleep(start + s.at - performance.now());
  const first = { i, ...(await buy(i, s.size)) };
  return first.where.includes("?late=") ? [first, { i, ...(await buy(i, s.second)) }] : [first];
}))).flat();
await sleep(1000);
clearInterval(watch);
peak = Math.max(peak, memory());

const sales = replies.flatMap((r) => { const pair = Number(/\/pairs\/(\d+)$/.exec(r.where)?.[1]); return pair ? [{ ...r, pair }] : []; });
const shows = (window: number, s: { sent: number; pair: number }) => (seen[window]!.find((e) => e.left <= 100 - s.pair)?.at ?? NaN) - s.sent;
const other = sales.map((s) => shows((s.i + 1) % shoppers, s));
const everyone = sales.map((s) => Math.max(...seen.map((_, w) => shows(w, s))));
const inDatabase = app.sql<{ n: number; pairs: number }>("SELECT count(*) AS n, count(DISTINCT pair) AS pairs FROM orders WHERE drop_id = 1")[0]!;
const end = app.sql<{ n: number }>("SELECT sum(unsold) AS n FROM stock WHERE drop_id = 1")[0]!.n;
const ms = (n: number) => `${n.toFixed(0)} ms`;
console.log(`shoppers            ${shoppers}, broken connections ${broken}, most people here ${most}
orders sent         ${replies.length}, not answered with 303: ${replies.filter((r) => r.status !== 303).length}
pairs confirmed     ${sales.length}, different numbers ${new Set(sales.map((s) => s.pair)).size}, in the database ${inDatabase.n}, left ${end}
windows up to date  ${seen.filter((s) => s.at(-1)?.left === end).length} of ${shoppers}
order answered      middle ${ms(middle(replies.map((r) => r.took)))}, slowest ${ms(Math.max(...replies.map((r) => r.took)))}
another window      middle ${ms(middle(other))}, slowest ${ms(Math.max(...other))}
every window        middle ${ms(middle(everyone))}, slowest ${ms(Math.max(...everyone))}
memory              idle ${idle.toFixed(1)} MB, highest ${peak.toFixed(1)} MB
messages received   ${messages.toLocaleString("en-US")}`);
const fine = !broken && sales.length === 100 - end && new Set(sales.map((s) => s.pair)).size === sales.length && inDatabase.n === sales.length && seen.every((s) => s.at(-1)?.left === end);
if (watching) await sleep(30_000);
for (const s of streams) s.destroy();
agent.destroy();
await app.stop();
rmSync(app.dir, { recursive: true, force: true });
console.log(fine ? "never oversold" : "SOMETHING IS WRONG");
process.exit(fine ? 0 : 1);

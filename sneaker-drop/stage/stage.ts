// The stage from SPEC.md: both stores on one page, one crowd button and live readings.
// Run: node stage/stage.ts   Build both stores first. Starts its own two stores, each with a new database, and stops them at the end.
import { type ChildProcess, execFile, fork, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { createServer, type ServerResponse } from "node:http";
import { join } from "node:path";
import { promisify } from "node:util";
import { App, type Stack } from "../tests/store.ts";
import type { Orders, Report } from "./shoppers.ts";
import { SlowLink } from "./slow.ts";
import { explainWindow, resultsPage } from "./results.ts";
import { notesPage, PICTURE, videoPage } from "./video.ts";

const PORT = 4400; // The stores allow only this address to show them.
const HERE = `http://127.0.0.1:${PORT}`;
const DROP = "/drops/switchback";
const folder = import.meta.dirname, repo = join(folder, "../..");
const NAMES: Record<Stack, string> = { blood: "Blood", next: "Next.js" };
const STACKS = Object.keys(NAMES) as Stack[];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const stop = (why: string): never => { console.error(why); process.exit(1); };

for (const [name, built, how] of [["Blood", "blood/dist/hundred", "blood/build.sh"], ["Next.js", "next/.next/standalone/sneaker-drop/next/server.js", "npm run build in next/"]])
  if (!existsSync(join(folder, "..", built!))) stop(`The ${name} store isn't built yet. Run ${how} first.`);
if (await fetch(HERE).then(() => true, () => false)) stop(`Port ${PORT} is in use. Is the stage already open?`);

const css = spawnSync(join(repo, ".tools/tailwindcss"), ["-i", join(folder, "stage.css"), "--minify"], { encoding: "utf8" });
if (css.status !== 0) stop(css.stderr || "The Tailwind CLI is missing from .tools/.");

// ---- The two stores, and a crowd process for each ----
type Side = { app: App; crowd: ChildProcess; link?: SlowLink; report?: Report; memory: number; live: number | null; down: boolean };
const side = {} as Record<Stack, Side>;
const close = () => {
  for (const s of Object.values(side)) {
    if (s.app.pid) try { process.kill(s.app.pid, "SIGKILL"); } catch { /* already gone */ }
    s.crowd?.kill();
    rmSync(s.app.dir, { recursive: true, force: true });
  }
};
process.on("exit", close);
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(signal, () => process.exit());

await Promise.all(STACKS.map(async (stack) => {
  const app = new App(stack);
  app.key = randomUUID();
  const s = (side[stack] = { app, memory: 0, live: null, down: false } as unknown as Side);
  await app.start();
  s.crowd = fork(join(folder, "shoppers.ts"), [app.url]);
  s.crowd.on("message", (r: Report) => (s.report = r));
}));
const both = STACKS.map((s) => side[s]);

// ---- What the page shows ----
type Phase = "ready" | "restocking" | "joining" | "ordering" | "loading";
let phase: Phase = "ready", shoppers = 0, step: "full" | "joining" | "ordering" | "over" = "full", note = "Only for showing: both stores share this Mac.";
const count = (n: number) => n.toLocaleString("en-US");
function state() {
  const reports = both.map((s) => s.report);
  const stopped = STACKS.filter((s) => side[s].down).map((s) => NAMES[s]);
  const broken = STACKS.filter((s) => side[s].report?.broken).map((s) => `${NAMES[s]} lost ${count(side[s].report!.broken)}`);
  const status = stopped.length ? `${stopped.join(" and ")} stopped. Start the stage again.`
    : phase === "joining" ? `${count(Math.min(...reports.map((r) => r?.connected ?? 0)))} of ${count(shoppers)} shoppers are in both stores.`
    : phase === "ordering" ? `${count(Math.min(...reports.map((r) => r?.served ?? 0)))} of ${count(shoppers)} have tried to buy.`
    : phase === "restocking" ? "Putting all pairs back."
    : phase === "loading" ? "Loading both on slow 4G."
    : broken.length ? `Connections failed: ${broken.join(", ")}.` : note;
  const least = (key: "connected" | "served") => Math.min(...reports.map((r) => r?.[key] ?? 0)) / (shoppers || 1);
  return {
    /** A page from before a restart shows stores that are gone, so it loads again. */
    stage: process.pid,
    busy: phase !== "ready", status, step, shoppers,
    /** How far the current step is, from 0 to 1. The slower store counts. */
    done: step === "joining" ? least("connected") : step === "ordering" ? least("served") : 0,
    stores: Object.fromEntries(STACKS.map((k) => {
      const { report, memory, live } = side[k];
      return [k, { live, delay: report?.delay ?? null, memory, twice: report?.oversold ?? 0 }];
    })),
  };
}
const windows = new Set<ServerResponse>();
let sent = "";
setInterval(() => {
  const text = JSON.stringify(state());
  if (text === sent) return;
  sent = text;
  for (const w of windows) w.write(`data: ${text}\n\n`);
}, 200);

const command = promisify(execFile);
async function footprint(pid: number) {
  try {
    return Number(/phys_footprint: (\d+) B/.exec((await command("footprint", ["-f", "bytes", "-p", String(pid)])).stdout)?.[1] ?? 0);
  } catch { return 0; } // The process has just ended.
}
/** Each server with all its child processes, in MB, counted like Activity Monitor and bench/lib.ts. Nothing waits for it. */
async function readMemory() {
  const all = (await command("ps", ["-axo", "pid=,ppid="])).stdout.trim().split("\n").map((l) => l.trim().split(/\s+/).map(Number) as [number, number]);
  await Promise.all(both.map(async (s) => {
    const tree = [s.app.pid!];
    for (const pid of tree) for (const [child, parent] of all) if (parent === pid) tree.push(child);
    s.down = !all.some(([pid]) => pid === s.app.pid);
    s.memory = s.down ? 0 : (await Promise.all(tree.map(footprint))).reduce((n, bytes) => n + bytes, 0) / 2 ** 20;
  }));
}
void (async () => { for (;;) { await readMemory().catch(console.error); await sleep(1000); } })();

// ---- The three buttons ----
let run = 0; // Goes up when something new starts, so that whatever ran before stops.
const tell = (order: Orders) => both.forEach((s) => s.crowd.send(order));
async function restock() {
  tell({ type: "leave" });
  await sleep(100);
  const answers = await Promise.all(both.map((s) => s.app.restock()));
  if (answers.some((a) => a !== 204)) throw new Error(`Restocking answered ${answers}`);
  both.forEach((s) => (s.report = undefined));
}
const until = async (mine: number, ready: () => boolean, seconds: number) => {
  for (const end = performance.now() + seconds * 1000; mine === run && !ready() && performance.now() < end; ) await sleep(50);
  return mine === run;
};

async function send(people: number) {
  const mine = ++run;
  phase = step = "joining";
  shoppers = people;
  await restock();
  if (mine !== run) return;
  tell({ type: "join", shoppers: people });
  // Everyone is there, or has failed. Only then may they order, in both stores at the same moment.
  if (!(await until(mine, () => both.every((s) => s.report && s.report.connected + s.report.broken >= people), 15))) return;
  phase = step = "ordering";
  tell({ type: "go", at: Date.now() + 250 });
  if (!(await until(mine, () => both.every((s) => s.report?.done), 60))) return;
  await sleep(3000);
  if (mine !== run) return;
  note = `${STACKS.map((s) => `${NAMES[s]} sold ${side[s].report!.sold}`).join(". ")}.`;
  phase = "ready";
  step = "over";
  tell({ type: "leave" });
}

async function refill() {
  const mine = ++run;
  phase = "restocking";
  await restock().catch((e) => { phase = "ready"; note = "Restocking failed. Look in the terminal."; throw e; });
  if (mine !== run) return;
  note = "All 100 pairs are back in both stores.";
  phase = "ready";
  step = "full";
}

/** New slow links in front of both stores. The page loads both through them at the same moment. */
async function slow() {
  const mine = ++run, old = both.map((s) => s.link);
  phase = "loading";
  const links = await Promise.all(both.map((s) => new SlowLink(s.app.url).open()));
  both.forEach((s, i) => { s.link = links[i]; s.live = null; });
  void (async () => {
    const go = await until(mine, () => {
      const start = Math.min(...links.map((l) => l.opened ?? Infinity));
      both.forEach((s, i) => (s.live = links[i]!.live ? (links[i]!.live! - start) / 1000 : null));
      return both.every((s) => s.live !== null);
    }, 60);
    old.forEach((l) => l?.close());
    if (!go) return;
    note = both.every((s) => s.live !== null) ? "Stock is live in both stores." : "A store didn't finish loading within a minute.";
    phase = "ready";
  })();
  return Object.fromEntries(STACKS.map((k) => [k, side[k].link!.url + DROP]));
}

// ---- The page ----
/** One reading: Blood, the shared label, Next.js. */
const reading = (name: string, label: string, unit: string, bar = true) => {
  const number = (end = "") => `<span class="flex w-20 shrink-0 items-center font-display text-title font-bold whitespace-nowrap tabular-nums md:w-24 ${end}"><span data-value="${name}" data-unit="${unit}" class="${unit ? "after:ml-1 after:text-base after:content-[attr(data-unit)]" : ""} empty:font-sans empty:text-sm empty:font-normal empty:text-muted empty:before:content-['not_yet'] empty:after:hidden"></span></span>`;
  const line = (from: string) => `<span class="hidden min-w-0 flex-1 md:block" aria-hidden="true">${bar ? `<span class="reading-bar block ${from}"></span>` : ""}</span>`;
  return `<tr data-reading="${name}"><td data-store="blood"><span class="flex h-9 items-center justify-end gap-3">${number("justify-end")}${line("origin-right")}</span></td><th scope="row" class="w-36 text-sm font-semibold md:w-48"><button type="button" data-topic="${name}" class="w-full rounded-control py-1 underline decoration-rule underline-offset-4 enabled:hover:decoration-text disabled:no-underline">${label}</button></th><td data-store="next"><span class="flex h-9 items-center gap-3">${line("origin-left")}${number()}</span></td></tr>`;
};
const rows = [reading("live", "Live stock on slow 4G", "s"), reading("delay", "Until others see a sale", "ms"), reading("memory", "Memory of the server", "MB"), reading("twice", "Pairs sold twice", "", false)].join("");
const version = JSON.parse(readFileSync(join(folder, "../next/package.json"), "utf8")).dependencies.next as string;
const html = readFileSync(join(folder, "page.html"), "utf8").replace("ROWS", rows).replace("EXPLAIN", () => explainWindow()).replace("NEXT_VERSION", version).replace("BLOOD_URL", side.blood.app.url + DROP).replace("NEXT_URL", side.next.app.url + DROP);
const files: Record<string, [string, string | Buffer]> = {
  "/stage.css": ["text/css", css.stdout],
  ...Object.fromEntries(["page", "video", "notes"].map((f) => [`/${f}.js`, ["text/javascript", readFileSync(join(folder, `${f}.js`))]])),
  "/video/votes.png": ["image/png", readFileSync(PICTURE)],
  ...Object.fromEntries(["archivo", "archivo-narrow"].map((f) => [`/fonts/${f}.woff2`, ["font/woff2", readFileSync(join(repo, "shared/fonts", `${f}.woff2`))]])),
};

const server = createServer(async (req, res) => {
  // A tests' stage answers only the tests. Another open tab would count as one more visitor.
  if (process.env.STAGE_GUEST && req.headers["x-stage-guest"] !== process.env.STAGE_GUEST) return res.writeHead(503).end();
  // The same Mac under its other name: go to the address the stores allow.
  if (req.method === "GET" && req.headers.host === `localhost:${PORT}`) return res.writeHead(302, { location: HERE + new URL(req.url!, HERE).pathname }).end();
  // Only this page may press the buttons, and only under this address.
  if (req.headers.host !== `127.0.0.1:${PORT}`) return res.writeHead(403).end();
  if (req.method === "POST") {
    if (req.headers.origin !== HERE) return res.writeHead(403).end();
    const answer = (status: number, body?: object) => {
      sent = ""; // Tells every window where things stand, also when it all happened between two updates.
      res.writeHead(status, { "content-type": "application/json" }).end(body && JSON.stringify(body));
    };
    const [, button, people] = req.url!.split("/");
    if (button !== "restock" && phase !== "ready") return answer(409);
    try {
      if (button === "restock") return await refill(), answer(204);
      if (button === "slow") return answer(200, await slow());
      if (button === "send" && ["10", "200", "1000"].includes(people!)) {
        send(Number(people)).catch((e) => { console.error(e); note = "The crowd could not start. Look in the terminal."; phase = "ready"; });
        return answer(204);
      }
      return answer(404);
    } catch (e) {
      console.error(e);
      return answer(500);
    }
  }
  if (req.url === "/live") {
    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" }).write(`data: ${JSON.stringify(state())}\n\n`);
    windows.add(res);
    return res.on("close", () => windows.delete(res));
  }
  // The stores share one theme cookie with these pages, because browsers share cookies between ports.
  const theme = /(?:^|; )theme=(dark|light)(?:;|$)/.exec(req.headers.cookie ?? "")?.[1];
  const themed = (text: string) => (theme ? text.replace("<html", `<html data-theme="${theme}"`) : text);
  if (req.url!.split("?")[0] === "/") {
    return res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "content-security-policy": "frame-ancestors 'self'" }).end(themed(html));
  }
  // Made again on every load, so a change in the plan or a new result shows after a reload.
  const page = { "/video": () => videoPage({ blood: side.blood.app.url, next: side.next.app.url }), "/notes": notesPage, "/results": () => themed(resultsPage()) }[req.url!];
  if (page) {
    try {
      const text = page();
      return res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "content-security-policy": "frame-ancestors 'none'" }).end(text);
    } catch (e) {
      console.error(e);
      return res.writeHead(500, { "content-type": "text/plain; charset=utf-8" }).end(String(e));
    }
  }
  const file = files[req.url!];
  return file ? res.writeHead(200, { "content-type": file[0], "cache-control": "no-cache" }).end(file[1]) : res.writeHead(404).end();
});
server.listen(PORT, "127.0.0.1", () => console.log(`The stage is open at ${HERE}\nThe results: ${HERE}/results\nThe video: ${HERE}/video   Its notes, for a second window: ${HERE}/notes\nBlood ${side.blood.app.url}   Next.js ${side.next.app.url}\nPress Ctrl+C to stop all of it.`));

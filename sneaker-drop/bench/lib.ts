// Shared by all measurements: fresh servers, 10 runs in alternating order, and raw data with the load of the Mac in every row.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { cpus, loadavg, totalmem } from "node:os";
import { join, resolve } from "node:path";
import { App, type Stack } from "../tests/store.ts";
import { sh, sleep } from "../../bench/lib.ts";

export { median, sh, sleep } from "../../bench/lib.ts";
export { type App, type Stack } from "../tests/store.ts";
export const HERE = resolve(import.meta.dirname, "..");
export const PAGES = ["/", "/about", "/drops/switchback"];
/** BENCH_RUNS=1 tries a script out. Then nothing is saved. */
const RUNS = Number(process.env.BENCH_RUNS ?? 10);

/** How much of the processor was free during the last 2 seconds, in percent. */
async function free() {
  const look = () => cpus().reduce((n, { times: t }) => ({ idle: n.idle + t.idle, all: n.all + t.user + t.nice + t.sys + t.idle + t.irq }), { idle: 0, all: 0 });
  const a = look();
  await sleep(2000);
  const b = look();
  return ((b.idle - a.idle) / (b.all - a.all)) * 100;
}

/**
 * Other work on the Mac makes times worse. So each pair of runs, one per store, starts only when at least 40% of the processor is free.
 * After 3 minutes (BENCH_PATIENCE, in seconds) it starts anyway. The rule looks only at the Mac, never at a result, and each row saves what it found.
 */
const QUIET = 40, PATIENCE = Number(process.env.BENCH_PATIENCE ?? 180) * 1000;
async function quiet() {
  const end = performance.now() + PATIENCE;
  let now = await free();
  while (now < QUIET && performance.now() < end) now = await free();
  return now;
}

/** Measures both stores one at a time. The store that goes first alternates. */
export async function measure<T extends object>(name: string, about: string, work: (stack: Stack, run: number) => Promise<T>, { wait = true } = {}) {
  const rows: object[] = [];
  for (let run = 1; run <= RUNS; run++) {
    if (wait) await quiet();
    for (const app of run % 2 ? (["blood", "next"] as const) : (["next", "blood"] as const)) {
      const freeBefore = await free(), load = loadavg()[0]!, at = new Date().toISOString();
      const row = { app, run, at, load, freeBefore, ...(await work(app, run)) };
      rows.push(row);
      console.log(name, app, run, JSON.stringify(row, (k, v) => (k === "files" ? undefined : typeof v === "number" ? Math.round(v * 10) / 10 : Array.isArray(v) ? v.length : v)).slice(0, 400));
    }
  }
  save(name, about, rows);
}

export function save(name: string, about: string, rows: unknown[]) {
  if (RUNS !== 10) return console.log(`${name}: only tried out, not saved`);
  const machine = {
    cpu: cpus()[0]!.model, cores: cpus().length, memoryGB: totalmem() / 2 ** 30,
    macOS: sh("sw_vers", ["-productVersion"]), node: process.version,
    chrome: sh("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--version"]),
    power: sh("pmset", ["-g", "batt"]).split("\n")[0],
  };
  mkdirSync(join(HERE, "bench/results"), { recursive: true });
  writeFileSync(join(HERE, `bench/results/${name}.json`), `${JSON.stringify({ about, date: new Date().toISOString(), machine, rows }, null, 1)}\n`);
  console.log(`saved ${name}`);
}

/** A production server with a new database, after one warm-up visit to every page. */
export async function withApp<T>(stack: Stack, work: (app: App) => Promise<T>) {
  const app = new App(stack);
  await app.start();
  try {
    for (const path of PAGES) await (await fetch(app.url + path)).text();
    return await work(app);
  } finally {
    await app.stop();
    rmSync(app.dir, { recursive: true });
  }
}

/** The server and all its child processes: memory in MB, and processor time used so far in ms.
 * `mb` is what Activity Monitor shows as Memory. `rssMB` leaves out what macOS has compressed, so on a busy Mac it can look too small. */
export function usage(app: App) {
  const all = sh("ps", ["-axo", "pid=,ppid=,rss=,time="]).split("\n").map((l) => l.trim().split(/\s+/));
  const tree = [String(app.pid)];
  for (const pid of tree) for (const [child, parent] of all) if (parent === pid) tree.push(child!);
  const mine = all.filter(([pid]) => tree.includes(pid!));
  const ms = (t: string) => t.split(":").reduce((n, part) => n * 60 + Number(part), 0) * 1000;
  const mb = mine.reduce((n, [pid]) => n + Number(/phys_footprint: (\d+) B/.exec(sh("footprint", ["-f", "bytes", "-p", pid!]))![1]), 0) / 2 ** 20;
  return { processes: mine.length, mb, rssMB: mine.reduce((n, p) => n + Number(p[2]), 0) / 1024, cpuMs: mine.reduce((n, p) => n + ms(p[3]!), 0) };
}

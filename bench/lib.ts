import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { cpus, loadavg, release, totalmem } from "node:os";
import { join, resolve } from "node:path";
import { App, type Stack } from "../tests/app.ts";

export const ROOT = resolve(import.meta.dirname, "..");
export const RUNS = 10;
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const sh = (cmd: string, args: string[]) => execFileSync(cmd, args, { encoding: "utf8" }).trim();

/** Runs a measurement 10 times for each app. The app that goes first alternates. */
export async function alternate<T>(work: (stack: Stack, run: number) => Promise<T>, runs = RUNS) {
  const rows: ({ app: Stack; run: number } & T)[] = [];
  for (let run = 1; run <= runs; run++) {
    for (const stack of run % 2 ? (["blood", "next"] as const) : (["next", "blood"] as const)) {
      rows.push({ app: stack, run, ...(await work(stack, run)) });
    }
  }
  return rows;
}

/** Starts a production server with a fresh database and one warm-up visit to every page. */
export async function withApp<T>(stack: Stack, work: (app: App) => Promise<T>) {
  const app = new App(stack);
  await app.start();
  try {
    for (const path of ["/", "/p/1", "/new", "/about"]) await (await fetch(app.url + path)).text();
    return await work(app);
  } finally {
    await app.stop();
    rmSync(app.dir, { recursive: true });
  }
}

const startLoad = loadavg()[0]!;

export function save(name: string, about: string, rows: unknown[]) {
  mkdirSync(join(ROOT, "bench/results"), { recursive: true });
  const machine = {
    cpu: cpus()[0]!.model,
    cores: cpus().length,
    memoryGB: totalmem() / 2 ** 30,
    macOS: sh("sw_vers", ["-productVersion"]),
    kernel: release(),
    node: process.version,
    chrome: sh("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--version"]),
    power: sh("pmset", ["-g", "batt"]).split("\n")[0],
    // Other apps were open or not: a busy Mac shows up here
    loadAverageBefore: startLoad,
    loadAverageAfter: loadavg()[0],
    openApps: Number(sh("sh", ["-c", "lsappinfo list | grep -c 'type=\"Foreground\"' || true"])),
  };
  const file = join(ROOT, `bench/results/${name}.json`);
  writeFileSync(file, `${JSON.stringify({ about, date: new Date().toISOString(), machine, rows }, null, 1)}\n`);
  console.log(`saved ${file}`);
}

export function median(values: number[]) {
  const v = [...values].sort((a, b) => a - b);
  const mid = v.length >> 1;
  return v.length % 2 ? v[mid]! : (v[mid - 1]! + v[mid]!) / 2;
}

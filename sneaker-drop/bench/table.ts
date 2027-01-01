// Reads results/*.json and compares the two stores. RESULTS.md (report.ts) and the video walkthrough (../stage/video.ts) both use it,
// so a number can't be different in the two places.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { HERE, median } from "./lib.ts";

export type Row = Record<string, any> & { app: string };
type File = { date: string; machine: Record<string, any>; rows: Row[] };
export const names = ["size", "live", "deploy", "lines", "load", "busy", "reload", "build-repeat", "build-clean"];
export const data: Record<string, File | undefined> = Object.fromEntries([...names, "why"].map((n) => {
  const file = join(HERE, `bench/results/${n}.json`);
  return [n, existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : undefined];
}));

// A time counts only if the Mac was quiet: at most 2 of the 20 runs may have started with less than 40% of the processor free.
const busyRuns = (file: string) => data[file]!.rows.filter((r) => r.freeBefore < 40).length;
export const quiet = (file: string) => !!data[file] && busyRuns(file) <= 2;

export type Format = (n: number) => string;
export const kB: Format = (n) => (n === 0 ? "0 kB" : `${(n / 1000).toFixed(1)} kB`);
export const ms: Format = (n) => (n < 10 ? `${n.toFixed(1)} ms` : `${Math.round(n).toLocaleString("en-US")} ms`);
export const s: Format = (n) => `${n.toFixed(1)} s`;
export const MB: Format = (n) => `${n.toFixed(1)} MB`;
export const folderMB: Format = (kib) => `${((kib * 1024) / 1e6).toFixed(1)} MB`;
export const plain: Format = (n) => Math.round(n).toLocaleString("en-US");

export type Cell = { middle: number; text: string; range: string };
export type Compared = { blood: Cell; next: Cell; better: "Blood" | "Next.js" | "Same" | "Too close to call" };

/** Nothing if the test hasn't run, or if it measured times on a busy Mac. A winner is named only if the ranges don't overlap. */
export function compare(file: string, pick: (r: Row) => number, format: Format, { timed = false, more = false } = {}): Compared | undefined {
  if (!data[file] || (timed && !quiet(file))) return;
  const cell = (app: string) => {
    const v = data[file]!.rows.filter((r) => r.app === app).map(pick);
    const low = Math.min(...v), high = Math.max(...v), middle = median(v);
    return { low, high, middle, text: format(middle), range: format(low) === format(high) ? "" : ` (${format(low)} to ${format(high)})` };
  };
  const [b, n] = [cell("blood"), cell("next")];
  const bloodLower = b.high < n.low, nextLower = n.high < b.low;
  const better = b.text + b.range === n.text + n.range ? "Same" : (more ? nextLower : bloodLower) ? "Blood" : (more ? bloodLower : nextLower) ? "Next.js" : "Too close to call";
  return { blood: b, next: n, better };
}

export function countLines(group?: string): Compared {
  const sum = (app: string) => data.lines!.rows.filter((r) => r.app === app && (!group || r.group === group)).reduce((n, r) => n + r.lines, 0);
  const cell = (n: number) => ({ middle: n, text: plain(n), range: "" });
  const [b, n] = [sum("blood"), sum("next")];
  return { blood: cell(b), next: cell(n), better: b < n ? "Blood" : n < b ? "Next.js" : "Same" };
}

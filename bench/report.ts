// Fills the tables in RESULTS.md from bench/results/*.json.
//   node bench/report.ts           writes the tables
//   node bench/report.ts --check   fails if RESULTS.md doesn't match the raw data
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, median } from "./lib.ts";

type Row = Record<string, any> & { app: string };
type File = { date: string; machine: Record<string, any>; rows: Row[] };

const names = ["size", "lcp", "memory", "reload", "build-clean", "build-repeat", "lines", "latency", "burst"];
const data = Object.fromEntries(
  names.map((n) => join(ROOT, `bench/results/${n}.json`)).map((f, i) => [names[i], existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as File) : null]),
);

type Format = (n: number) => string;
const kB: Format = (n) => `${(n / 1000).toFixed(1)} kB`;
const ms: Format = (n) => (n < 10 ? `${n.toFixed(1)} ms` : `${Math.round(n).toLocaleString("en-US")} ms`);
const s: Format = (n) => `${n.toFixed(1)} s`;
const MB: Format = (n) => `${n.toFixed(1)} MB`;
const folderMB: Format = (kib) => `${((kib * 1024) / 1e6).toFixed(1)} MB`;
const plain: Format = (n) => n.toLocaleString("en-US");

/** One table line. Lower is better everywhere. A winner is named only if the ranges don't overlap. */
function line(label: string, file: string, pick: (r: Row) => number, format: Format) {
  const rows = data[file]?.rows;
  if (!rows) return `| ${label} | not measured | not measured | |`;
  const cell = (app: string) => {
    const v = rows.filter((r) => r.app === app).map(pick);
    const [low, high] = [Math.min(...v), Math.max(...v)];
    const text = format(low) === format(high) ? format(median(v)) : `${format(median(v))} (${format(low)} to ${format(high)})`;
    return { low, high, text, runs: v.length };
  };
  const [b, n] = [cell("blood"), cell("next")];
  const better = b.text === n.text ? "Same" : b.high < n.low ? "Blood" : n.high < b.low ? "Next.js" : "Too close to call";
  return `| ${label} | ${b.text} | ${n.text} | ${better} |`;
}

const HEAD = "| | Blood | Next.js | Better |\n|---|---|---|---|";
const table = (...lines: string[]) => [HEAD, ...lines].join("\n");
const page = (path: string, key: string) => (r: Row) => r.pages[path][key] as number;

const sizes = (path: string) =>
  table(
    line("JavaScript", "size", page(path, "js"), kB),
    line("WebAssembly", "size", page(path, "wasm"), kB),
    line("CSS", "size", page(path, "css"), kB),
    line("**JavaScript + WebAssembly**", "size", (r) => r.pages[path].js + r.pages[path].wasm, kB),
    line("The same if both used gzip", "size", (r) => r.pages[path].sameCompression.gzip, kB),
    line("The same if both used Brotli", "size", (r) => r.pages[path].sameCompression.brotli, kB),
    line("HTML", "size", page(path, "html"), kB),
    line("Fonts", "size", page(path, "font"), kB),
    line("Other (Next.js loads linked pages early)", "size", page(path, "other"), kB),
    line("**Whole page**", "size", page(path, "total"), kB),
  );

function lines() {
  const rows = data.lines!.rows;
  const sum = (app: string, group: string) => rows.filter((r) => r.app === app && r.group === group).reduce((n, r) => n + r.lines, 0);
  const all = (app: string) => rows.filter((r) => r.app === app).reduce((n, r) => n + r.lines, 0);
  const row = (label: string, b: number, n: number) => `| ${label} | ${b} | ${n} | ${b < n ? "Blood" : n < b ? "Next.js" : "Same"} |`;
  return table(
    ...["app", "config", "hot reload setup"].map((g) => row(g[0]!.toUpperCase() + g.slice(1), sum("blood", g), sum("next", g))),
    row("**All**", all("blood"), all("next")),
  );
}

function machine() {
  const m = data.size!.machine;
  const load = names.filter((n) => data[n] && n !== "lines").map((n) => `| ${n} | ${data[n]!.date.slice(0, 16).replace("T", " ")} UTC | ${data[n]!.machine.loadAverageBefore.toFixed(1)} | ${data[n]!.machine.loadAverageAfter.toFixed(1)} | ${data[n]!.rows.length / 2} |`);
  return [`${m.cpu}, ${m.cores} cores, ${m.memoryGB} GB memory, macOS ${m.macOS}, Node.js ${m.node}, ${m.chrome}.`, "", `| Test | When | Load before | Load after | Runs per app |\n|---|---|---|---|---|\n${load.join("\n")}`].join("\n");
}

const lcp = (net: string, path: string) => line(`\`${path}\`, ${net}`, "lcp", (r) => r.lcp[net][path], ms);

const sections: Record<string, () => string> = {
  about: () => sizes("/about"),
  poll: () => sizes("/p/1"),
  lcp: () => table(...["no limit", "fast 4G", "slow 4G"].flatMap((n) => ["/about", "/p/1"].map((p) => lcp(n, p)))),
  ready: () => table(...["no limit", "fast 4G", "slow 4G"].map((n) => line(`\`/p/1\`, ${n}`, "lcp", (r) => r.ready[n], ms))),
  memory: () => table(line("Idle", "memory", (r) => r.idle.rssMB, MB), line("200 live connections", "memory", (r) => r.live.rssMB, MB), line("Processes", "memory", (r) => r.live.processes, plain)),
  reload: () => table(line("Interactive part (page updates by itself)", "reload", (r) => r.clientMs, ms), line("Server-rendered page (seen on the next load)", "reload", (r) => r.pageMs, ms), line("CSS (page updates by itself)", "reload", (r) => r.cssMs, ms)),
  build: () => table(line("Clean build, empty compiler cache", "build-clean", (r) => r.seconds, s), line("Repeat build, caches kept", "build-repeat", (r) => r.seconds, s), line("Deploy folder", "build-repeat", (r) => r.deployKB, folderMB), line("Deploy folder without Next.js's image library", "build-repeat", (r) => r.deployKB - (r.sharpKB ?? 0), folderMB)),
  lines,
  latency: () => table(line("Click to change in the other window", "latency", (r) => r.medianMs, ms)),
  burst: () => table(line("Votes refused (of 200)", "burst", (r) => r.refused, plain), line("Votes accepted but not saved", "burst", (r) => r.accepted - r.saved, plain), line("Until all 200 are answered", "burst", (r) => r.ms, ms)),
  machine,
};

const path = join(ROOT, "RESULTS.md");
const old = readFileSync(path, "utf8");
const seen = new Set<string>();
const text = old.replace(/<!-- (\w+) -->[\s\S]*?<!-- \/\1 -->/g, (_, name: string) => {
  seen.add(name);
  return `<!-- ${name} -->\n${sections[name]!()}\n<!-- /${name} -->`;
});
const missing = Object.keys(sections).filter((n) => !seen.has(n));
if (missing.length) throw new Error(`RESULTS.md has no place for: ${missing.join(", ")}`);
if (process.argv.includes("--check")) {
  if (text !== old) throw new Error("RESULTS.md does not match bench/results. Run: node bench/report.ts");
  console.log("RESULTS.md matches the raw data");
} else {
  writeFileSync(path, text);
  console.log("RESULTS.md updated");
}

// Fills the tables in ../RESULTS.md from results/*.json.
//   node bench/report.ts           writes the tables
//   node bench/report.ts --check   fails if RESULTS.md doesn't match the raw data
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { HERE, median } from "./lib.ts";

type Row = Record<string, any> & { app: string };
type File = { date: string; machine: Record<string, any>; rows: Row[] };
const names = ["size", "live", "deploy", "lines", "load", "busy", "reload", "build-repeat", "build-clean"];
const data: Record<string, File | undefined> = Object.fromEntries(names.map((n) => {
  const file = join(HERE, `bench/results/${n}.json`);
  return [n, existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : undefined];
}));

// A time counts only if the Mac was quiet: at most 2 of the 20 runs may have started with less than 40% of the processor free.
const busyRuns = (file: string) => data[file]!.rows.filter((r) => r.freeBefore < 40).length;
const quiet = (file: string) => !!data[file] && busyRuns(file) <= 2;

type Format = (n: number) => string;
const kB: Format = (n) => `${(n / 1000).toFixed(1)} kB`;
const ms: Format = (n) => (n < 10 ? `${n.toFixed(1)} ms` : `${Math.round(n).toLocaleString("en-US")} ms`);
const s: Format = (n) => `${n.toFixed(1)} s`;
const MB: Format = (n) => `${n.toFixed(1)} MB`;
const folderMB: Format = (kib) => `${((kib * 1024) / 1e6).toFixed(1)} MB`;
const plain: Format = (n) => Math.round(n).toLocaleString("en-US");

/** One table line. A winner is named only if the ranges don't overlap. */
function line(label: string, file: string, pick: (r: Row) => number, format: Format, { timed = false, more = false } = {}) {
  if (!data[file] || (timed && !quiet(file))) return `| ${label} | not yet | not yet | |`;
  const cell = (app: string) => {
    const v = data[file]!.rows.filter((r) => r.app === app).map(pick);
    const [low, high] = [Math.min(...v), Math.max(...v)];
    return { low, high, text: format(low) === format(high) ? format(median(v)) : `${format(median(v))} (${format(low)} to ${format(high)})` };
  };
  const [b, n] = [cell("blood"), cell("next")];
  const bloodLower = b.high < n.low, nextLower = n.high < b.low;
  const better = b.text === n.text ? "Same" : (more ? nextLower : bloodLower) ? "Blood" : (more ? bloodLower : nextLower) ? "Next.js" : "Too close to call";
  return `| ${label} | ${b.text} | ${n.text} | ${better} |`;
}
const table = (...lines: string[]) => ["| | Blood | Next.js | Better |", "|---|---|---|---|", ...lines].join("\n");
const timed = { timed: true };
const DROP = "/drops/switchback", NETS = ["no limit", "fast 4G", "slow 4G"];

const sizes = (path: string) => {
  const part = (label: string, key: string) => line(label, "size", (r) => r.pages[path][key], kB);
  return table(
    part("JavaScript", "javascript"), part("WebAssembly", "wasm"),
    line("**JavaScript + WebAssembly**", "size", (r) => r.pages[path].javascript + r.pages[path].wasm, kB),
    line("The same if both used gzip", "size", (r) => r.pages[path].same.gzip, kB),
    line("The same if both used Brotli", "size", (r) => r.pages[path].same.brotli, kB),
    part("CSS", "css"), part("HTML", "html"), part("Fonts", "font"), part("Shoe pictures", "svg"),
    part("Other (Next.js loads linked pages early)", "other"), part("**Whole page**", "total"),
  );
};

function lines() {
  const rows = data.lines!.rows;
  const sum = (app: string, group?: string) => rows.filter((r) => r.app === app && (!group || r.group === group)).reduce((n, r) => n + r.lines, 0);
  const row = (label: string, group?: string) => { const [b, n] = [sum("blood", group), sum("next", group)]; return `| ${label} | ${plain(b)} | ${plain(n)} | ${b < n ? "Blood" : n < b ? "Next.js" : "Same"} |`; };
  return table(row("App", "app"), row("Config", "config"), row("Hot reload setup", "hot reload setup"), row("**All**"));
}

function machine() {
  const m = data.size!.machine;
  const rows = names.filter((n) => data[n] && !["deploy", "lines"].includes(n)).map((n) => {
    const all = data[n]!.rows, free = all.map((r) => r.freeBefore), load = all.map((r) => r.load);
    return `| ${n} | ${data[n]!.date.slice(0, 16).replace("T", " ")} UTC | ${all.length / 2} | ${Math.round(median(free))}% (${Math.round(Math.min(...free))} to ${Math.round(Math.max(...free))}) | ${Math.round(median(load))} (${Math.round(Math.min(...load))} to ${Math.round(Math.max(...load))}) |`;
  });
  return [`${m.cpu}, ${m.cores} cores, ${m.memoryGB} GB memory, macOS ${m.macOS}, Node.js ${m.node}, ${m.chrome}.`, "", "| Test | When | Runs per store | Processor free before a run | Load |", "|---|---|---|---|---|", ...rows].join("\n");
}

const sections: Record<string, () => string> = {
  drop: () => sizes(DROP),
  about: () => sizes("/about"),
  home: () => sizes("/"),
  memory: () => table(
    line("Nobody connected", "live", (r) => r.idle.mb, MB), line("200 live connections", "live", (r) => r["200"].mb, MB), line("1,000 live connections", "live", (r) => r["1000"].mb, MB),
    line("1,000, after 60 orders", "live", (r) => r["1000"].afterMB, MB), line("Server processes", "live", (r) => r.idle.processes, plain)),
  deploy: () => table(line("Deploy folder", "deploy", (r) => r.kb, folderMB), line("Without Next.js's image library", "deploy", (r) => r.kb - r.imagesKB, folderMB)),
  lines,
  lcp: () => table(...NETS.flatMap((net) => ["/about", DROP].map((p) => line(`\`${p}\`, ${net}`, "load", (r) => r.lcp[net][p], ms, timed)))),
  ready: () => table(...NETS.map((net) => line(`\`${DROP}\`, ${net}`, "load", (r) => r.live[net], ms, timed))),
  delay: () => table(...["200", "1000"].flatMap((n) => [line(`${plain(Number(n))} connections, one other window`, "live", (r) => r[n].oneWindowMs, ms, timed), line(`${plain(Number(n))} connections, the last window`, "live", (r) => r[n].lastWindowMs, ms, timed)])),
  busy: () => table(
    line("Orders answered per second (more is better)", "busy", (r) => r.orders.perSecond, plain, { timed: true, more: true }), line("Product pages per second (more is better)", "busy", (r) => r.pages.perSecond, plain, { timed: true, more: true }),
    line("Processor time for 1,000 orders", "busy", (r) => r.orders.cpuMsPer1000, ms, timed), line("Processor time for 1,000 product pages", "busy", (r) => r.pages.cpuMsPer1000, ms, timed),
    line("Oversold pairs", "busy", (r) => r.oversold, plain, timed), line("Wrong or missing answers", "busy", (r) => r.orders.wrong + r.pages.wrong, plain, timed)),
  reload: () => table(line("Interactive part (page updates by itself)", "reload", (r) => r.clientMs, ms, timed), line("Server-rendered page (seen on the next load)", "reload", (r) => r.pageMs, ms, timed), line("CSS (page updates by itself)", "reload", (r) => r.cssMs, ms, timed)),
  build: () => table(line("Clean build, empty compiler cache", "build-clean", (r) => r.seconds, s, timed), line("Repeat build, caches kept", "build-repeat", (r) => r.seconds, s, timed)),
  machine,
};

const path = join(HERE, "RESULTS.md");
const old = readFileSync(path, "utf8");
const seen = new Set<string>();
const text = old.replace(/<!-- (\w+) -->[\s\S]*?<!-- \/\1 -->/g, (_, name: string) => (seen.add(name), `<!-- ${name} -->\n${sections[name]!()}\n<!-- /${name} -->`));
const missing = Object.keys(sections).filter((n) => !seen.has(n));
if (missing.length) throw new Error(`RESULTS.md has no place for: ${missing.join(", ")}`);
if (process.argv.includes("--check")) {
  if (text !== old) throw new Error("RESULTS.md does not match bench/results. Run: node bench/report.ts");
  console.log("RESULTS.md matches the raw data");
} else {
  writeFileSync(path, text);
  const waiting = ["load", "live", "busy", "reload", "build-repeat", "build-clean"].filter((n) => !quiet(n));
  console.log(`RESULTS.md updated. ${waiting.length ? `Times still waiting for a quiet Mac: ${waiting.join(", ")}` : "All tests are in"}`);
}

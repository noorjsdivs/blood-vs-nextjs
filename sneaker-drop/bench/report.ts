// Fills the tables in ../RESULTS.md from results/*.json.
//   node bench/report.ts           writes the tables
//   node bench/report.ts --check   fails if RESULTS.md doesn't match the raw data
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { HERE, median } from "./lib.ts";
import { splits } from "../stage/numbers.ts";
import { compare, countLines, data, folderMB, kB, MB, ms, names, plain, quiet, s } from "./table.ts";

/** One table line. */
function line(label: string, ...how: Parameters<typeof compare>) {
  const c = compare(...how);
  return c ? `| ${label} | ${c.blood.text}${c.blood.range} | ${c.next.text}${c.next.range} | ${c.better} |` : `| ${label} | not yet | not yet | |`;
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
  const row = (label: string, group?: string) => { const c = countLines(group); return `| ${label} | ${c.blood.text} | ${c.next.text} | ${c.better} |`; };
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

/** What Next.js's numbers are made of. */
function why() {
  const is = splits(), rows = (what: string, { format, next }: typeof is.code) => next.map(([label, n]) => `| ${what} | ${label} | ${format(n)} |`);
  const { threads } = data.why!.rows[0] as any;
  return ["| Number | Part of Next.js's side | Size |", "|---|---|---|", ...rows("Code on the product page", is.code), ...rows("Memory with 1,000 connections", is.memory), ...rows("Deploy folder", is.deploy), "",
    `Each further connection costs Blood ${is.perWindow.blood.text} and Next.js ${is.perWindow.next.text}. Blood's server has ${threads.blood} thread${threads.blood === 1 ? "" : "s"}, and the Next.js one ${threads.next}.`].join("\n");
}

const sections: Record<string, () => string> = {
  why,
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

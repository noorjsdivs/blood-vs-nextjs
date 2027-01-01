// Writes the numbers of the film into src/real/results.json, straight from the raw results. Nobody types a number by hand.
//   node video/film/tools/numbers.ts      after plan.ts, because the timeline in the intro needs the lengths of the parts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parts } from "../../tools/lib.ts";
import { STEPS } from "../../tools/steps.ts";
import { compare, countLines, data, folderMB, kB, plain, type Compared } from "../../../sneaker-drop/bench/table.ts";
import { splits } from "../../../sneaker-drop/stage/numbers.ts";

const FILM = join(import.meta.dirname, ".."), DROP = "/drops/switchback", timed = { timed: true };
const sec = (d: number) => (n: number) => `${(n / 1000).toFixed(d)} s`, mega = (n: number) => `${n.toFixed(1)} MB`;
const must = (c: Compared | undefined, name: string) => { if (!c) throw new Error(`No valid result for ${name}`); return c; };
const all = {
  code: must(compare("size", (r) => r.pages[DROP].javascript + r.pages[DROP].wasm, kB), "code"),
  text: must(compare("size", (r) => r.pages["/about"].javascript, kB), "text"),
  page: must(compare("size", (r) => r.pages[DROP].total, kB), "page"),
  textPage: must(compare("size", (r) => r.pages["/about"].total, kB), "textPage"),
  memory: must(compare("live", (r) => r["1000"].mb, mega), "memory"),
  deploy: must(compare("deploy", (r) => r.kb, folderMB), "deploy"),
  lines: countLines(),
  visible: must(compare("load", (r) => r.lcp["slow 4G"][DROP], sec(1), timed), "visible"),
  live: must(compare("load", (r) => r.live["slow 4G"], sec(1), timed), "live"),
  delay: must(compare("live", (r) => r["1000"].oneWindowMs, (n) => `${Math.round(n)} ms`, timed), "delay"),
  orders: must(compare("busy", (r) => r.orders.perSecond, plain, { timed: true, more: true }), "orders"),
  reload: must(compare("reload", (r) => r.clientMs, sec(2), timed), "reload"),
  build: must(compare("build-clean", (r) => r.seconds, (n) => `${n.toFixed(1)} s`, timed), "build"),
};
const pair = ([k, c]: [string, Compared]) => [k, [c.blood.text, c.next.text]];
const side = (c: Compared) => (c.better === "Blood" ? "blood" : c.better === "Next.js" ? "next" : null);

// The Network tab: every file of the first measured visit, with the bytes that were sent.
const KIND: Record<string, string> = { html: "Document", css: "Stylesheet", javascript: "JavaScript", wasm: "WebAssembly", font: "Font", svg: "Picture", other: "Fetch" };
const first = ["Document", "JavaScript", "WebAssembly", "Stylesheet", "Font", "Picture", "Fetch"];
const requests = Object.fromEntries((["blood", "next"] as const).map((app) => [app, Object.fromEntries(Object.entries({ home: "/", about: "/about", drop: DROP }).map(([name, path]) => {
  const files = data.size!.rows.find((r) => r.app === app)!.pages[path].files as { url: string; kind: string; sent: number }[];
  return [name, files.map((f) => [KIND[f.kind] ?? f.kind, f.url.split("?")[0]!.split("/").at(-1) || "127.0.0.1", f.sent / 1000] as const).sort((a, b) => first.indexOf(a[0]) - first.indexOf(b[0]))];
}))]));

const film = JSON.parse(readFileSync(join(FILM, "public/specs/film.json"), "utf8")) as { total: number; chapters: { id: string; at: number; total: number }[] };
const of = (id: string) => { const step = parts.find((p) => p.id === id)!.step ?? ""; return step.startsWith("b-") ? "blood" : step.startsWith("n-") ? "next" : null; };
const is = splits();
const out = {
  ...Object.fromEntries(Object.entries(all).map(pair as any)),
  better: Object.fromEntries(Object.entries(all).map(([k, c]) => [k, side(c)])),
  values: Object.fromEntries(Object.entries(all).map(([k, c]) => [k, [c.blood.middle, c.next.middle]])),
  splits: { code: is.code, memory: is.memory, deploy: is.deploy },
  requests,
  steps: STEPS.map((s) => s.title),
  chapters: film.chapters.map((c) => [of(c.id), c.at / film.total, c.total / film.total]),
  measure: film.chapters.find((c) => c.id === "17")!.at / film.total,
};
mkdirSync(join(FILM, "src/real"), { recursive: true });
writeFileSync(join(FILM, "src/real/results.json"), JSON.stringify(out, null, 1));
console.log(Object.entries(all).map(([k, c]) => `${k}: ${c.blood.text} | ${c.next.text} | ${c.better}`).join("\n"));

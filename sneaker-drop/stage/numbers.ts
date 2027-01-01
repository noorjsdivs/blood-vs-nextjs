// The measured numbers, and why they differ. The stage, /results and /video all use this file, so they can't say different things.
// Every number comes from bench/results. A reason must be true whoever wins, because a new measurement can change the numbers.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { median } from "../bench/lib.ts";
import { compare, countLines, data, folderMB, kB, MB, ms, plain, s, type Compared, type Format, type Row } from "../bench/table.ts";

const repo = join(import.meta.dirname, "../..");
export const DROP = "/drops/switchback";
const timed = { timed: true };
const size = (path: string, pick: (page: any) => number) => compare("size", (r) => pick(r.pages[path]), kB);
const code = (p: any) => p.javascript + p.wasm;

/** The voting app has its own raw data. */
function votes(): Compared {
  const { rows } = JSON.parse(readFileSync(join(repo, "bench/results/size.json"), "utf8")) as { rows: Row[] };
  const cell = (app: string) => { const middle = median(rows.filter((r) => r.app === app).map((r) => r.pages["/p/1"].js + r.pages["/p/1"].wasm)); return { middle, text: kB(middle), range: "" }; };
  return { blood: cell("blood"), next: cell("next"), better: "Blood" };
}
export const NUMBERS = () => ({
  votes: votes(),
  textPage: size("/about", (p) => p.javascript),
  textPageAll: size("/about", (p) => p.total),
  dropCode: size(DROP, code),
  dropAll: size(DROP, (p) => p.total),
  visible: compare("load", (r) => r.lcp["slow 4G"][DROP], ms, timed),
  live: compare("load", (r) => r.live["slow 4G"], ms, timed),
  memory: compare("live", (r) => r["1000"].mb, MB),
  delay: compare("live", (r) => r["1000"].oneWindowMs, ms, timed),
  orders: compare("busy", (r) => r.orders.perSecond, plain, { timed: true, more: true }),
  deploy: compare("deploy", (r) => r.kb, folderMB),
  lines: countLines(),
  reload: compare("reload", (r) => r.clientMs, ms, timed),
  build: compare("build-clean", (r) => r.seconds, s, timed),
});

// ---- What a number is made of ----
type Piece = [label: string, value: number];
export type Split = { format: Format; blood: Piece[]; next: Piece[] };
/** The middle value of one store. */
const mid = (file: string, app: string, pick: (r: Row) => number) => median(data[file]!.rows.filter((r) => r.app === app).map(pick));
export function splits() {
  const why = data.why!.rows[0] as unknown as { parts: { ours: number; react: number; next: number }; node: Record<string, number>[] };
  const plainNode = median(why.node.map((r) => r["1000"]!));
  return {
    plainNode: MB(plainNode),
    ours: kB(why.parts.ours),
    images: folderMB(mid("deploy", "next", (r) => r.imagesKB)),
    perWindow: compare("live", (r) => (r["1000"].mb - r.idle.mb) * 1.024, (n) => `${n < 10 ? n.toFixed(1) : Math.round(n)} kB`)!,
    code: {
      format: kB,
      blood: [["WebAssembly: our wall and the framework", mid("size", "blood", (r) => r.pages[DROP].wasm)], ["JavaScript of the framework", mid("size", "blood", (r) => r.pages[DROP].javascript)]],
      next: [["React", why.parts.react], ["Next.js and the theme button", why.parts.next], ["Our wall", why.parts.ours]],
    } as Split,
    memory: {
      format: MB,
      blood: [["The whole store", mid("live", "blood", (r) => r["1000"].mb)]],
      next: [["What a plain Node.js server needs", plainNode], ["Next.js and our store", mid("live", "next", (r) => r["1000"].mb) - plainNode]],
    } as Split,
    deploy: {
      format: folderMB,
      blood: [["The whole store", mid("deploy", "blood", (r) => r.kb)]],
      next: [["An image library this store never uses", mid("deploy", "next", (r) => r.imagesKB)], ["Next.js and our store", mid("deploy", "next", (r) => r.kb - r.imagesKB)]],
    } as Split,
  };
}

// ---- Why ----
export type Reason = { id: string; title: string; short: string; result: Compared | undefined; hint?: string; why: string[]; split?: Split };
export function reasons(): Reason[] {
  const n = NUMBERS(), is = splits();
  const setup = countLines("hot reload setup").blood.text;
  return [
    { id: "code", title: "Code on the product page", short: "less code to download", result: n.dropCode, split: is.code, why: [
      `Next.js sends React and its own browser code. Our live wall is only ${is.ours} of it.`,
      "Blood sends the wall and the framework together as WebAssembly, and a small script that starts it.",
      "To be fair: in Next.js, further pages share most of this. In Blood, each interactive part brings its own file.",
    ] },
    { id: "static", title: "JavaScript on a page that never changes", short: "no needless JavaScript", result: n.textPage, why: [
      "Blood adds code only to pages with an interactive part. “How it works” has none.",
      "Next.js adds React and its router to every page. It uses them to open the next page without a full reload.",
    ] },
    { id: "memory", title: "Server memory with 1,000 visitors", short: "server memory", result: n.memory, split: is.memory, why: [
      "Blood’s server is one program in machine code, without a garbage collector.",
      `Next.js runs inside Node.js, a whole JavaScript engine. A plain Node.js server with 1,000 open connections already uses ${is.plainNode}. The rest is Next.js and our store.`,
      `Each further visitor costs Blood ${is.perWindow.blood.text}, and Next.js ${is.perWindow.next.text}.`,
    ] },
    { id: "deploy", title: "Size of the deploy folder", short: "deploy size", result: n.deploy, split: is.deploy, why: [
      "Blood builds the whole server into one file that runs on its own.",
      `Next.js needs its server files next to our code, and Node.js on the server. It also adds an image library of ${is.images} that this store never uses.`,
    ] },
    { id: "lines", title: "Lines of code we wrote", short: "lines of code", result: n.lines, why: [
      "In Next.js, a page gets its address from its folder, and hot reload works from the start.",
      `In Blood we wrote every address by hand, and ${setup} lines only set up hot reload.`,
    ] },
    { id: "live", title: "Until the stock is live, on slow 4G", short: "going live on slow 4G", result: n.live, why: [
      "The page shows the real stock at once, in both stores. This is the time until its code runs and the stock updates by itself.",
      "On slow 4G, 100 kB take about half a second. So the size of the code matters most here.",
    ] },
    { id: "delay", title: "Until others see a sale", short: "telling 1,000 visitors", result: n.delay, why: [
      "Both stores wait up to 50 ms, by our own rule, so that many sales fit in one message.",
      "The rest is the time the server needs to write that message to every open window.",
    ] },
    { id: "orders", title: "Orders per second", short: "orders per second", result: n.orders, hint: "More is better", why: [
      "Every order is one write to the database, and SQLite takes one write at a time. That part is the same in both.",
      "The rest is the work around it: reading the request and writing the answer.",
    ] },
    { id: "reload", title: "From saving a file to seeing it", short: "hot reload", result: n.reload, why: [
      "Next.js replaces the changed part in the open page. Blood compiles the wall to WebAssembly again and swaps it.",
    ] },
    { id: "build", title: "Clean production build", short: "a clean build", result: n.build, why: [
      "Blood compiles two programs to machine code and WebAssembly. Next.js bundles JavaScript, checks the types and prepares the pages.",
    ] },
  ];
}
export const WHY_TWICE = [
  "Both stores ask the database the same thing: take one pair, but only if one is left. In SQL: AND unsold > 0.",
  "SQLite takes one write at a time. So two buyers can never get the last pair, no matter how many press at once.",
];

// ---- How they look ----
/** Two bars. The better one is lime, and nobody is better when the ranges overlap. `big` is for the video, where each one is a step. */
export function bars(label: string, c: Compared | undefined, { hint = "Lower is better", big = true } = {}) {
  const top = c ? Math.max(c.blood.middle, c.next.middle) || 1 : 1;
  const row = (name: "Blood" | "Next.js", key: "blood" | "next") => `<div class="grid ${big ? "grid-cols-[9rem_1fr]" : "grid-cols-[5rem_1fr]"} items-center"><dt class="${big ? "text-lg" : ""} font-semibold">${name}</dt>${
    c ? `<dd class="bar-row flex items-center gap-4"><span class="h-full shrink-0 ${c.better === name ? "bg-lime" : "bg-bar"}" style="width:calc((100% - ${big ? 16 : 8}rem) * ${(c[key].middle / top).toFixed(4)} + 2px)"></span><span class="font-display ${big ? "text-question-sm" : "text-title"} font-bold whitespace-nowrap tabular-nums">${c[key].text}</span></dd>`
      : `<dd class="bar-row flex items-center text-muted ${big ? "text-lg" : ""}">Not measured yet</dd>`}</div>`;
  const end = c?.better === "Too close to call" ? "Too close to call" : hint;
  const head = label ? `<div class="flex items-baseline justify-between gap-8"><h3 class="font-display text-title font-bold">${label}</h3><p class="text-muted">${end}</p></div>` : "";
  return `<div ${big ? "data-step " : ""}class="flex flex-col gap-3">${head}<dl class="flex flex-col gap-2">${row("Blood", "blood")}${row("Next.js", "next")}</dl>${label ? "" : `<p class="text-sm text-muted">${end}</p>`}</div>`;
}

const FILLS = ["bg-text", "bg-muted", "bg-bar"];
/** One bar per store, cut into its parts, with the name and size of each part below. */
export function parts({ format, blood, next }: Split, { big = true } = {}) {
  const sum = (all: Piece[]) => all.reduce((n, [, v]) => n + v, 0), top = Math.max(sum(blood), sum(next));
  const side = (name: string, all: Piece[]) => `<div ${big ? "data-step " : ""}class="flex flex-col gap-2"><p class="${big ? "font-display text-title font-bold" : "font-semibold"}">${name}</p><div class="${big ? "bar-row" : "h-4"} flex gap-0.5" aria-hidden="true">${
    all.map(([, v], i) => `<span class="h-full ${FILLS[i]}" style="width:${((v / top) * 100).toFixed(2)}%"></span>`).join("")}</div><ul class="flex flex-wrap gap-x-8 gap-y-1 ${big ? "text-lg" : "text-sm"}">${
    all.map(([label, v], i) => `<li class="flex items-baseline gap-2"><span class="size-3 shrink-0 ${FILLS[i]}" aria-hidden="true"></span><span>${label} <strong class="whitespace-nowrap tabular-nums">${format(v)}</strong></span></li>`).join("")}</ul></div>`;
  return `<div class="flex flex-col ${big ? "gap-10" : "gap-5"}">${side("Blood", blood)}${side("Next.js", next)}</div>`;
}

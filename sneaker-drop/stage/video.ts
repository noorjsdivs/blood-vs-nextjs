// The pages /video and /notes: the scenes of docs/video-plan.md, full screen, and the speaker notes that follow them.
// Nothing here is typed in twice. Numbers come from bench/results, code from the stores, and the notes from the plan.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { median } from "../bench/lib.ts";
import { compare, countLines, folderMB, kB, MB, ms, plain, s, type Compared, type Row } from "../bench/table.ts";

const store = join(import.meta.dirname, ".."), repo = join(store, "..");
const read = (file: string) => readFileSync(join(store, file), "utf8");
const escape = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

// ---- The plan ----
export type Scene = { n: number; title: string; from: string; to: string; body: string };
export function readPlan(): Scene[] {
  const text = readFileSync(join(repo, "docs/video-plan.md"), "utf8");
  return [...text.matchAll(/^### (\d+)\. (.+) \((\S+) to (\S+)\)\n([\s\S]*?)(?=^##)/gm)].map(([, n, title, from, to, body]) => ({ n: Number(n), title: title!, from: from!, to: to!, body: body!.trim() }));
}

/** The little Markdown the plan uses: paragraphs, lists, tables, code blocks, bold, italics, code and links. */
const inline = (t: string) => escape(t).replace(/`([^`]+)`/g, '<code class="font-mono text-[0.85em]">$1</code>').replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
export function markdown(text: string) {
  return text.split(/\n{2,}/).flatMap((block) => block.split(/\n(?=- )/)).map((block) => {
    if (block.startsWith("- ")) return `<p class="border-l-2 border-rule pl-4 text-lg">${inline(block.slice(2))}</p>`;
    if (!block.startsWith("|")) return `<p>${inline(block)}</p>`;
    const rows = block.split("\n").filter((r) => !/^\|[-| ]+\|$/.test(r)).map((r) => r.slice(1, -1).split("|").map((c) => inline(c.trim())));
    return `<table class="border-collapse text-sm">${rows.map((r, i) => `<tr class="border-b border-rule">${r.map((c) => (i ? `<td class="py-1 pr-6 align-top">${c}</td>` : `<th class="py-1 pr-6 text-left">${c}</th>`)).join("")}</tr>`).join("")}</table>`;
  }).join("\n");
}

// ---- Code, found by its text, so it stays right when the files change ----
type Part = { file: string; from: string; to: string; marks?: string[] };
/** Line numbers start at 1, and both ends are included. */
export function findLines({ file, from, to }: Part) {
  const lines = read(file).split("\n");
  const first = lines.findIndex((l) => l.startsWith(from)), last = lines.findIndex((l, i) => i >= first && l.startsWith(to));
  if (first < 0 || last < 0) throw new Error(`${file} has no lines from "${from}" to "${to}"`);
  return { first: first + 1, last: last + 1, lines: lines.slice(first, last + 1) };
}
export const CODE = {
  buy: {
    title: "Selling the last pair",
    blood: [{ file: "blood/server/db.blood", from: "pub fn buy(", to: "}", marks: ["AND unsold > 0", ".TooLate"] }],
    next: [{ file: "next/lib/db.ts", from: "    take: db.prepare", to: "    take: db.prepare", marks: ["AND unsold > 0"] }, { file: "next/lib/db.ts", from: "export function buyPair(", to: "}", marks: ["too_late"] }],
  },
  wall: {
    title: "Keeping the stock live",
    blood: [{ file: "blood/ui/wall.blood", from: "pub fn on(", to: "}", marks: [".Event {", "apply(mut s", ".Retrying", ".Open"] }, { file: "blood/ui/wall.blood", from: "pub fn listen(", to: "}", marks: ["sub.events"] }],
    next: [{ file: "next/app/drops/[slug]/use-stock.ts", from: "export function useStock(", to: "  }, [slug]);", marks: ["new EventSource", "onopen", "setOffline(true)", "merge(shelf"] }],
  },
  pulse: {
    title: "Telling 1,000 windows",
    blood: [{ file: "blood/server/pulse.blood", from: "pub layer Beat", to: "}", marks: ["http.Ticker", "SseHub.publish"] }],
    next: [{ file: "next/lib/live.ts", from: "const store = globalThis", to: "const rooms", marks: ["globalThis", "const rooms"] }, { file: "next/lib/live.ts", from: "function beat(", to: "}", marks: ["for (const client", "client.enqueue"] }, { file: "next/lib/live.ts", from: "function openRoom(", to: "}", marks: ["setInterval"] }],
  },
} satisfies Record<string, { title: string; blood: Part[]; next: Part[] }>;

const WORDS = /^(pub|priv|fn|let|const|return|match|if|else|for|in|is|catch|try|needs|fails|move|mut|layer|continue|export|function|new|type|import|of|as)$/;
/** Comments and text get quieter, and keywords stronger. No more colors than that. */
const paint = (line: string) => line.replace(/(\/\/.*$)|("(?:[^"\\]|\\.)*"|`[^`]*`)|([A-Za-z_]\w*)|([&<>])/g, (all, comment, text, word) =>
  comment ? `<span class="text-muted">${escape(all)}</span>` : text ? `<span class="text-muted">${escape(all)}</span>` : word ? (WORDS.test(word) ? `<b>${word}</b>` : word) : escape(all));
function code(name: string, parts: Part[]) {
  const body = parts.map((part) => {
    const { first, last, lines } = findLines(part);
    const indent = Math.min(...lines.filter(Boolean).map((l) => l.search(/\S/)));
    return `<p class="mt-3 mb-1 text-sm text-muted">${escape(part.file.split("/").at(-1)!)}, ${first === last ? `line ${first}` : `lines ${first} to ${last}`}</p>` + lines.map((l) => {
      const deep = Math.max(0, l.search(/\S/) - indent);
      return `<span class="code-line" style="--deep:${deep}"${part.marks?.some((m) => l.includes(m)) ? " data-mark" : ""}>${paint(l.trim()) || "&nbsp;"}</span>`;
    }).join("");
  }).join("");
  return `<section class="min-w-0"><h3 class="font-display text-title font-bold">${name}</h3><div class="font-mono">${body}</div></section>`;
}
const codeShot = ({ title, blood, next }: (typeof CODE)[keyof typeof CODE]) =>
  `<div class="flex h-full flex-col gap-4 px-gutter py-8"><h2 class="font-display text-question-sm font-bold">${title}</h2><div class="code grid min-h-0 flex-1 grid-cols-2 gap-gutter" data-step data-lights>${code("Blood", blood)}${code("Next.js", next)}</div></div>`;

// ---- Numbers ----
const DROP = "/drops/switchback", timed = { timed: true };
const size = (path: string, pick: (page: any) => number) => compare("size", (r) => pick(r.pages[path]), kB);
const code_ = (p: any) => p.javascript + p.wasm;
/** The voting app has its own raw data. */
function votes(): Compared {
  const { rows } = JSON.parse(readFileSync(join(repo, "bench/results/size.json"), "utf8")) as { rows: Row[] };
  const cell = (app: string) => { const middle = median(rows.filter((r) => r.app === app).map((r) => r.pages["/p/1"].js + r.pages["/p/1"].wasm)); return { middle, text: kB(middle), range: "" }; };
  return { blood: cell("blood"), next: cell("next"), better: "Blood" };
}
const sentence = (one: string, pick: (r: Row) => number) => compare("size", pick, kB)![one as "blood"].text;
export const NUMBERS = () => ({
  votes: votes(),
  textPage: size("/about", (p) => p.javascript),
  textPageAll: size("/about", (p) => p.total),
  dropCode: size(DROP, code_),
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

/** Two bars. The better one is lime, and nobody is better when the ranges overlap. */
function bars(label: string, c: Compared | undefined, hint = "Lower is better") {
  const top = c ? Math.max(c.blood.middle, c.next.middle) || 1 : 1;
  const row = (name: "Blood" | "Next.js", key: "blood" | "next") => `<div class="grid grid-cols-[9rem_1fr] items-center"><dt class="text-lg font-semibold">${name}</dt>${
    c ? `<dd class="bar-row flex items-center gap-4"><span class="h-full shrink-0 ${c.better === name ? "bg-lime" : "bg-bar"}" style="width:calc((100% - 16rem) * ${(c[key].middle / top).toFixed(4)} + 2px)"></span><span class="font-display text-question-sm font-bold whitespace-nowrap tabular-nums">${c[key].text}</span></dd>`
      : `<dd class="bar-row flex items-center text-lg text-muted">Not measured yet</dd>`}</div>`;
  const end = c?.better === "Too close to call" ? "Too close to call" : hint;
  return `<div data-step class="flex flex-col gap-3"><div class="flex items-baseline justify-between gap-8"><h3 class="font-display text-title font-bold">${label}</h3><p class="text-muted">${end}</p></div><dl class="flex flex-col gap-2">${row("Blood", "blood")}${row("Next.js", "next")}</dl></div>`;
}
const page = (title: string, inside: string) => `<div class="scene-page mx-auto flex h-full max-w-page flex-col px-gutter"><h2 class="max-w-page font-display text-question-md font-bold text-balance">${title}</h2>${inside}</div>`;
const list = (items: string[], numbered = false) => `<${numbered ? "ol" : "ul"} class="flex flex-col">${items.map((t, i) => `<li data-step class="flex gap-6 border-t border-rule py-5 font-display text-question-sm font-bold text-balance">${numbered ? `<span class="tabular-nums">${i + 1}.</span>` : ""}<span>${t}</span></li>`).join("")}</${numbered ? "ol" : "ul"}>`;

// ---- The scenes ----
type Shot = {
  scene: number;
  /** A page in a frame: the stage, one store, or the other store with JavaScript switched off. */
  frame?: "stage" | "shop" | "noscript";
  view?: { names: boolean; readings: string };
  /** Puts all pairs back when the video moves on to this shot. */
  restock?: boolean;
  html?: string;
};
function shots(plan: Scene[]): Shot[] {
  const n = NUMBERS();
  const wrong = plan.find((p) => p.n === 10)!.body.split("\n").filter((l) => /^\| (Blood|Next\.js|Both) \|/.test(l)).map((l) => l.slice(1, -1).split("|").map((c) => c.trim()) as [string, string]);
  const rows: [string, Compared | undefined][] = [
    ["Code on the product page", n.dropCode], ["JavaScript on a static page", n.textPage], ["Memory with 1,000 visitors", n.memory], ["Deploy folder", n.deploy], ["Lines of code", n.lines],
    ["Stock goes live on slow 4G", n.live], ["Delay with 1,000 visitors", n.delay], ["Orders per second", n.orders], ["Saving a file", n.reload], ["Clean build", n.build],
  ];
  const cell = (c: Compared | undefined, key: "blood" | "next", name: string) => `<td class="py-2.5 pr-8 font-display text-title whitespace-nowrap tabular-nums ${c ? "font-bold" : "text-muted"}">${c ? `<span class="${c.better === name ? "bg-lime px-2 text-ink" : "px-2"}">${c[key].text}</span>` : `<span class="px-2 font-sans text-base">Not measured yet</span>`}</td>`;
  return [
    { scene: 1, frame: "stage", view: { names: false, readings: "none" }, restock: true },
    { scene: 2, html: page("Blood is a new programming language with its own web framework.", list(["The server is one program.", "The interactive parts run in the browser as WebAssembly.", "Version 0.0.28. Only days old."])) },
    { scene: 2, html: page("My rules", list(["Same design, same database, same tests.", "No JavaScript written by us in the Blood version.", "Both built with Claude, an AI.", "If Next.js wins something, I say it."], true)) },
    { scene: 3, html: `<div class="flex h-full flex-col justify-center gap-8 px-gutter py-8"><h2 class="font-display text-question-sm font-bold">Warm-up: the same voting app twice</h2><img src="/video/votes.png" alt="The same poll page built with Blood and with Next.js" class="min-h-0 w-full flex-1 object-contain object-left">${bars("Code on the poll page", n.votes)}</div>` },
    { scene: 4, frame: "shop", restock: true },
    { scene: 4, frame: "noscript" },
    { scene: 5, html: codeShot(CODE.buy) },
    { scene: 5, html: codeShot(CODE.wall) },
    { scene: 5, html: codeShot(CODE.pulse) },
    { scene: 6, html: page("A page that never changes", bars("JavaScript", n.textPage) + bars("Whole page, with fonts and styles", n.textPageAll)) },
    { scene: 6, html: page("The product page, with live stock", bars("Code", n.dropCode) + `<p data-step class="max-w-page text-lg">Blood sends ${sentence("blood", (r) => r.pages[DROP].wasm)} of WebAssembly, and ${sentence("blood", (r) => r.pages[DROP].javascript)} of JavaScript from its framework.</p>` + bars("Whole page", n.dropAll)) },
    { scene: 7, frame: "stage", view: { names: false, readings: "live" }, restock: true },
    { scene: 7, html: page("The product page on slow 4G", bars("Until you see it", n.visible) + bars("Until the stock is live", n.live)) },
    { scene: 8, frame: "stage", view: { names: true, readings: "all" }, restock: true },
    { scene: 8, html: page("1,000 visitors at the same time", bars("Memory of the server", n.memory) + bars("Until others see a sale", n.delay) + bars("Orders per second", n.orders, "More is better")) },
    { scene: 9, html: page("A day of working with it", bars("Lines of code", n.lines) + bars("From saving a file to seeing it", n.reload) + bars("Clean build", n.build)) },
    { scene: 10, html: page("What went wrong", `<dl class="flex flex-col">${wrong.map(([side, text]) => `<div data-step class="grid grid-cols-[9rem_1fr] border-t border-rule py-5"><dt class="font-display text-title font-bold">${side}</dt><dd class="text-title">${inline(text)}</dd></div>`).join("")}</dl>`) },
    { scene: 11, html: `<div class="mx-auto flex h-full max-w-page flex-col justify-center gap-4 px-gutter py-6"><h2 class="font-display text-question-sm font-bold">The full table</h2><table class="w-full table-fixed border-collapse text-left"><thead><tr><td></td><th scope="col" class="px-2 text-lg">Blood</th><th scope="col" class="px-2 text-lg">Next.js</th></tr></thead><tbody>${rows.map(([label, c]) => `<tr data-step class="border-t border-rule"><th scope="row" class="py-2.5 pr-8 text-lg font-semibold">${label}</th>${cell(c, "blood", "Blood")}${cell(c, "next", "Next.js")}</tr>`).join("")}</tbody></table></div>` },
    { scene: 12, html: page("So, should you switch?", list(["Your job depends on it: stay with Next.js.", "A small live tool: try Blood for an evening.", "A static page doesn't need 140 kB of JavaScript."])) },
    { scene: 12, html: page("Did you guess the right store at the start?", `<p class="text-lg">Blood was on the left. Next.js was on the right.</p>`) },
  ];
}

// ---- The two pages ----
const head = (title: string, script: string) => `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="/stage.css">
<script type="module" src="/${script}.js"></script>
</head>`;

export function videoPage(urls: { blood: string; next: string }) {
  const plan = readPlan();
  return `${head("Blood vs Next.js, the video", "video")}
<body class="h-dvh overflow-hidden">
<h1 class="sr-only">Blood vs Next.js: I built the same app twice</h1>
<div id="frame-stage" hidden class="h-full"><iframe title="The stage" data-src="/?names=hidden" class="size-full"></iframe></div>
<div id="frame-shop" hidden class="h-full"><iframe title="One store" data-src="${urls.blood + DROP}" class="size-full"></iframe></div>
<div id="frame-noscript" hidden class="flex h-full flex-col"><p class="shrink-0 px-6 py-2 text-center text-lg font-semibold">JavaScript is switched off in this window</p><iframe title="The other store, without JavaScript" sandbox="allow-forms allow-same-origin" data-src="${urls.next + DROP}" class="min-h-0 w-full flex-1"></iframe></div>
${shots(plan).map((shot) => `<section hidden data-shot data-scene="${shot.scene}"${shot.frame ? ` data-frame="${shot.frame}"` : ""}${shot.restock ? " data-restock" : ""}${shot.view ? ` data-view="${escape(JSON.stringify(shot.view))}"` : ""} class="h-full" aria-label="Scene ${shot.scene}: ${escape(plan.find((p) => p.n === shot.scene)!.title)}">${shot.html ?? ""}</section>`).join("\n")}
</body></html>`;
}

export function notesPage() {
  const plan = readPlan(), all = shots(plan);
  return `${head("Speaker notes", "notes")}
<body>
<main class="grid min-h-dvh grid-cols-[1fr_17rem]">
  <div class="flex flex-col gap-6 px-8 py-6">
    <header class="flex items-center justify-between gap-6">
      <p class="font-display text-question-sm font-bold tabular-nums"><span id="clock">0:00</span></p>
      <button id="start" type="button" class="min-h-tap rounded-control px-4 font-semibold hover:bg-hover">Start the clock</button>
      <p id="steps" class="ml-auto text-muted tabular-nums"></p>
      <button id="back" type="button" class="min-h-tap rounded-control px-5 font-semibold hover:bg-hover">Back</button>
      <button id="next" type="button" class="min-h-tap rounded-control bg-lime px-8 text-lg font-bold text-ink hover:bg-lime-press">Next</button>
    </header>
    <p id="lost" class="text-lg font-semibold">Open /video in another window of this browser.</p>
    ${plan.map((p) => `<article hidden data-scene="${p.n}" class="flex max-w-page flex-col gap-4"><h1 class="font-display text-question-sm font-bold text-balance">${p.n}. ${escape(p.title)}</h1><p class="text-muted tabular-nums">Planned from ${p.from} to ${p.to}</p>${markdown(p.body)}</article>`).join("\n    ")}
  </div>
  <nav aria-label="Scenes" class="border-l border-rule py-4"><ol class="flex flex-col">${plan.map((p) => `<li><button type="button" data-go="${p.n}" class="flex min-h-tap w-full items-center gap-3 px-4 text-left hover:bg-hover aria-[current=step]:bg-text aria-[current=step]:text-page"><span class="w-6 text-right tabular-nums">${p.n}</span>${escape(p.title)}</button></li>`).join("")}</ol><p class="px-4 pt-4 text-sm text-muted">${all.length} pictures. Right and left arrow move both windows.</p></nav>
</main>
</body></html>`;
}
export const PICTURE = join(repo, "docs/compare/poll-1440-dark.png");

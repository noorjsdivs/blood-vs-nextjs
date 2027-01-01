// The page /results: what is better, and why. Also the window on the stage that explains what is happening.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { data } from "../bench/table.ts";
import { bars, parts, reasons, WHY_TWICE, type Reason } from "./numbers.ts";
import { head, markdown } from "./video.ts";

const why = (all: string[]) => `<div class="flex max-w-prose flex-col gap-3">${all.map((t) => `<p>${t}</p>`).join("")}</div>`;
const join_ = (all: string[]) => new Intl.ListFormat("en").format(all);

/** What is left to say about the limits comes from RESULTS.md itself. */
function limits() {
  const text = readFileSync(join(import.meta.dirname, "../RESULTS.md"), "utf8");
  return /## What this does NOT prove\n\n([\s\S]*?)\n\n## /.exec(text)![1]!;
}

export function resultsPage() {
  const all = reasons(), done = all.filter((r) => r.result), open = all.filter((r) => !r.result);
  const better = (who: string) => done.filter((r) => r.result!.better === who);
  const { cpu } = data.size!.machine;
  const column = (title: string, list: Reason[], none: string) => `<section class="border-t-4 border-text pt-4"><h2 class="font-display text-title font-bold">${title}</h2>${
    list.length ? `<ul class="mt-2 flex flex-col">${list.map((r) => `<li><a href="#${r.id}" class="inline-flex min-h-9 items-center underline decoration-rule underline-offset-4 hover:decoration-text">${r.title}</a></li>`).join("")}</ul>` : `<p class="mt-2 text-muted">${none}</p>`}</section>`;
  const close = done.filter((r) => !["Blood", "Next.js"].includes(r.result!.better));
  return `${head("What is better, and why", "results")}
<body>
<main class="mx-auto flex max-w-page flex-col gap-16 px-gutter py-8 [--bar-row:2.5rem]">
  <header class="flex flex-col gap-8">
    <p><a href="/" class="inline-flex min-h-tap items-center font-semibold underline decoration-rule underline-offset-4 hover:decoration-text">Back to both stores</a></p>
    <h1 class="font-display text-question-md font-bold text-balance">What is better, and why</h1>
    <p class="max-w-prose text-lg">The same store, built twice and measured 10 times each. One side counts as better only if its worst run beats the best run of the other.</p>
    <div class="grid gap-8 md:grid-cols-3">${column("Blood is better", better("Blood"), "Nothing so far")}${column("Next.js is better", better("Next.js"), "Nothing so far")}${column("Not measured yet", open, "Everything is measured")}</div>
    ${close.length ? `<p>Too close to call: ${join_(close.map((r) => r.short))}.</p>` : ""}
  </header>
  ${done.map((r) => `<section id="${r.id}" class="grid scroll-mt-8 gap-x-gutter gap-y-6 border-t border-rule pt-8 lg:grid-cols-2"><h2 class="font-display text-question-sm font-bold text-balance lg:col-span-2">${r.title}</h2>${bars("", r.result, { hint: r.hint, big: false })}<div class="flex flex-col gap-3"><h3 class="text-lg font-bold">Why</h3>${why(r.why)}</div>${r.split ? `<div class="flex flex-col gap-4 lg:col-span-2"><h3 class="text-lg font-bold">What it is made of</h3>${parts(r.split, { big: false })}</div>` : ""}</section>`).join("\n  ")}
  ${open.length ? `<section class="flex flex-col gap-6 border-t border-rule pt-8"><h2 class="font-display text-question-sm font-bold">Not measured yet</h2><p class="max-w-prose">Times count only from a quiet Mac, and it was busy so far. Until then nobody is faster here. This is what each time depends on.</p><dl class="grid gap-x-gutter gap-y-8 md:grid-cols-2">${open.map((r) => `<div id="${r.id}" class="flex scroll-mt-8 flex-col gap-2"><dt class="font-display text-title font-bold">${r.title}</dt><dd>${why(r.why)}</dd></div>`).join("")}</dl></section>` : ""}
  <section class="flex flex-col gap-6 border-t border-rule pt-8"><h2 class="font-display text-question-sm font-bold">What this does not prove</h2><div class="flex max-w-prose flex-col gap-4">${markdown(limits())}</div><p class="text-sm text-muted">Measured on one ${cpu}. All numbers with their ranges are in RESULTS.md.</p></section>
</main>
</body></html>`;
}

// ---- The window on the stage ----
/** One sale from the button to every open window. Where the two stores differ, both are named. */
const SALE: [title: string, text: string, blood: string, next: string][] = [
  ["Somebody presses Buy", "The browser sends a plain form. It works before any code has loaded.", "", ""],
  ["The database takes one pair", "Only if one is left. That rule is one line of SQL, and it is the same in both.", "", ""],
  ["The store collects sales", "For up to 50 ms. Then it sends one message with the new stock.", "A live hub is built in", "We wrote the list of open windows ourselves"],
  ["Every window takes the box away", "The page stays open and only the wall changes.", "WebAssembly does it", "React does it"],
];
export function explainWindow() {
  const pick = (id: string) => reasons().find((r) => r.id === id)!;
  const reading = (id: string, r: Reason) => [id, r.title, `<div class="grid gap-x-gutter gap-y-6 lg:grid-cols-2">${r.result ? bars("", r.result, { hint: r.hint, big: false }) : `<p class="text-lg">Not measured yet. The number on the stage is only for showing, because both stores share this Mac.</p>`}${why(r.why)}</div>${r.split ? `<div class="flex flex-col gap-4"><h4 class="text-lg font-bold">What it is made of</h4>${parts(r.split, { big: false })}</div>` : ""}`] as const;
  const sale = `<ol class="sale grid gap-x-6 gap-y-5 md:grid-cols-4">${SALE.map(([title, text, blood, next], i) => `<li class="sale-step flex flex-col gap-2" style="--at:${i}"><span class="sale-dot flex size-9 items-center justify-center rounded-full border-2 border-text bg-page font-bold tabular-nums">${i + 1}</span><h3 class="font-display text-title font-bold text-balance">${title}</h3><p>${text}</p>${blood ? `<p class="text-sm"><strong>Blood:</strong> ${blood}.</p><p class="text-sm"><strong>Next.js:</strong> ${next}.</p>` : `<p class="text-sm"><strong>Both:</strong> the same.</p>`}</li>`).join("")}</ol>`;
  const topics = [["sale", "What happens in one sale", sale] as const, reading("live", pick("live")), reading("delay", pick("delay")), reading("memory", pick("memory")), ["twice", "Why no pair is sold twice", why(WHY_TWICE)] as const];
  const names: Record<string, string> = { sale: "One sale", live: "Live stock", delay: "Seeing a sale", memory: "Memory", twice: "Sold twice" };
  return `<dialog id="explain" aria-labelledby="explain-title" class="m-auto max-h-[96dvh] w-[min(94vw,72rem)] overflow-y-auto border-2 border-rule bg-page p-6 text-text backdrop:bg-ink/75 [--bar-row:2.5rem]">
    <div class="flex items-start justify-between gap-4"><h2 id="explain-title" class="sr-only">What is happening</h2>
      <div role="group" aria-label="Explain" class="flex flex-wrap gap-1">${topics.map(([id]) => `<button type="button" data-topic="${id}" class="min-h-tap rounded-control px-4 font-semibold hover:bg-hover aria-pressed:bg-text aria-pressed:text-page">${names[id]}</button>`).join("")}</div>
      <form method="dialog"><button class="min-h-tap rounded-control px-4 font-semibold hover:bg-hover">Close</button></form></div>
    ${topics.map(([id, title, inside]) => `<section data-about="${id}" hidden class="mt-6 flex flex-col gap-6"><h3 class="font-display text-question-sm font-bold text-balance">${title}</h3>${inside}</section>`).join("\n    ")}
    <p class="mt-4"><a href="/results" class="inline-flex min-h-tap items-center font-semibold underline decoration-rule underline-offset-4 hover:decoration-text">See all results and reasons</a></p>
  </dialog>`;
}

// Renders the static poll page preview. Design tool only: neither app uses this file.
import { mkdirSync, writeFileSync, copyFileSync, readFileSync } from "node:fs";
const out = new URL("./dist/", import.meta.url);
mkdirSync(new URL("fonts/", out), { recursive: true });
for (const f of ["archivo", "archivo-narrow"]) copyFileSync(new URL(`../shared/fonts/${f}.woff2`, import.meta.url), new URL(`fonts/${f}.woff2`, out));

const fmt = (n) => n.toLocaleString("en-US");
const votesText = (n) => `${fmt(n)} ${n === 1 ? "vote" : "votes"}`;
const pct = (v, t) => (t ? Math.floor((v * 200 + t) / (2 * t)) : 0);

const CHECK = `<svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="m3 8.5 3.2 3.2L13 5"/></svg>`;
const SUN = `<svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></svg>`;
const MOON = `<svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>`;

const header = () => `
<header class="mx-auto flex w-full max-w-page items-center gap-5 px-gutter py-2 md:gap-8 md:py-4">
  <a href="/" class="mr-auto inline-flex min-h-tap items-center font-display text-title font-bold tracking-tight">LiveVote</a>
  <nav aria-label="Main" class="flex items-center gap-5 md:gap-8">
    <a href="/" class="hidden min-h-tap items-center font-medium underline-offset-4 hover:underline md:inline-flex">Polls</a>
    <a href="/new" class="inline-flex min-h-tap items-center font-medium underline-offset-4 hover:underline">New poll</a>
    <a href="/about" class="inline-flex min-h-tap items-center font-medium underline-offset-4 hover:underline">About</a>
  </nav>
  <form method="post" action="/theme" class="-mr-3 flex">
    <button name="theme" value="light" aria-label="Use light theme" class="hidden size-tap items-center justify-center rounded-control hover:bg-hover dark:inline-flex">${SUN}</button>
    <button name="theme" value="dark" aria-label="Use dark theme" class="inline-flex size-tap items-center justify-center rounded-control hover:bg-hover dark:hidden">${MOON}</button>
  </form>
</header>`;

const row = (o, i, p, total, top, tied) => {
  const lead = total > 0 && o.votes === top;
  const mine = p.mine === i;
  const tag = lead ? (p.closed ? (tied ? "Tied" : "Winner") : tied ? "Tied" : "Leading") : "";
  return `
  <li class="flex flex-1 flex-col lg:max-h-48">
    <button type="submit" name="option" value="${i}" ${lead ? "data-lead" : ""} aria-pressed="${mine}" ${p.closed ? "disabled" : ""}
      style="--share:${total ? (o.votes / total).toFixed(4) : 0}"
      class="board-row group flex flex-1 flex-col gap-2 rounded-control text-left enabled:hover:bg-hover">
      <span class="flex w-full items-center gap-3">
        ${p.closed && !mine ? "" : `<span class="inline-flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-muted group-aria-pressed:border-text group-aria-pressed:bg-text group-aria-pressed:text-page">${mine ? CHECK : ""}</span>`}
        <span class="mr-auto text-lg font-semibold">${o.label}</span>
        ${tag ? `<span class="shrink-0 rounded-control bg-lime px-2 text-sm font-semibold text-ink">${tag}</span>` : ""}
        <span class="shrink-0 text-sm text-muted tabular-nums">${votesText(o.votes)}</span>
      </span>
      <span class="board-track w-full">
        <span class="board-slab"></span>
        <span class="board-fill"></span>
        <span class="board-figure">${pct(o.votes, total)}%</span>
      </span>
    </button>
  </li>`;
};

const page = (p, theme) => {
  const total = p.options.reduce((a, o) => a + o.votes, 0);
  const top = Math.max(...p.options.map((o) => o.votes));
  const tied = p.options.filter((o) => o.votes === top).length > 1;
  const len = [...p.question].length;
  const size = len <= 40 ? "text-question" : len <= 90 ? "text-question-md" : "text-question-sm";
  const mine = p.mine === undefined ? "" : p.options[p.mine].label;
  const hint = p.closed ? (mine ? `You voted for ${mine}.` : "Voting has ended.")
    : mine ? `You voted for ${mine}. Tap another option to change it.`
    : total ? "Tap an option to vote." : "No votes yet. Tap an option to cast the first one.";
  const live = p.closed ? "Closed" : p.offline ? "Reconnecting" : "Live";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${p.question}</title><link rel="preload" href="/fonts/archivo-narrow.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/preview.css"></head>
<body><a href="#content" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:bg-text focus:px-4 focus:py-3 focus:text-page">Skip to content</a><div ${theme === "system" ? "" : `data-theme="${theme}"`} class="flex min-h-dvh flex-col">${header()}
<main id="content" class="mx-auto grid w-full max-w-page flex-1 grid-cols-1 grid-rows-[auto_1fr] gap-8 px-gutter pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:gap-12 md:pt-8 lg:grid-cols-12 lg:grid-rows-1 lg:gap-gutter lg:pb-gutter">
  <div class="flex flex-col gap-5 lg:col-span-5 lg:justify-between">
    <h1 class="font-display ${size} font-bold text-balance wrap-break-word">${p.question}</h1>
    <div class="flex flex-col gap-1">
      <p class="flex items-center gap-3 text-lg font-semibold tabular-nums">
        <span class="size-3 shrink-0 rounded-full border-2 border-text ${live === "Live" ? "bg-text" : ""}"></span>
        <span>${live}</span><span>${votesText(total)}</span></p>
      <p class="max-w-prose text-muted">${p.offline ? "The connection dropped. Results will update when it returns." : hint}</p>
      ${p.error ? `<p role="alert" class="mt-3 max-w-prose rounded-control border-2 border-text px-4 py-3 font-medium">${p.error}</p>` : ""}
    </div>
  </div>
  <form class="flex flex-col lg:col-span-7"><ul class="flex flex-1 flex-col gap-5 lg:gap-6">
    ${p.options.map((o, i) => row(o, i, p, total, top, tied)).join("")}
  </ul></form>
</main></div></body></html>`;
};

const seed = JSON.parse(readFileSync(new URL("../shared/seed.json", import.meta.url), "utf8"));
const poll = (i) => ({ question: seed.polls[i].question, closed: seed.polls[i].closed, options: seed.polls[i].options.map((o) => ({ label: o.label, votes: o.votes })) });
const states = {
  live: { ...poll(0), mine: 2 },
  change: { ...poll(0), mine: 0, options: poll(0).options.map((o, i) => (i === 0 ? { ...o, votes: o.votes + 40 } : o)) },
  two: poll(1),
  long: { ...poll(2), mine: 1 },
  closed: { ...poll(3), mine: 0 },
  empty: poll(4),
  tied: { ...poll(1), mine: 0, options: poll(1).options.map((o) => ({ ...o, votes: 256 })) },
  reconnecting: { ...poll(0), mine: 2, offline: true },
  error: { ...poll(0), error: "Your vote wasn't saved. Check your connection and tap the option again." },
};
for (const [name, p] of Object.entries(states)) for (const t of ["dark", "light"]) writeFileSync(new URL(`${name}-${t}.html`, out), page(p, t));
writeFileSync(new URL("live-system.html", out), page(states.live, "system"));
console.log(Object.keys(states).join(" "));

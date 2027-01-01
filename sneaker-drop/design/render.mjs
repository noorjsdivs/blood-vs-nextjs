// Renders the static store preview. Design tool only: neither app uses this file.
// The class names here are the reference markup for both apps.
import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
const out = new URL("./dist/", import.meta.url);
for (const d of ["fonts/", "shoes/"]) mkdirSync(new URL(d, out), { recursive: true });
for (const f of ["archivo", "archivo-narrow"]) copyFileSync(new URL(`../../shared/fonts/${f}.woff2`, import.meta.url), new URL(`fonts/${f}.woff2`, out));
for (const f of readdirSync(new URL("../shared/shoes/", import.meta.url))) copyFileSync(new URL(`../shared/shoes/${f}`, import.meta.url), new URL(`shoes/${f}`, out));

const SIZES = [38, 39, 40, 41, 42, 43, 44, 45, 46, 47];
const START = [4, 6, 9, 13, 16, 17, 14, 10, 7, 4]; // 100 pairs
const SHOES = {
  switchback: { name: "Switchback", price: 140, alt: "Red low-top sneaker with a cream sole and navy laces", field: "bg-switchback" },
  paperboy: { name: "Paperboy", price: 120, alt: "Cream low-top sneaker with a black toe and black laces", field: "bg-paperboy" },
  nightbus: { name: "Night Bus", price: 160, alt: "Navy low-top sneaker with yellow laces and a yellow stripe", field: "bg-nightbus" },
  lowtide: { name: "Low Tide", price: 130, alt: "Teal low-top sneaker with a sand sole and white laces", field: "bg-lowtide" },
};
const SUN = `<svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></svg>`;
const MOON = `<svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>`;
const LINK = "inline-flex min-h-tap items-center font-medium underline-offset-4 hover:underline";
const BUTTON = "inline-flex min-h-14 items-center justify-center rounded-control bg-lime px-6 text-lg font-bold text-ink hover:bg-lime-press";
const pairs = (n) => `${n} ${n === 1 ? "pair" : "pairs"}`;

const head = (title) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title><link rel="preload" href="/fonts/archivo-narrow.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/preview.css"></head>`;
const page = (title, theme, main) => `${head(title)}
<body><a href="#content" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:bg-text focus:px-4 focus:py-3 focus:text-page">Skip to content</a>
<div data-theme="${theme}" class="flex min-h-dvh flex-col">
<header class="flex w-full items-center gap-5 px-gutter md:gap-8 md:py-2">
  <a href="/" class="mr-auto inline-flex min-h-tap items-center font-display text-title font-bold tracking-tight">Hundred</a>
  <nav aria-label="Main" class="flex items-center gap-5 md:gap-8"><a href="/" class="${LINK}">Drops</a><a href="/about" class="${LINK}">How it works</a></nav>
  <form method="post" action="/theme" class="-mr-3 flex">
    <button name="theme" value="light" aria-label="Use light theme" class="hidden size-tap items-center justify-center rounded-control hover:bg-hover dark:inline-flex">${SUN}</button>
    <button name="theme" value="dark" aria-label="Use dark theme" class="inline-flex size-tap items-center justify-center rounded-control hover:bg-hover dark:hidden">${MOON}</button>
  </form>
</header>
${main}
</div></body></html>`;
const shoe = (id, cls) => `<img src="/shoes/${id}.svg" alt="${SHOES[id].alt}" width="660" height="330" fetchpriority="high" class="${cls}">`;

// ---- One drop ----
const DONE = "flex min-h-14 items-center justify-between gap-3 rounded-control border-2 border-text px-4 font-medium";
const GO = "inline-flex min-h-tap items-center font-bold underline underline-offset-4";
function drop(s) {
  const p = SHOES[s.id], total = s.left.reduce((a, b) => a + b, 0), at = SIZES.indexOf(s.size), mine = at < 0 ? 0 : s.left[at];
  const gone = at >= 0 && !mine;
  const hint = s.late ? `Too late for ${s.late}. Pick another.` : s.order || s.soon || total === 0 ? "" : gone ? "Pick another size." : at >= 0 ? `Size ${s.size}: ${pairs(mine)} left.` : "Pick one. Each box is one pair.";
  const action = s.order ? `<p class="${DONE}">Pair ${s.order} is yours. <a href="#" class="${GO}">See your order</a></p>`
    : total === 0 ? `<p class="${DONE}">All 100 are gone. <a href="/" class="${GO}">See other drops</a></p>`
    : s.soon ? `<p class="${DONE}">This drop hasn't opened yet.</p>`
    : `<button class="${BUTTON} w-full disabled:bg-slab disabled:text-on-slab" ${gone ? "disabled" : ""}>${gone ? `Size ${s.size} just sold out` : at >= 0 ? `Buy size ${s.size} for $${p.price}` : `Buy for $${p.price}`}</button>`;
  return `<main id="content" class="grid flex-1 grid-cols-1 grid-rows-[auto_1fr] sm:grid-cols-2 sm:grid-rows-1">
  <div class="flex flex-col ${p.field} px-gutter pt-4 pb-3 text-ink sm:py-gutter">
    <div class="flex items-baseline justify-between gap-4 sm:flex-col sm:justify-start sm:gap-3">
      <h1 class="font-display text-name font-bold">${p.name}</h1>
      <p class="font-display text-title font-bold tabular-nums">$${p.price}</p>
    </div>
    <div class="flex flex-1 items-center justify-center">${shoe(s.id, "w-full max-w-shoe sm:max-w-none")}</div>
  </div>
  <form method="post" action="#" class="flex min-w-0 flex-col justify-between gap-3 px-gutter pt-4 sm:gap-5 sm:pt-gutter sm:pb-gutter">
    <div class="flex items-end justify-between gap-4">
      <p class="flex items-end gap-3 font-display font-bold"><span class="text-count tabular-nums">${total}</span><span class="text-title">${total === 1 ? "pair" : "pairs"}<br>left</span></p>
      <p class="text-right text-sm text-muted tabular-nums">${s.offline ? "Reconnecting. Stock may be out of date." : `${s.here.toLocaleString("en-US")} ${s.here === 1 ? "person" : "people"} here`}</p>
    </div>
    <fieldset class="min-w-0">
      <legend class="mb-2 flex w-full flex-wrap justify-between gap-x-4 sm:mb-3"><span class="font-semibold">EU size</span> <span ${gone || s.late ? 'role="alert" class="font-semibold"' : 'class="text-muted"'}>${hint}</span></legend>
      <div class="grid grid-cols-10 gap-1 sm:gap-1.5">
        ${SIZES.map((n, i) => `<label class="size flex cursor-pointer flex-col justify-end gap-1 rounded-control">
          <input type="radio" name="size" value="${n}" required class="sr-only" aria-label="Size ${n}, ${s.left[i] ? `${pairs(s.left[i])} left` : "sold out"}" ${s.size === n ? "checked" : ""} ${s.left[i] && !s.order && !s.soon ? "" : "disabled"}>
          <span class="stack" aria-hidden="true">${Array.from({ length: START[i] }, (_, b) => `<span class="box"${b < s.left[i] ? "" : " data-sold"}></span>`).join("")}</span>
          <span aria-hidden="true" class="flex min-h-9 items-center justify-center font-display text-lg font-bold tabular-nums ${s.left[i] ? "" : "text-muted line-through"}">${n}</span></label>`).join("\n        ")}
      </div>
    </fieldset>
    <div class="sticky bottom-0 -mx-gutter flex flex-col gap-2 bg-page px-gutter pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:p-0">
      ${action}
      <p class="text-sm text-muted">One pair each. Demo: nothing is charged.</p>
    </div>
  </form>
</main>`;
}

// ---- All drops ----
const card = ([id, state], i) => { const p = SHOES[id]; return `
  <li class="flex ${p.field} text-ink ${i === 0 ? "md:col-span-3 lg:col-span-2 lg:row-span-3" : ""}">
    <a href="#" class="group flex flex-1 flex-col px-gutter py-5 focus-visible:-outline-offset-8 focus-visible:outline-ink ${i === 0 ? "md:py-gutter" : ""}">
      <span class="flex items-baseline justify-between gap-4"><span class="font-display font-bold ${i === 0 ? "text-name" : "text-title"} group-hover:underline group-hover:decoration-4 group-hover:underline-offset-8">${p.name}</span><span class="font-display text-title font-bold">$${p.price}</span></span>
      <span class="flex flex-1 items-center justify-center py-2">${shoe(id, i === 0 ? "w-full max-w-3xl" : "w-full max-w-56")}</span>
      <span class="font-semibold ${i === 0 ? "text-lg" : ""}">${state}</span>
    </a>
  </li>`; };
const home = () => `<main id="content" class="flex flex-1 flex-col">
  <h1 class="px-gutter pt-3 pb-6 font-display text-question-md font-bold text-balance md:pt-4 md:pb-8">100 pairs of each shoe. No second run.</h1>
  <ul class="grid flex-1 grid-cols-1 md:grid-cols-3">${[["switchback", "63 pairs left"], ["paperboy", "Sold out"], ["nightbus", "Opens next"], ["lowtide", "Opens after Night Bus"]].map(card).join("")}</ul>
</main>`;

// ---- Your order: the label on the end of the box ----
const order = () => { const p = SHOES.switchback; const cell = (k, v) => `<div class="flex flex-col gap-1"><dt class="font-medium">${k}</dt><dd class="font-display text-question-sm font-bold tabular-nums">${v}</dd></div>`;
  return `<main id="content" class="grid flex-1 grid-cols-1 sm:grid-cols-2">
  <div class="flex items-center justify-center ${p.field} px-gutter py-6">${shoe("switchback", "w-full max-w-shoe sm:max-w-none")}</div>
  <div class="flex flex-col justify-center gap-8 px-gutter py-8">
    <h1 class="font-display text-question-md font-bold text-balance">Pair 38 of 100 is yours</h1>
    <dl class="grid grid-cols-2 gap-x-4 gap-y-6 bg-lime p-6 text-ink sm:p-8"><div class="col-span-2">${cell("Shoe", p.name)}</div>${cell("EU size", 42)}${cell("Price", `$${p.price}`)}</dl>
    <p class="max-w-prose text-muted">This is a demo store: no payment was taken and nothing ships. <a href="#" class="inline-flex min-h-tap items-center font-semibold text-text underline underline-offset-4">Watch the rest sell</a></p>
  </div>
</main>`; };

const about = () => `<main id="content" class="flex flex-1 flex-col gap-10 px-gutter pt-3 pb-gutter md:pt-4">
  <h1 class="font-display text-question-md font-bold text-balance">How a drop works</h1>
  <div class="grid max-w-page gap-x-gutter gap-y-8 md:grid-cols-3">
    ${[["100 pairs, once", "We make 100 pairs of each shoe. Every box on the wall is one real pair in stock. When a box is gone, somebody bought it."], ["One pair each", "You can buy one pair per drop. If two people want the last pair at the same moment, the first order gets it and the other is told at once."], ["Built twice", "This store exists in two versions that look and behave the same. This one is built with Blood."]].map(([t, b]) => `<section class="max-w-prose"><h2 class="mb-2 font-display text-title font-bold">${t}</h2><p>${b}</p></section>`).join("")}
  </div>
</main>`;

// ---- The stage: both stores next to each other. A tool of ours, not part of either app. ----
const readings = (name) => `<section aria-label="${name}" class="flex flex-1 flex-col justify-between gap-3 px-6 py-4">
  <h2 class="font-display text-title font-bold">${name}</h2>
  <dl class="grid grid-cols-4 gap-4">${[["Stock live", "0.0", "s"], ["Delay", "00", "ms"], ["Memory", "00", "MB"], ["Oversold", "0", ""]].map(([k, v, u]) => `<div class="flex flex-col-reverse justify-end gap-1"><dt class="text-sm text-muted">${k}</dt><dd class="font-display text-question-sm font-bold whitespace-nowrap tabular-nums">${v}<span class="ml-1 text-lg tracking-normal">${u}</span></dd></div>`).join("")}</dl></section>`;
const stage = () => `${head("Stage")}
<body><main data-theme="dark" class="flex h-dvh flex-col bg-page text-text">
  <h1 class="sr-only">Both stores, side by side</h1>
  <div class="flex min-h-0 flex-1 gap-1"><iframe title="Store built with Blood" src="/rush-dark.html" class="min-w-0 flex-1"></iframe><iframe title="Store built with Next.js" src="/rush-dark.html" class="min-w-0 flex-1"></iframe></div>
  <div class="flex items-stretch border-t-4 border-rule">
    ${readings("Blood")}
    <section aria-label="Controls" class="flex w-96 shrink-0 flex-col justify-center gap-3 py-4">
      <fieldset class="grid grid-cols-3 gap-1"><legend class="sr-only">Shoppers</legend>${["10", "200", "1,000"].map((n) => `<label class="flex min-h-tap cursor-pointer items-center justify-center rounded-control border-2 border-rule font-semibold tabular-nums hover:bg-hover has-checked:border-text has-checked:bg-text has-checked:text-page has-focus-visible:outline-3 has-focus-visible:outline-offset-3"><input type="radio" name="n" class="sr-only" ${n === "1,000" ? "checked" : ""}>${n}</label>`).join("")}</fieldset>
      <button class="${BUTTON}">Send in 1,000 shoppers</button>
      <div class="grid grid-cols-2 gap-1"><button class="min-h-tap rounded-control font-semibold hover:bg-hover">Restock both</button><button class="min-h-tap rounded-control font-semibold hover:bg-hover">Reload on slow 4G</button></div>
    </section>
    ${readings("Next.js")}
  </div>
</main></body></html>`;

const some = [3, 4, 6, 8, 9, 11, 9, 7, 4, 2]; // 63
const states = {
  open: drop({ id: "switchback", left: START, here: 1 }),
  picked: drop({ id: "switchback", left: some, here: 412, size: 42 }),
  rush: drop({ id: "switchback", left: [0, 2, 3, 5, 4, 6, 4, 3, 2, 0], here: 1001, size: 43 }),
  gone: drop({ id: "switchback", left: [0, 1, 0, 2, 0, 3, 1, 0, 1, 0], here: 1001, size: 42 }),
  soldout: drop({ id: "switchback", left: START.map(() => 0), here: 640 }),
  bought: drop({ id: "switchback", left: some, here: 412, order: 38 }),
  offline: drop({ id: "switchback", left: some, here: 0, size: 42, offline: true }),
  late: drop({ id: "switchback", left: [3, 4, 6, 8, 9, 11, 9, 7, 4, 0], here: 412, late: 47 }),
  soon: drop({ id: "nightbus", left: START, here: 12, soon: true }),
  home: home(), order: order(), about: about(),
};
for (const [k, m] of Object.entries(states)) for (const t of ["dark", "light"]) writeFileSync(new URL(`${k}-${t}.html`, out), page("Hundred", t, m));
writeFileSync(new URL("stage.html", out), stage());
writeFileSync(new URL("states.json", out), JSON.stringify(Object.keys(states)));
console.log(Object.keys(states).join(" "));

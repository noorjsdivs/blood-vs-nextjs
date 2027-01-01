// Renders the static store preview. Design tool only: neither app uses this file.
// The class names here are the reference markup for both apps.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
const out = new URL("./dist/", import.meta.url);
for (const d of ["fonts/", "shoes/"]) mkdirSync(new URL(d, out), { recursive: true });
for (const f of ["archivo", "archivo-narrow"]) copyFileSync(new URL(`../../shared/fonts/${f}.woff2`, import.meta.url), new URL(`fonts/${f}.woff2`, out));
for (const f of readdirSync(new URL("../shared/shoes/", import.meta.url))) copyFileSync(new URL(`../shared/shoes/${f}`, import.meta.url), new URL(`shoes/${f}`, out));

const SIZES = [38, 39, 40, 41, 42, 43, 44, 45, 46, 47];
const START = [4, 6, 9, 13, 16, 17, 14, 10, 7, 4]; // 100 pairs
const FIELDS = { switchback: "bg-switchback", paperboy: "bg-paperboy", nightbus: "bg-nightbus", lowtide: "bg-lowtide" };
const store = new DatabaseSync(":memory:");
for (const f of ["schema.sql", "seed.sql"]) store.exec(readFileSync(new URL(`../shared/${f}`, import.meta.url), "utf8"));
const SHOES = Object.fromEntries(store.prepare("SELECT * FROM drops").all().map((d) => [d.slug, { ...d, field: FIELDS[d.slug] }]));
const ORDERS = store.prepare("SELECT pair, size, placed_at FROM orders WHERE drop_id = 2 ORDER BY pair").all();
const SUN = `<svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></svg>`;
const MOON = `<svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>`;
const LINK = "inline-flex min-h-tap items-center font-medium underline-offset-4 hover:underline";
const BUTTON = "inline-flex min-h-14 items-center justify-center rounded-control bg-lime px-6 text-lg font-bold text-ink hover:bg-lime-press";
const pairs = (n) => `${n} ${n === 1 ? "pair" : "pairs"}`;

const head = (title) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title><link rel="preload" href="/fonts/archivo-narrow.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/preview.css"></head>`;
const page = (title, theme, main) => `${head(title)}
<body><a href="#content" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:bg-text focus:px-4 focus:py-3 focus:text-page">Skip to content</a>
<div data-theme="${theme}">
<header class="flex w-full items-center gap-5 px-gutter md:gap-8 md:py-2">
  <a href="/" class="mr-auto inline-flex min-h-tap items-center font-display text-title font-bold tracking-tight">Hundred</a>
  <nav aria-label="Main" class="flex items-center gap-5 md:gap-8"><a href="/" class="${LINK}">Drops</a><a href="/about" class="${LINK}">How it works</a></nav>
  <form method="post" action="/theme" class="-mr-3 flex">
    <button name="theme" value="light" aria-label="Use light theme" class="hidden size-tap items-center justify-center rounded-control hover:bg-hover dark:inline-flex">${SUN}</button>
    <button name="theme" value="dark" aria-label="Use dark theme" class="inline-flex size-tap items-center justify-center rounded-control hover:bg-hover dark:hidden">${MOON}</button>
  </form>
</header>
${main}
<footer class="flex flex-wrap items-center justify-between gap-x-8 border-t border-rule px-gutter py-2 text-sm text-muted">
  <p class="py-2">Hundred is a demo. No payment is taken and nothing ships.</p>
  <a href="/about" class="inline-flex min-h-tap items-center font-medium text-text underline-offset-4 hover:underline">How a drop works</a>
</footer>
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
    : total === 0 ? `<p class="${DONE}">All 100 are gone. <a href="#" class="${GO}">See every pair</a></p>`
    : s.soon ? `<p class="${DONE}">This drop hasn't opened yet.</p>`
    : `<button class="${BUTTON} w-full disabled:bg-slab disabled:text-on-slab" ${gone ? "disabled" : ""}>${gone ? `Size ${s.size} just sold out` : at >= 0 ? `Buy size ${s.size} for $${p.price}` : `Buy for $${p.price}`}</button>`;
  return `<main id="content" class="first-screen grid grid-cols-1 grid-rows-[auto_1fr] sm:grid-cols-2 sm:grid-rows-1">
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
</main>
${details(p)}`;
}

// ---- Below the fold of a drop ----
const LINE = "inline-flex min-h-tap items-center font-semibold underline underline-offset-4";
const FOOT = ["23.8", "24.5", "25.2", "25.8", "26.5", "27.2", "27.8", "28.5", "29.2", "29.8"];
function details(p) {
  return `<aside aria-label="About ${p.name}" class="grid gap-x-gutter gap-y-10 border-t border-rule px-gutter py-gutter md:grid-cols-2">
  <section class="flex flex-col gap-5">
    <h2 class="font-display text-question-sm font-bold text-balance">About ${p.name}</h2>
    <p class="max-w-prose text-lg">${p.story}</p>
    <dl class="grid max-w-prose grid-cols-[auto_1fr] gap-x-6 gap-y-2">
      ${[["Upper", p.upper], ["Sole", p.sole], ["Made", "100 pairs, and never again"]].map(([k, v]) => `<dt class="text-muted">${k}</dt><dd class="font-medium">${v}</dd>`).join("\n      ")}
    </dl>
    <p><a href="#" class="${LINE}">See every pair, in the order they sold</a></p>
  </section>
  <section class="flex flex-col gap-5">
    <h2 class="font-display text-question-sm font-bold text-balance">Find your size</h2>
    <p class="max-w-prose text-lg">${p.fit}. Measure your foot from heel to toe, and pick the size above that length.</p>
    <dl class="grid grid-cols-5 gap-x-2 gap-y-4 tabular-nums">
      ${SIZES.map((n, i) => `<div class="border-t border-rule pt-2"><dt class="font-display text-title font-bold">${n}</dt><dd class="text-sm text-muted">${FOOT[i]} cm</dd></div>`).join("\n      ")}
    </dl>
  </section>
</aside>`;
}

// ---- Every pair: who got which, in the order they were sold ----
const span = (n) => (n < 120 ? `${n} ${n === 1 ? "second" : "seconds"}` : n < 7200 ? `${Math.floor(n / 60)} minutes` : `${Math.floor(n / 3600)} hours`);
function record({ id, orders, mine = 0, soon }) {
  const p = SHOES[id], n = orders.length, took = n ? orders.at(-1).placed_at - orders[0].placed_at : 0;
  const summary = soon ? "This drop hasn't opened yet. All 100 pairs are waiting."
    : n === 0 ? "Nobody has bought a pair yet. All 100 are waiting."
    : n === 100 ? `All 100 sold in ${span(took)}.`
    : n === 1 ? "1 sold, 99 left." : `${n} sold, ${100 - n} left. The newest sold ${span(took)} after the first.`;
  return `<main id="content" class="first-screen flex flex-col gap-6 px-gutter pt-3 pb-gutter md:pt-4">
  <h1 class="font-display text-question-md font-bold text-balance">Every pair of ${p.name}</h1>
  <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
    <div class="max-w-prose">
      <p class="text-lg font-semibold">${summary}</p>
      <p class="text-muted">The large number is the pair, in the order they sold. Below it is the EU size. Lime is yours.</p>
    </div>
    <a href="#" class="${LINE}">Back to ${p.name}</a>
  </div>
  <ol class="grid grid-cols-5 gap-1 tabular-nums sm:grid-cols-10 sm:gap-1.5">
    ${Array.from({ length: 100 }, (_, i) => { const o = orders[i]; return `<li class="flex min-h-16 flex-col justify-between p-2 ${!o ? "border border-rule text-muted" : i + 1 === mine ? "bg-lime text-ink" : "bg-text text-page"}"><span class="font-display text-title font-bold">${i + 1}</span>${o ? `<span class="text-sm">${o.size}</span>` : `<span class="sr-only">not sold</span>`}</li>`; }).join("\n    ")}
  </ol>
</main>`;
}

// ---- All drops ----
const card = ([id, state], i) => { const p = SHOES[id]; return `
  <li class="flex ${p.field} text-ink ${i === 0 ? "md:col-span-3 lg:col-span-2 lg:row-span-3" : ""}">
    <a href="#" class="group flex flex-1 flex-col px-gutter py-5 focus-visible:-outline-offset-8 focus-visible:outline-ink ${i === 0 ? "md:py-gutter" : ""}">
      <span class="flex items-baseline justify-between gap-4"><span class="font-display font-bold ${i === 0 ? "text-name" : "text-title"} group-hover:underline group-hover:decoration-4 group-hover:underline-offset-8">${p.name}</span><span class="font-display text-title font-bold">$${p.price}</span></span>
      <span class="flex flex-1 items-center justify-center py-2">${shoe(id, i === 0 ? "w-full max-w-3xl" : "w-full max-w-56")}</span>
      ${i === 0 ? `<span class="flex items-baseline justify-between gap-4"><span class="font-display text-title font-bold">${state}</span><span class="text-lg font-semibold underline underline-offset-4">Choose your size</span></span>` : `<span class="font-semibold">${state}</span>`}
    </a>
  </li>`; };
const home = () => `<main id="content" class="first-screen flex flex-col">
  <div class="flex flex-col gap-3 px-gutter pt-3 pb-6 md:pt-4 md:pb-8">
    <h1 class="font-display text-question-md font-bold text-balance">100 pairs of each shoe. No second run.</h1>
    <p class="max-w-prose text-lg text-balance text-muted">One pair each, first come, first served. Open a drop and watch the boxes go.</p>
  </div>
  <ul class="grid flex-1 grid-cols-1 md:grid-cols-3">${[["switchback", "63 pairs left"], ["paperboy", "Sold out"], ["nightbus", "Opens next"], ["lowtide", "Opens after Night Bus"]].map(card).join("")}</ul>
</main>`;

// ---- Your order: the label on the end of the box ----
const order = () => { const p = SHOES.switchback; const cell = (k, v) => `<div class="flex flex-col gap-1"><dt class="font-medium">${k}</dt><dd class="font-display text-question-sm font-bold tabular-nums">${v}</dd></div>`;
  return `<main id="content" class="first-screen grid grid-cols-1 sm:grid-cols-2">
  <div class="flex items-center justify-center ${p.field} px-gutter py-6">${shoe("switchback", "w-full max-w-shoe sm:max-w-none")}</div>
  <div class="flex flex-col justify-center gap-8 px-gutter py-8">
    <h1 class="font-display text-question-md font-bold text-balance">Pair 38 of 100 is yours</h1>
    <dl class="grid grid-cols-2 gap-x-4 gap-y-6 bg-lime p-6 text-ink sm:p-8"><div class="col-span-2">${cell("Shoe", p.name)}</div>${cell("EU size", 42)}${cell("Price", `$${p.price}`)}</dl>
    <div>
      <p class="max-w-prose text-muted">This is a demo store: no payment was taken and nothing ships.</p>
      <p class="flex flex-wrap gap-x-8"><a href="#" class="${LINE}">Watch the rest sell</a><a href="#" class="${LINE}">See every pair</a></p>
    </div>
  </div>
</main>`; };

// ---- How it works: the same page in both, apart from the stack ----
const mini = (left, mine = -1) => `<div class="flex items-end gap-1.5" aria-hidden="true">${[4, 6, 7, 5, 3].map((made, c) => `<span class="stack flex-1${c === mine ? " mine" : ""}">${Array.from({ length: made }, (_, b) => `<span class="box"${b < left[c] ? "" : " data-sold"}></span>`).join("")}</span>`).join("")}</div>`;
const STEPS = [
  ["The drop opens", "We make 100 pairs of each shoe. Every box on the wall is one real pair in stock.", mini([4, 6, 7, 5, 3])],
  ["You pick a size", "Each column is one size. The one you pick turns lime. Lime always means yours.", mini([4, 6, 7, 5, 3], 2)],
  ["The boxes go", "When somebody buys a pair, its box disappears for everybody, in every open window.", mini([2, 3, 4, 2, 1], 2)],
  ["One pair is left", "Two people press Buy at the same moment. The first order gets it. The other is told at once.", mini([0, 0, 1, 0, 0], 2)],
];
const FACTS = [
  ["Can a pair be sold twice?", "No. Taking the pair and saving the order are one step in the database. Either both happen or neither does."],
  ["What if my connection drops?", "The page tells you, and connects again by itself. You can still buy while you wait."],
  ["Does it work without JavaScript?", "Yes. Buying is a plain form. Only the live stock needs code in your browser."],
  ["Can I buy two?", "No. It is one pair per browser for each drop. If you try again, you see the pair you already have."],
];
const PARTS = {
  Blood: [["Server", "One program, written in Blood"], ["Live wall", "Blood, running as WebAssembly"], ["Live stock", "Server-Sent Events"], ["Database", "SQLite"]],
  "Next.js": [["Server", "Next.js, running on Node.js"], ["Live wall", "React, running as JavaScript"], ["Live stock", "Server-Sent Events"], ["Database", "SQLite"]],
};
const about = (name) => `<main id="content" class="first-screen flex flex-col gap-gutter px-gutter pt-3 pb-gutter md:pt-4">
  <h1 class="font-display text-question-md font-bold text-balance">How a drop works</h1>
  <ol class="grid max-w-page gap-x-gutter gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
    ${STEPS.map(([t, b, wall], i) => `<li class="flex flex-col gap-4">${wall}<div><h2 class="mb-2 font-display text-title font-bold">${i + 1}. ${t}</h2><p>${b}</p></div></li>`).join("\n    ")}
  </ol>
  <section class="flex max-w-page flex-col gap-6 border-t border-rule pt-gutter">
    <h2 class="font-display text-question-sm font-bold">Good to know</h2>
    <dl class="grid gap-x-gutter gap-y-8 md:grid-cols-2">
      ${FACTS.map(([q, a]) => `<div class="max-w-prose"><dt class="mb-1 text-lg font-semibold">${q}</dt><dd>${a}</dd></div>`).join("\n      ")}
    </dl>
  </section>
  <section class="flex max-w-page flex-col gap-6 border-t border-rule pt-gutter">
    <h2 class="font-display text-question-sm font-bold">Built twice</h2>
    <p class="max-w-prose text-lg">This store exists in two versions that look and behave the same. This one is built with ${name}.</p>
    <dl class="grid gap-x-gutter gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
      ${PARTS[name].map(([k, v]) => `<div><dt class="text-muted">${k}</dt><dd class="text-lg font-semibold">${v}</dd></div>`).join("\n      ")}
    </dl>
  </section>
</main>`;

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
  home: home(), order: order(), about: about("Blood"), "about-next": about("Next.js"),
  record: record({ id: "switchback", orders: ORDERS.slice(0, 46), mine: 38 }),
  recordfull: record({ id: "paperboy", orders: ORDERS }),
  recordempty: record({ id: "switchback", orders: [] }),
};
for (const [k, m] of Object.entries(states)) for (const t of ["dark", "light"]) writeFileSync(new URL(`${k}-${t}.html`, out), page("Hundred", t, m));
writeFileSync(new URL("states.json", out), JSON.stringify(Object.keys(states)));
console.log(Object.keys(states).join(" "));

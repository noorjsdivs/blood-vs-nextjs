// Renders the static Pixel War preview. Design tool only: neither app uses this file.
// The class names here are the reference markup for both apps.
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
const out = new URL("./dist/", import.meta.url);
mkdirSync(new URL("fonts/", out), { recursive: true });
copyFileSync(new URL("../../shared/fonts/archivo.woff2", import.meta.url), new URL("fonts/archivo.woff2", out));

const W = 160, H = 100;
const PAINTS = [["tomato", "ff5341"], ["marigold", "ffb81c"], ["fern", "2fbf5b"], ["sky", "35c3f3"], ["cobalt", "2450e8"], ["orchid", "f07be0"]];
const TILE = { tomato: "bg-tomato text-ink", marigold: "bg-marigold text-ink", fern: "bg-fern text-ink", sky: "bg-sky text-ink", cobalt: "bg-cobalt text-wall", orchid: "bg-orchid text-ink" };
const name = (p) => p[0].toUpperCase() + p.slice(1);

// ---- Example pictures. 0 is bare wall, 1 to 6 are the paints. ----
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const bare = () => new Uint8Array(W * H);
const brush = (w, x, y, c) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = Math.round(x) + i, b = Math.round(y) + j; if (a >= 0 && a < W && b >= 0 && b < H) w[b * W + a] = c; } };
const stroke = (w, x, y, c, length, turn = 0.5) => { let a = rnd() * 6.283; for (let i = 0; i < length; i++) { brush(w, x, y, c); a += (rnd() - 0.5) * turn; x += Math.cos(a); y += Math.sin(a); } };
const ART = {
  smile: ["..xxxxxx..", ".x......x.", "x........x", "x..x..x..x", "x..x..x..x", "x........x", "x.x....x.x", "x..xxxx..x", ".x......x.", "..xxxxxx.."],
  heart: [".xx...xx.", "xxxx.xxxx", "xxxxxxxxx", "xxxxxxxxx", ".xxxxxxx.", "..xxxxx..", "...xxx...", "....x...."],
  bolt: ["....xxx", "...xxx.", "..xxx..", ".xxxxxx", "...xxx.", "..xxx..", ".xxx...", ".xx....", "xx....."],
  ghost: ["..xxxxx..", ".xxxxxxx.", "xx..x..xx", "xx..x..xx", "xxxxxxxxx", "xxxxxxxxx", "xxxxxxxxx", "x.xx.xx.x"],
  flag: ["x........", "xxxxxxxx.", "xxxxxxx..", "xxxxxx...", "xxxxxxx..", "xxxxxxxx.", "x........", "x........", "x........"],
};
const stamp = (w, art, x, y, k, c) => ART[art].forEach((line, j) => [...line].forEach((ch, i) => { if (ch === "x") for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) { const at = (y + j * k + b) * W + x + i * k + a; w[at] = c; } }));
function war() {
  const w = bare();
  const camps = [[30, 24, 1, 35], [84, 14, 2, 24], [138, 26, 4, 27], [24, 78, 5, 25], [84, 68, 6, 25], [136, 80, 3, 28]];
  // Each team fills the ground around its camp with short strokes, denser near the camp
  for (let i = 0; i < 5200; i++) {
    const [x, y, c, r] = camps[Math.floor(rnd() * camps.length)];
    const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r;
    stroke(w, x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d, c, 5, 0.3);
  }
  for (const [x, y, c] of camps) for (let i = 0; i < 4; i++) stroke(w, x, y, c, 60, 0.35); // raids
  stamp(w, "smile", 19, 10, 3, 2); stamp(w, "bolt", 76, 6, 2, 5); stamp(w, "heart", 124, 14, 3, 1);
  stamp(w, "ghost", 12, 64, 3, 2); stamp(w, "smile", 74, 56, 3, 5); stamp(w, "flag", 124, 66, 3, 6);
  return w;
}
function few() {
  const w = bare();
  for (let i = 0; i < 26; i++) stroke(w, 10 + rnd() * 140, 10 + rnd() * 80, 1 + Math.floor(rnd() * 6), 26, 0.6);
  stamp(w, "heart", 66, 34, 3, 1);
  return w;
}
const half = () => { const w = bare(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) w[y * W + x] = x < W / 2 ? 5 : 2; return w; };

/** A 16-color BMP: 118 bytes of header and 8,000 bytes of picture. Simple enough to write by hand in both apps. */
function bmp(wall) {
  const b = Buffer.alloc(118 + (W / 2) * H);
  b.write("BM"); b.writeUInt32LE(b.length, 2); b.writeUInt32LE(118, 10); b.writeUInt32LE(40, 14);
  b.writeInt32LE(W, 18); b.writeInt32LE(H, 22); b.writeUInt16LE(1, 26); b.writeUInt16LE(4, 28); b.writeUInt32LE((W / 2) * H, 34);
  ["f2f5fa", ...PAINTS.map((p) => p[1])].forEach((hex, i) => b.writeUInt32LE(parseInt(hex, 16), 54 + i * 4));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 2) b[118 + (H - 1 - y) * (W / 2) + x / 2] = (wall[y * W + x] << 4) | wall[y * W + x + 1];
  return `data:image/bmp;base64,${b.toString("base64")}`;
}

const SUN = `<svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8 8h8v8H8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>`;
const MOON = `<svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 4h-4v2H8v2H6v8h2v2h2v2h6v-2h2v-2h-4v-2h-2V8h2z"/></svg>`;
const LINK = "inline-flex min-h-tap items-center font-semibold underline-offset-4 hover:underline";

const NOTE = "flex min-h-14 items-center border-4 border-ink bg-wall px-4 font-semibold text-ink lg:min-h-16";

const fmt = (n) => n.toLocaleString("en-US");
const meter = (label, value, unit = "") => `
        <div class="flex flex-col-reverse justify-end gap-1">
          <dt class="text-sm font-medium">${label}</dt>
          <dd class="text-figure font-extrabold whitespace-nowrap tabular-nums lg:text-figure-lg">${value}${unit ? `<span class="ml-1 text-lg font-bold tracking-normal">${unit}</span>` : ""}</dd>
        </div>`;

const page = (s, theme) => {
  const n = [0, 0, 0, 0, 0, 0, 0];
  for (const c of s.wall) n[c]++;
  const share = PAINTS.map((_, i) => Math.floor((n[i + 1] * 200 + W * H) / (2 * W * H)));
  const top = Math.max(...n.slice(1));
  const best = PAINTS.filter((_, i) => n[i + 1] === top).map((p) => name(p[0]));
  const score = !top ? "Paint the first pixel" : best.length > 1 ? `${best.slice(0, -1).join(", ")} and ${best.at(-1)} are tied` : `${best[0]} holds ${Math.max(...share)}% of the wall`;
  const next = s.crowd === 0 ? "Send in 10 painters" : s.crowd === 10 ? "Send in 200 painters" : s.crowd === 200 ? "Send in 1,000 painters" : "Send everyone home";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Pixel War</title><link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/preview.css"></head>
<body><a href="#content" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:bg-text focus:px-4 focus:py-3 focus:text-page">Skip to content</a>
<div ${theme === "system" ? "" : `data-theme="${theme}"`} data-paint="${s.paint}" class="flex min-h-dvh flex-col lg:flex-row">
  <div class="stage flex flex-col lg:min-h-dvh">
    <header class="flex w-full items-center gap-5 px-gutter pt-1 md:gap-8 md:pt-2">
      <a href="/" class="mr-auto ${LINK} text-lg">Pixel War</a>
      <a href="/about" class="${LINK}">About</a>
      <button aria-label="Use light theme" class="-mr-3 hidden size-tap items-center justify-center dark:inline-flex">${SUN}</button>
      <button aria-label="Use dark theme" class="-mr-3 inline-flex size-tap items-center justify-center dark:hidden">${MOON}</button>
    </header>
    <main id="content" class="flex flex-1 flex-col">
      <h1 class="flex flex-1 items-end px-gutter pt-1 pb-4 text-score font-black text-balance score tabular-nums md:pb-5">${score}</h1>
      <div class="wall"><img src="${bmp(s.wall)}" alt="" decoding="sync"><canvas width="${W}" height="${H}" tabindex="0" role="application" aria-label="The wall. Arrow keys move, Space paints."></canvas></div>
    </main>
  </div>
  <aside aria-label="Controls" class="flex min-w-0 flex-1 flex-col gap-4 bg-paint px-gutter pt-4 md:gap-5 md:pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-on-paint transition-colors duration-300 ease-paint lg:justify-between lg:gap-8 lg:py-gutter">
    <div class="flex flex-col gap-3">
      <h2 class="hidden text-lg font-bold lg:block">Your paint</h2>
      <div role="group" aria-label="Your paint" class="grid grid-cols-3 border-4 border-ink bg-ink md:grid-cols-6 lg:grid-cols-2">
        ${PAINTS.map(([p], i) => `<button aria-pressed="${p === s.paint}" class="group relative flex min-h-14 flex-col justify-between px-4 py-2 text-left focus-visible:z-1 lg:min-h-20 ${TILE[p]}">
          <span class="text-sm font-semibold">${name(p)}</span><span class="text-lg font-extrabold tabular-nums">${share[i]}%</span>
          <span class="absolute inset-0 hidden border-4 border-wall outline-4 -outline-offset-8 outline-ink group-aria-pressed:block"></span></button>`).join("\n        ")}
      </div>
    </div>
    <dl class="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4 lg:flex lg:flex-1 lg:flex-col lg:justify-evenly lg:gap-2">
      ${meter("People here", fmt(s.people))}${meter("Pixels a second", fmt(s.rate))}${meter("Delay", s.delay ?? "–", s.delay ? "ms" : "")}${meter(`${s.stack ?? "Blood"} memory`, s.memory ?? "–", s.memory ? "MB" : "")}
    </dl>
    <div class="mt-auto lg:mt-0">
      ${s.unsaved ? `<p role="alert" class="${NOTE}">That stroke wasn't saved. Paint it again.</p>`
        : s.offline ? `<p role="alert" class="${NOTE}">Reconnecting. Painting is paused.</p>`
        : s.helper === false ? `<p class="${NOTE}">No crowd. Run: node crowd/crowd.ts</p>`
        : `<button class="flex min-h-14 w-full items-center justify-center bg-ink px-5 text-lg font-bold text-wall hover:bg-wall hover:text-ink lg:min-h-16">${next}</button>`}
    </div>
  </aside>
</div></body></html>`;
};

// The numbers are the ones measured in spikes/pixel, or examples. They are not results.
const WAR = war();
const states = {
  war: { wall: WAR, paint: "tomato", people: 1001, rate: 3998, delay: 46, memory: 34, crowd: 1000 },
  war2: { wall: WAR, paint: "cobalt", people: 1001, rate: 3998, delay: 46, memory: 34, crowd: 1000 },
  // Next.js has not been measured yet, so its delay and memory stay empty here.
  next: { wall: WAR, paint: "cobalt", people: 1001, rate: 3998, crowd: 1000, stack: "Next.js" },
  unsaved: { wall: WAR, paint: "fern", people: 201, rate: 802, delay: 29, memory: 7, crowd: 200, unsaved: true },
  few: { wall: few(), paint: "sky", people: 12, rate: 40, delay: 27, memory: 5, crowd: 10 },
  blank: { wall: bare(), paint: "marigold", people: 1, rate: 0, crowd: 0, memory: 5 },
  tied: { wall: half(), paint: "fern", people: 2, rate: 0, delay: 26, memory: 5, crowd: 0 },
  offline: { wall: WAR, paint: "orchid", people: 201, rate: 0, memory: 7, crowd: 200, offline: true },
  nohelper: { wall: few(), paint: "tomato", people: 1, rate: 0, crowd: 0, helper: false },
};
for (const [k, s] of Object.entries(states)) for (const t of ["dark", "light"]) writeFileSync(new URL(`${k}-${t}.html`, out), page(s, t));
writeFileSync(new URL("war-system.html", out), page(states.war, "system"));
writeFileSync(new URL("pair.html", out), `<!doctype html><title>Side by side</title><style>body{margin:0;display:flex}iframe{border:0;width:960px;height:990px}</style><iframe src="/war-dark.html"></iframe><iframe src="/next-dark.html"></iframe>`);
console.log(Object.keys(states).join(" "));

// Photographs whole public pages for the camera of the intro, into public/pages:  node video/film/tools/pages.mjs [name ...]
// Every box is measured where its words stand, and boxes with `card` are photographed again twice as sharp, to be lifted to the middle.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "../../../tests/node_modules/@playwright/test/index.mjs";
import { PAGES } from "../data-pages.mjs";
const OUT = join(import.meta.dirname, "../public/pages"), index = join(OUT, "pages.json"), asked = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const all = existsSync(index) ? JSON.parse(readFileSync(index, "utf8")) : {};
const browser = await chromium.launch({ channel: "chrome" });
const todo = Object.entries(PAGES).filter(([n]) => !asked.length || asked.includes(n));

const measure = ({ find, nth = 0, within, pad = 0, pen, sel, rect }) => {
  if (rect) return { box: rect, lines: [] };
  if (sel) { const e = document.querySelector(sel); if (!e) return null; const b = (within ? e.closest(within) : e).getBoundingClientRect(); return { box: [b.left - pad, b.top + scrollY - pad, b.width + 2 * pad, b.height + 2 * pad].map(Math.round), lines: [] }; }
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = [];
  let text = "";
  while (walk.nextNode()) { const n = walk.currentNode, p = n.parentElement; if (!p || /SCRIPT|STYLE|TEMPLATE|NOSCRIPT/.test(p.tagName) || !p.getClientRects().length) continue; nodes.push([n, text.length]); text += n.data.replace(/\s/g, " "); }
  const at = (i) => { const k = nodes.findLastIndex(([, s]) => s <= i); return [nodes[k][0], i - nodes[k][1]]; };
  const range = (words, n) => { let from = -1; for (let k = 0; k <= n; k++) from = text.indexOf(words, from + 1); if (from < 0) return null; const r = document.createRange(); r.setStart(...at(from)); const [l, o] = at(from + words.length - 1); r.setEnd(l, o + 1); return r; };
  const r = range(find, nth), marked = pen ? pen.map((w) => range(w, 0)) : [r];
  if (!r || marked.includes(null)) return null;
  const rows = [];
  for (const m of marked) for (const q of m.getClientRects()) { if (q.width < 2) continue; const s = rows.find((w) => Math.abs(w[1] + w[3] / 2 - (q.top + q.height / 2)) < 9); if (s) { const right = Math.max(s[0] + s[2], q.right), low = Math.max(s[1] + s[3], q.bottom); s[0] = Math.min(s[0], q.left); s[1] = Math.min(s[1], q.top); s[2] = right - s[0]; s[3] = low - s[1]; } else rows.push([q.left, q.top, q.width, q.height]); }
  let e = r.commonAncestorContainer; if (e.nodeType === 3) e = e.parentElement;
  const b = (within ? e.closest(within) : e).getBoundingClientRect(), up = ([x, y, w, h]) => [x, y + scrollY, w, h].map(Math.round);
  return { box: up([b.left - pad, b.top - pad, b.width + 2 * pad, b.height + 2 * pad]), lines: rows.map(up) };
};
/** The build guide of this repository, written as a page. */
function guidePage() {
  const safe = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;"), words = (t) => safe(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\([^)]+\)/g, "<a>$1</a>");
  let html = "", code = false;
  for (const l of readFileSync(join(import.meta.dirname, "../../build.md"), "utf8").split("\n").slice(0, 420)) {
    if (l.startsWith("```")) { html += code ? "</pre>" : "<pre>"; code = !code; } else if (code) html += `${safe(l)}\n`;
    else if (/^#+ /.test(l)) html += `<h${l.match(/^#+/)[0].length}>${words(l.replace(/^#+ /, ""))}</h1>`; else if (/^\d+\. /.test(l)) html += `<p class=n>${words(l)}</p>`; else if (l && !l.startsWith("<a")) html += `<p>${words(l)}</p>`;
  }
  return `<body style="margin:0;background:#fff"><style>body{font:18px/1.6 system-ui;color:#1f2328}main{width:1000px;margin:0 auto;padding:50px 0}h1{font-size:44px}h2{font-size:32px;border-bottom:1px solid #d1d9e0;padding-bottom:10px;margin-top:44px}a{color:#0969da}.n{margin:5px 0}code{background:#eff1f3;padding:2px 6px;border-radius:6px;font:15px Menlo,monospace}pre{background:#f6f8fa;padding:18px 22px;border-radius:8px;font:15px/1.5 Menlo,monospace;overflow:hidden}</style><main>${html}</main>`;
}
async function shoot([name, { url, guide, from = 0, high, css = "", boxes = {}, before, wait = 600, dark = false }]) {
  const open = async (sharp) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: sharp, colorScheme: "light", reducedMotion: "reduce" });
    if (guide) await page.setContent(guidePage()); else await page.goto(url, { timeout: 45_000 });
    await page.waitForLoadState("networkidle", { timeout: 7_000 }).catch(() => {});
    await page.addStyleTag({ content: `html{scrollbar-width:none;scroll-behavior:auto!important}${css}` });
    // Down and up once, so that pictures which load late are there.
    await page.evaluate(async (to) => { for (let y = 0; y < to; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); }, from + high);
    await before?.(page);
    await page.waitForTimeout(wait);
    return page;
  };
  try {
    const page = await open(2), places = {};
    for (const [key, b] of Object.entries(boxes)) { const m = await page.evaluate(measure, b); if (!m) { console.log(`${name}.${key}: not on the page`); process.exitCode = 1; continue; } places[key] = { ...m, ...(b.card ? { card: b.card } : {}) }; }
    const full = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)), height = Math.max(810, Math.min(high, full - from));
    await page.screenshot({ path: join(OUT, `${name}.jpg`), type: "jpeg", quality: 88, fullPage: true, clip: { x: 0, y: from, width: 1440, height } });
    await page.close();
    const cards = Object.entries(places).filter(([, p]) => p.card);
    for (const sharp of new Set(cards.map(([, p]) => (p.card === true ? 4 : p.card)))) {
      const close = await open(sharp);
      for (const [key, p] of cards) if ((p.card === true ? 4 : p.card) === sharp) { const b = boxes[key], again = await close.evaluate(measure, b) ?? p, [x, y, width, h] = again.box; Object.assign(places[key], again); await close.screenshot({ path: join(OUT, `${name}-${key}.jpg`), type: "jpeg", quality: 90, fullPage: true, clip: { x, y, width, height: h } }); }
      await close.close();
    }
    for (const p of Object.values(places)) { p.box[1] -= from; for (const l of p.lines) l[1] -= from; }
    all[name] = { url, height, boxes: places, ...(dark ? { dark } : {}) };
    console.log(name, height, full, Object.entries(places).map(([k, p]) => `${k}:${p.box}`).join(" "));
  } catch (e) { console.log(`FAILED ${name}: ${e.message.split("\n")[0]}`); process.exitCode = 1; }
}
await Promise.all(Array.from({ length: 5 }, async () => { for (let next = todo.shift(); next; next = todo.shift()) await shoot(next); }));
writeFileSync(index, JSON.stringify(all, null, 1));
await browser.close();

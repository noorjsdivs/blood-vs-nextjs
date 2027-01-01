// Takes pictures of the documentation the film shows, into public/docs:  node video/film/tools/docs.mjs [name ...]
// Each one is a public page, shown for a few seconds with its address, and one passage is marked.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "../../../tests/node_modules/@playwright/test/index.mjs";
import { DOCS } from "../data-docs.mjs";
const OUT = join(import.meta.dirname, "../public/docs"), index = join(OUT, "shots.json"), asked = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const all = existsSync(index) ? JSON.parse(readFileSync(index, "utf8")) : {};
const browser = await chromium.launch({ channel: "chrome" });
const todo = Object.entries(DOCS).filter(([n]) => !asked.length || asked.includes(n));
async function shoot([name, { url, find, whole, css, pen }]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 2, colorScheme: "light" });
  try {
    await page.goto(url, { timeout: 60_000 });
    await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => {});
    await page.addStyleTag({ content: `html{scrollbar-width:none;scroll-behavior:auto!important}${css ?? ""}` });
    await page.waitForTimeout(500);
    let box = null, lines = [];
    if (find) {
      // The words themselves, line by line, so the marker pen can follow them.
      const place = () => page.evaluate(({ find, whole }) => {
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = [];
        let text = "";
        while (walk.nextNode()) { const n = walk.currentNode, p = n.parentElement; if (!p || /SCRIPT|STYLE|TEMPLATE|NOSCRIPT/.test(p.tagName) || !p.getClientRects().length) continue; nodes.push([n, text.length]); text += n.data.replace(/\s/g, " "); }
        const from = text.indexOf(find);
        if (from < 0) return null;
        const at = (i) => { const k = nodes.findLastIndex(([, s]) => s <= i); return [nodes[k][0], i - nodes[k][1]]; };
        const r = document.createRange(); r.setStart(...at(from)); const [n, o] = at(from + find.length - 1); r.setEnd(n, o + 1);
        const rows = [];
        for (const q of r.getClientRects()) { if (q.width < 2) continue; const same = rows.find((w) => Math.abs(w[1] + w[3] / 2 - (q.top + q.height / 2)) < 9); if (same) { const right = Math.max(same[0] + same[2], q.right), bottom = Math.max(same[1] + same[3], q.bottom); same[0] = Math.min(same[0], q.left); same[1] = Math.min(same[1], q.top); same[2] = right - same[0]; same[3] = bottom - same[1]; } else rows.push([q.left, q.top, q.width, q.height]); }
        let e = r.commonAncestorContainer; if (e.nodeType === 3) e = e.parentElement;
        const b = (whole ? e.closest(whole) : e).getBoundingClientRect();
        return { lines: rows, box: [b.left, b.top, b.width, b.height] };
      }, { find, whole });
      const first = await place();
      if (!first) throw new Error(`the page does not say "${find}"`);
      await page.evaluate((by) => window.scrollBy(0, by), first.box[1] + first.box[3] / 2 - 405);
      await page.waitForTimeout(400);
      ({ box, lines } = await place());
      const r = (b) => b.map(Math.round); box = r(box); lines = (pen ? [[box[0] + pen, box[1], box[2] - pen, box[3]]] : lines).map(r);
    }
    await page.screenshot({ path: join(OUT, `${name}.jpg`), type: "jpeg", quality: 90 });
    all[name] = { url, box, lines };
    console.log(name, box?.join(",") ?? "whole page", `${lines.length} lines`);
  } catch (e) { console.log(`FAILED ${name}: ${e.message.split("\n")[0]}`); process.exitCode = 1; }
  await page.close();
}
while (todo.length) await Promise.all(todo.splice(0, 4).map(shoot));
writeFileSync(index, JSON.stringify(all, null, 1));
await browser.close();

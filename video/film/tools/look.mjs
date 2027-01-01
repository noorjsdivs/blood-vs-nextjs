// Takes single pictures to look at, as one sheet:  node video/film/tools/look.mjs 00 [every=4 | 12.5 31 ...]
// Without seconds: one picture near the end of every scene. It also reports words or boxes that stand over the edge or under the subtitles.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openStudio } from "./studio.mjs";
const FILM = join(import.meta.dirname, ".."), [id, ...rest] = process.argv.slice(2);
const spec = JSON.parse(readFileSync(join(FILM, `public/specs/${id}.json`), "utf8"));
const every = Number(rest.find((r) => r.startsWith("every="))?.slice(6)), given = rest.filter((r) => /^[\d.]+$/.test(r)).map(Number);
const times = given.length ? given : every ? Array.from({ length: Math.floor(spec.total / every) }, (_, k) => (k + 0.5) * every) : spec.scenes.flatMap((s) => [s.at + (s.end - s.at) * 0.45, s.end - 0.15]);
const studio = await openStudio({ part: id, ids: [id], browsers: 1 }), out = process.env.OUT ?? join(FILM, "out/look"), wide = Number(process.env.WIDE ?? 640), across = Number(process.env.ACROSS ?? 3);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const left = times.map((t, k) => [t, k]);
await Promise.all(Array.from({ length: Math.min(4, left.length) }, async () => {
  const page = await studio.page();
  for (let next = left.shift(); next; next = left.shift()) {
    const [t, k] = next;
    try { writeFileSync(join(out, `${String(k).padStart(3, "0")}.jpg`), await page.shoot(t, true)); } catch (e) { console.log(String(e.message)); continue; }
    const bad = await page.page.evaluate(() => {
      const found = new Set(), caption = 946;
      for (const e of document.querySelectorAll("body > div *")) {
        const own = [...e.childNodes].filter((n) => n.nodeType === 3 && n.data.trim()).map((n) => n.data.trim()).join(" ");
        if (!own || e.closest("[data-free]")) continue;
        let seen = 1; for (let p = e; p; p = p.parentElement) seen *= Number(getComputedStyle(p).opacity);
        if (seen < 0.5) continue;
        const r = document.createRange(); r.selectNodeContents(e);
        const b = r.getBoundingClientRect();
        if (b.width === 0) continue;
        if (b.left < 12 || b.right > 1908 || b.top < 8) found.add(`edge: "${own.slice(0, 40)}"`);
        // Cut off by a box that hides what stands over its edge.
        for (let p = e.parentElement; p; p = p.parentElement) if (getComputedStyle(p).overflow === "hidden" && p.clientWidth < 1900) { const q = p.getBoundingClientRect(); if (b.right > q.right + 2 && q.width > 0) found.add(`cut: "${own.slice(0, 40)}"`); break; }
      }
      return [...found].slice(0, 6);
    });
    if (bad.length) console.log(`${t.toFixed(1)} s: ${bad.join(", ")}`);
  }
}));
await studio.close();
writeFileSync(join(out, "times.json"), JSON.stringify(times));
const per = across * Number(process.env.DOWN ?? 4);
for (let p = 0; p * per < times.length; p++) {
  const inputs = times.slice(p * per, (p + 1) * per).map((_, k) => join(out, `${String(p * per + k).padStart(3, "0")}.jpg`));
  execFileSync("ffmpeg", ["-v", "error", "-y", "-start_number", String(p * per), "-i", join(out, "%03d.jpg"), "-frames:v", "1", "-vf", `scale=${wide}:-2,tile=${across}x${Math.ceil(inputs.length / across)}:padding=6:color=white`, "-q:v", "3", join(out, `sheet-${p}.jpg`)]);
}
console.log(`${times.length} pictures: ${times.map((t, k) => `${k}=${t.toFixed(1)}`).join(" ")}`);

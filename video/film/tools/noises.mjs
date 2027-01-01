// Goes through a part and writes down when something slides in, steps forward, is marked or is clicked:  node video/film/tools/noises.mjs 00
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openStudio } from "./studio.mjs";
const FILM = join(import.meta.dirname, ".."), id = process.argv[2] ?? "00", { total } = JSON.parse(readFileSync(join(FILM, `public/specs/${id}.json`), "utf8"));
const studio = await openStudio({ part: id, ids: [id] }), all = {}, PAGES = 5;
await Promise.all(Array.from({ length: PAGES }, async (_, k) => {
  const { page } = await studio.page();
  Object.assign(all, await page.evaluate(async ([from, to]) => { for (let t = from; t <= to; t += 0.5) await window.show(t); return window.noises; }, [(total / PAGES) * k, (total / PAGES) * (k + 1)]));
}));
await studio.close();
const list = Object.values(all).filter(([, t]) => t > 0 && t < total).sort((a, b) => a[1] - b[1]);
writeFileSync(join(FILM, `public/specs/${id}-noises.json`), JSON.stringify(list));
console.log(`${list.length} sounds: ${list.map(([k, t]) => `${k} ${t.toFixed(1)}`).join(", ")}`);

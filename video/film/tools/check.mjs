// Draws the middle of every scene once, and says what is wrong: a word that isn't spoken, a line that isn't in the code, a missing recording.
//   node video/film/tools/check.mjs [00 03 ...]
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { openStudio } from "./studio.mjs";
const P = join(import.meta.dirname, "../public/specs"), asked = process.argv.slice(2), ids = asked.length ? asked : JSON.parse(readFileSync(join(P, "parts.json"), "utf8")).map((p) => p.id);
let bad = 0;
const one = async (id) => {
  const studio = await openStudio({ part: id, ids: [id] }).catch((e) => { console.log(`${id}: ${e.message.slice(0, 400)}`); bad++; });
  if (!studio) return;
  for (const s of JSON.parse(readFileSync(join(P, `${id}.json`), "utf8")).scenes) {
    const errors = new Set();
    for (const part of [0.1, 0.5, 0.95]) { let p; try { p = await studio.page(); await p.shoot(s.at + 0.4 + (s.to - s.at - 0.4) * part); } catch (e) { errors.add(e.message.slice(0, 330)); } finally { await p?.close(); } if (errors.size) break; }
    for (const e of errors) { bad++; console.log(`${id} scene ${s.n} ${s.kind}: ${e}`); }
  }
  await studio.close();
};
while (ids.length) await Promise.all(ids.splice(0, 6).map(one));
console.log(bad ? `${bad} problems` : "All scenes can be drawn"); process.exitCode = bad ? 1 : 0;

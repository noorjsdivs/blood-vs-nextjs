// Turns the drafts, the real code and the voice into what the film is drawn from:
//   node video/film/tools/plan.ts [00 03 ...]     writes public/specs/NN.json
// The code comes from the repository at the build step of each part, so the film can't show other code than the one that works.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createHighlighter } from "shiki";
import { parts, read } from "../../tools/lib.ts";
import { after, files, STEPS } from "../../tools/steps.ts";
import { captions } from "./captions.ts";

const FILM = join(import.meta.dirname, ".."), OUT = join(FILM, "public/specs");
/** The title stands this long before the voice, and the picture this long after the last word. */
const TITLE = 2.7, TAIL = 0.9, COLUMNS = 84;
/** Files that a part shows although its own draft doesn't name them. */
const MORE: Record<string, string[]> = {
  "00": ["blood/ui/wall.blood"],
  "11": ["blood/ui/wall.blood"],
  "16": ["blood/server/db.blood", "next/lib/db.ts", "blood/ui/wall.blood", "next/app/drops/[slug]/use-stock.ts", "blood/server/pulse.blood", "next/lib/live.ts"],
};
const grammar = JSON.parse(readFileSync(join(homedir(), ".vscode/extensions/anomalyco.blood-0.1.0/blood.tmLanguage.json"), "utf8"));
/** The theme of the editor on this computer, the same that tools/code.ts photographs. */
const party = { ...JSON.parse(readFileSync(join(homedir(), ".vscode/extensions/sumitsaha.learn-with-sumit-theme-12.1.0/themes/party-theme.json"), "utf8")), name: "party", type: "dark" };
const shiki = await createHighlighter({ themes: [party], langs: [{ ...grammar, name: "blood" }, "typescript", "tsx", "css", "json", "jsonc", "sql", "bash", "text" as any] });
const language = (file: string) => ({ blood: "blood", ts: "typescript", mjs: "typescript", tsx: "tsx", css: "css", json: "jsonc", sql: "sql", sh: "bash" } as Record<string, string>)[file.split(".").at(-1)!] ?? "bash";
const short = (file: string) => file.replace("sneaker-drop/", "");

type Row = { n: number; on?: 1; fresh?: 1; t: [string, string][] };
function rows(file: string, now: string, old: string | null): Row[] {
  const had = new Map<string, number>();
  for (const l of old?.split("\n") ?? []) had.set(l, (had.get(l) ?? 0) + 1);
  const text = now.trimEnd();
  const { tokens } = shiki.codeToTokens(text, { lang: language(file) as any, theme: "party" });
  return text.split("\n").flatMap((line, k): Row[] => {
    const left = had.get(line) ?? 0;
    if (left) had.set(line, left - 1);
    const fresh = old === null || !left ? { fresh: 1 as const } : {};
    const letters = tokens[k]!.flatMap((t) => [...t.content].map((c) => [c, t.color ?? "#CDCDCD"] as const));
    const indent = /^\s*/.exec(line)![0].length, out: Row[] = [];
    for (let from = 0, first = true; first || from < letters.length; first = false) {
      const room = first ? COLUMNS : COLUMNS - indent - 2;
      let to = Math.min(letters.length, from + room);
      if (to < letters.length) { const space = line.lastIndexOf(" ", to); if (space > from + room / 2) to = space + 1; }
      const t: [string, string][] = first ? [] : [[" ".repeat(indent + 2), "#CDCDCD"]];
      for (const [c, color] of letters.slice(from, to)) { const last = t.at(-1); if (last && last[1] === color) last[0] += c; else t.push([c, color]); }
      out.push({ n: k + 1, ...(first ? {} : { on: 1 as const }), ...fresh, t });
      from = to;
    }
    return out;
  });
}

mkdirSync(OUT, { recursive: true });
const asked = process.argv.slice(2);
const chapters = [];
let at = 0;
for (const part of parts) {
  const heard = join(FILM, `data/voice-${part.id}.json`);
  if (!existsSync(heard)) throw new Error(`No times for part ${part.id}: run timing.py first`);
  const voice = JSON.parse(readFileSync(heard, "utf8")), draft = read(part), lead = part.n ? TITLE : 0.15;
  const spoken: { at: number; end: number; words: [string, number, number][] }[] = voice.paragraphs;
  if (spoken.length !== draft.paragraphs.length) throw new Error(`Part ${part.id}: ${spoken.length} spoken paragraphs, ${draft.paragraphs.length} in the draft`);
  const total = Math.round((lead + voice.length + TAIL) * 60) / 60, r = (s: number) => Math.round((s + lead) * 100) / 100;
  if (!asked.length || asked.includes(part.id)) {
    const k = STEPS.findIndex((s) => s.id === part.step), step = STEPS[k]?.id ?? STEPS.at(-1)!.id, before = k > 0 ? STEPS[k - 1]!.id : null;
    const known = files(step), code: Record<string, Row[]> = {};
    const named = [...new Set([...draft.paragraphs.flatMap((p) => p.files), ...(MORE[part.id] ?? [])])];
    for (const name of named) {
      const file = `sneaker-drop/${name}`, now = known.includes(file) ? after(step, file) : after(STEPS.at(-1)!.id, file);
      if (now == null) throw new Error(`Part ${part.id}: no ${name} at step ${step}`);
      code[name] = rows(name, now, k < 0 || !known.includes(file) ? now : before ? after(before, file) ?? null : null);
    }
    const side = part.step?.startsWith("b-") || part.step === "start" ? "blood" : part.step?.startsWith("n-") ? "next" : null;
    const tree = known.map(short).filter((f) => f.startsWith("shared/") || !side || f.startsWith(`${side}/`));
    writeFileSync(join(OUT, `${part.id}.json`), JSON.stringify({
      id: part.id, slug: part.slug, title: part.title, module: part.module, side, total, lead,
      scenes: spoken.map((p, i) => ({
        n: i + 1, kind: draft.paragraphs[i]!.kind, at: r(i ? Math.max(spoken[i - 1]!.end, p.at - 0.35) : p.at), end: r(p.end), to: spoken[i + 1] ? r(Math.max(p.end, spoken[i + 1]!.at - 0.35)) : total,
        words: p.words.map(([w, a]) => [w, r(a)]),
      })),
      captions: spoken.flatMap((p) => captions(p.words)).map((c) => ({ at: r(c.at), to: r(c.to), t: c.t.map(([w, a]) => [w, r(a)]) })),
      files: code, tree, fresh: k >= 0 ? known.filter((f) => !before || !files(before).includes(f)).map(short) : [],
    }));
  }
  chapters.push({ id: part.id, slug: part.slug, title: part.title, at, lead, total });
  at = Math.round((at + total) * 60) / 60;
}
writeFileSync(join(OUT, "parts.json"), JSON.stringify(parts.map(({ id, title, module }) => ({ id, title, module }))));
writeFileSync(join(OUT, "film.json"), JSON.stringify({ total: at, chapters }, null, 1));
console.log(`${chapters.length} parts, ${Math.floor(at / 60)}:${String(Math.round(at % 60)).padStart(2, "0")}`);

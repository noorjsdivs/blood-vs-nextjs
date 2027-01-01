// Checks the drafts against the rules in plan/brief.md and against the real code.
//   node video/tools/check.ts all        node video/tools/check.ts 5
import { changed, clock, pick, read, seconds, words } from "./lib.ts";
import { files } from "./steps.ts";

const WRONG: [RegExp, string][] = [
  [/\b(carts?|cards?|riders?|writers?)\b/i, "the voice says this word wrong"],
  [/—|–|;/, "a dash or a semicolon"],
  [/\d/, "a digit (write it in words)"],
  [/\b[A-Z]{2,}\b/, "all capitals (put spaces between the letters)"],
  [/\b[a-z]+[A-Z]\w*\b/, "a name from the code"],
  [/\b(JavaScript|TypeScript|WebAssembly|SQLite|Next\.js|Node\.js)\b/, "a name that the voice needs in another way"],
  [/[/*#`_<>{}|\\=@$%&+~^]|https?:/, "a symbol, a path or an address"],
  [/\b(part|lesson|chapter|section|episode) (one|two|three|four|five|six|seven|eight|nine|ten)\b/i, "a part number"],
  [/\b(welcome back|welcome to|my name is|simply|obviously|honestly|actually|seamless|robust|game.?changer|dive in)\b/i, "an empty word"],
];
let total = 0;
const seen = new Map<string, string>();
for (const part of pick(process.argv[2])) {
  const draft = read(part), bad = [...draft.problems], named = new Set(draft.paragraphs.flatMap((p) => p.files));
  if (part.step) for (const { file } of changed(part.step)) if (!named.has(file)) bad.push(`${file} changes in this step, and nothing says so`);
  if (part.step && part.step !== "start" && !draft.paragraphs.some((p) => p.kind === "RUN" || p.kind === "CMD")) bad.push("no checkpoint");
  if (part.step) for (const f of named) if (!files(part.step).includes(`sneaker-drop/${f}`) && !f.startsWith("blood/")) bad.push(`${f} isn't there yet in this step`);
  if (!draft.facts.length) bad.push("no facts");
  for (const [i, p] of draft.paragraphs.entries()) {
    const say = (what: string) => bad.push(`paragraph ${p.n}: ${what}`);
    for (const cue of p.text.match(/\[[^\]]*\]/g) ?? []) if (!/^\[pause(?: [\d.]+s)?\]$/.test(cue)) say(`an unknown bracket ${cue}`);
    const clean = p.text.replace(/\[pause[^\]]*\]/g, " ").replace(/\s+/g, " ").trim(), sentences = clean.split(/(?<=[.?!])\s+/);
    if (!/\[pause[^\]]*\]$/.test(p.text) && i < draft.paragraphs.length - 1) say("doesn't end with a pause");
    for (const piece of p.text.split(/\[pause[^\]]*\]/)) { const n = piece.split(/(?<=[.?!])\s+/).filter((s) => s.trim()).length; if (n > 6) say(`${n} sentences without a pause (at most 6)`); }
    for (const s of sentences) {
      if (words(s) > 32) say(`a sentence of ${words(s)} words: ${s.slice(0, 50)}`);
      if (words(s) > 7) { const key = s.toLowerCase(); if (seen.has(key)) say(`the same sentence as in ${seen.get(key)}: ${s.slice(0, 50)}`); seen.set(key, `${part.id}, paragraph ${p.n}`); }
    }
    for (const [rule, why] of WRONG) { const hit = rule.exec(clean); if (hit) say(`"${hit[0]}": ${why}`); }
    if (words(p.text) < 8) say("fewer than 8 words");
    if (seconds(p.text) > 42) say(`one picture for ${Math.round(seconds(p.text))} seconds: split it`);
    if (p.later && (p.later.match(/\[next\]/g)?.length ?? 0) !== p.presses.length) say("the version for later presses next another number of times");
  }
  total += bad.length;
  const voice = draft.paragraphs.reduce((s, p) => s + seconds(p.text), 0);
  console.log(`${part.id} ${part.slug}: ${draft.paragraphs.reduce((s, p) => s + words(p.text), 0)} words, voice ${clock(voice)}, ${bad.length} warnings`);
  for (const line of bad) console.log(`   - ${line}`);
}
console.log(`${total} warnings`);
process.exit(total ? 1 : 0);

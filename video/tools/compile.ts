// Turns every draft into its folder in video/parts, with its audio.md. Don't edit those by hand.
//   node video/tools/compile.ts        `--check` only says whether they are up to date
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { changed, clock, parts, pick, read, seconds, TITLE, VIDEO, VOICE, words, WPM } from "./lib.ts";
import { STEPS } from "./steps.ts";

const cell = (t: string) => t.replace(/\|/g, "\\|");
const number = (n: number) => n.toLocaleString("en-US");
const MUST_NOT = 'part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement';

/** The shortest opening of a paragraph that is there only once, so a row can never point at two places. */
function quote(text: string, all: string) {
  const list = text.replace(/\[pause[^\]]*\]/g, "\0").split(/\s+/);
  for (let n = 4; n <= list.length; n++) {
    const start = list.slice(0, n).join(" ");
    if (start.includes("\0")) break;
    if (all.split(start).length === 2) return start;
  }
  return list.slice(0, 6).join(" ").replace(/ ?\0.*/, "");
}

export function script(part: (typeof parts)[number]) {
  const draft = read(part), all = draft.paragraphs.map((p) => p.text).join("\n\n"), voice = draft.paragraphs.reduce((s, p) => s + seconds(p.text), 0);
  const before = parts[part.n - 1], next = parts[part.n + 1], i = STEPS.findIndex((s) => s.id === part.step), step = STEPS[i];
  const path = `video/parts/${part.id}-${part.slug}`, made = step ? changed(step.id) : [], later = draft.paragraphs.filter((p) => p.later);
  let at = 0;
  const rows = draft.paragraphs.map((p) => {
    const row = `| ${p.n} | ${clock(at)} | "${cell(quote(p.text, all))}" | ${cell(p.screen)}${p.presses.length ? `. **Right arrow** at ${p.presses.map((w) => `"${cell(w)}"`).join(", ")}` : ""} |`;
    at += seconds(p.text);
    return row;
  });
  return `# ${part.title}: narration

**Part ${part.id}** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** ${part.module} · **Follows:** ${before?.title ?? "-"} · **Leads into:** ${next?.title ?? "-"}
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the \` \`\`\`text \` block below is spoken. Everything else is notes for the edit. Made by \`node video/tools/compile.ts\` from [the draft](../../plan/scripts/${part.slug}.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | ${TITLE}: ${part.id} ${cell(part.title)} |
| Voice | ${VOICE.name} |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About ${clock(voice)} of voice (${number(words(all))} words at ${WPM} a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | ${cell(draft.head.goal!)} |
| Must mention | ${cell(draft.head.mention!)} |
| Must not | ${cell(MUST_NOT)} |
| Generate | Only when asked: \`node video/tools/voice.ts ${part.n}\`. It makes \`${path}/audio.mp3\` |
${step ? `
## What the viewer builds

| | |
| --- | --- |
| Build step | [Step ${i + 1}. ${step.title}](../../build.md#step-${i + 1}), with all the code |
| New lines | ${made.length ? `${number(made.reduce((s, f) => s + f.added, 0))} in ${made.length} files` : "None"} |
| Files | ${made.map((f) => `\`${f.file}\` (${f.isNew ? "new" : `+${f.added}`})`).join(" · ") || "-"} |
| Copied | ${(step.copy ?? []).map((f) => `\`${f.replace("sneaker-drop/", "")}\``).join(" · ") || "Nothing"} |
| Commands | ${(step.run ?? []).map((c) => `\`${c}\``).join(" · ") || "None"} |
| Checkpoint | ${cell(step.works)} |
` : ""}
## Narration

\`\`\`text
${all}
\`\`\`
${later.length ? `
## When the times are measured

These paragraphs wait for numbers from [the results](../../../sneaker-drop/RESULTS.md). Write each number in words in the draft, in place of the paragraph above, and compile again. If a result says "too close to call", don't name a winner.

| # | Say this then |
| --- | --- |
${later.map((p) => `| ${p.n} | ${cell(p.later!)} |`).join("\n")}
` : ""}
## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
${rows.join("\n")}

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
${draft.facts.map(([claim, source]) => `| ${cell(claim)} | ${cell(source)} |`).join("\n")}
`;
}

if (import.meta.main) {
  const check = process.argv.includes("--check");
  let old = 0;
  for (const part of pick()) {
    const file = join(part.dir, "audio.md"), text = script(part);
    if (existsSync(file) && readFileSync(file, "utf8") === text) continue;
    old++;
    if (check) console.log(`${relative(VIDEO, file)} is old`);
    else { mkdirSync(part.dir, { recursive: true }); writeFileSync(file, text); console.log(`wrote ${relative(VIDEO, file)}`); }
  }
  console.log(check ? (old ? "Run node video/tools/compile.ts" : "every script is up to date") : `${parts.length} parts, ${old} written`);
  process.exit(check && old ? 1 : 0);
}

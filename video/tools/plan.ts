// Measures every part and writes the plan of the video, video/audio.md.
//   node video/tools/plan.ts        `--check` only says whether it is up to date
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { clock, parts, read, seconds, VIDEO, VOICE, words, WPM } from "./lib.ts";

const number = (n: number) => n.toLocaleString("en-US");
const rows = parts.map((part) => {
  const { paragraphs, head } = read(part);
  return { part, goal: head.goal!, words: paragraphs.reduce((s, p) => s + words(p.text), 0), voice: paragraphs.reduce((s, p) => s + seconds(p.text), 0), run: paragraphs.findLast((p) => p.kind === "RUN"), later: paragraphs.filter((p) => p.later) };
});
type Row = (typeof rows)[number];
const sum = (list: Row[], key: "words" | "voice") => list.reduce((s, r) => s + r[key], 0);
const link = ({ part }: Row) => `[${part.title}](parts/${part.id}-${part.slug}/audio.md)`;
const all = sum(rows, "voice"), modules = [...new Set(parts.map((p) => p.module))].map((name) => ({ name, own: rows.filter((r) => r.part.module === name) }));
const KEEPS = ["\"Which one is Next.js?\" stays open until the names come back in part 19", "The store runs after every slice", "The same slices again, so every step is a comparison", "The answer, the reasons, and \"should you switch?\""];
const short = sum(rows.filter((r) => r.part.n === 0 || r.part.n > 14), "voice");

const text = `# Blood vs Next.js: the plan of the video

The plan behind every script. It is not narrated. The tables are measured from the scripts: \`node video/tools/plan.ts\` writes this file again.

| Field | Value |
| --- | --- |
| Working title | Blood vs Next.js: I Built the Same App Twice |
| Shape | One video: an intro with every result, both stores built from an empty folder, then the reasons. ${parts.length} parts, each in its own folder |
| Voice | ${VOICE.name} |
| Language | English |
| The app | Hundred, the sneaker drop store in [sneaker-drop/](../sneaker-drop/README.md), as it is now |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Never said | That one store is faster, before the times are measured. That Blood is ready for production |

## How long it is

| | |
| --- | --- |
| Words | ${number(sum(rows, "words"))} |
| **Voice (every \`audio.mp3\` together)** | **${Math.round(all / 60)} min** at ${WPM} words a minute, with the pauses |
| Video | Longer than the voice, because typing, builds and demos come on top |
| A shorter cut | The intro and parts 15 to 22: ${Math.round(short / 60)} min of voice. Sentences that point back to the build need a change |

The speed comes from four finished recordings of the same voice. The first recorded part gives the real number.

## The modules

| Module | Parts | Words | Voice | Share | What keeps people watching |
| --- | --- | --- | --- | --- | --- |
${modules.map(({ name, own }, i) => `| ${name} | ${own[0]!.part.id}${own.length > 1 ? ` to ${own.at(-1)!.part.id}` : ""} | ${number(sum(own, "words"))} | ${clock(sum(own, "voice"))} | ${Math.round((sum(own, "voice") / all) * 100)}% | ${KEEPS[i]} |`).join("\n")}

## The parts

| # | Part | What it is for | Checkpoint | Words | Starts at | Voice |
| --- | --- | --- | --- | --- | --- | --- |
${rows.map((r, i) => `| ${r.part.id} | ${link(r)} | ${r.goal} | ${r.run ? r.run.screen.replace("**Checkpoint.** ", "") : "-"} | ${r.words} | ${clock(sum(rows.slice(0, i), "voice"))} | ${clock(r.voice)} |`).join("\n")}

## Before you record

1. **The five times are not measured yet.** The scripts say so openly. Once [the results](../sneaker-drop/RESULTS.md) have them, ${rows.filter((r) => r.later.length).map(link).join(", ")} need new words, which wait in their own section there. Those parts then have to be recorded again.
2. Put the code where viewers can get it. The text says it is "in the project", and the first build step copies files from it.
3. Record the build in a new, empty folder, with [build.md](build.md) next to it. Your finished copy stays as it is.
4. For the scenes with the stage, follow [the scene plan](plan/scenes.md#before-you-record).

## How a part is made

1. **The draft**, \`plan/scripts/<slug>.txt\`. The rules are in [plan/brief.md](plan/brief.md).
2. **The check**, \`node video/tools/check.ts 5\`. Every file of the build step is named, and every rule of the voice is kept.
3. **The script**, \`node video/tools/compile.ts\`. It writes \`parts/05-…/audio.md\`: the brief for Voice Studio, the narration, the picture for every paragraph, and a source for every claim.
4. **The voice**, \`node video/tools/voice.ts 5\`. Only the \`text\` block is spoken. It becomes \`audio.mp3\` in the same folder. It runs on this Mac, and sends nothing out.
5. **The picture**, timed to that voice.

## What is in this folder

| Path | What it is |
| --- | --- |
| \`audio.md\` | This plan |
| \`parts/NN-name/audio.md\` | The script of one part. \`audio.mp3\` comes beside it, and isn't in git |
| [build.md](build.md) | The build for viewers: 14 steps from an empty folder, with all the code. \`node video/tools/guide.ts\` makes it from the real files |
| [plan/brief.md](plan/brief.md) | How a part is written, and how the voice says each name |
| [plan/scenes.md](plan/scenes.md) | The 12 scenes of \`/video\` and \`/notes\`. The stage reads this file |
| \`plan/outline.ts\`, \`plan/scripts/\` | The order of the parts, and their drafts |
| \`tools/\` | The checker, the compiler, the recorder, and \`follow.ts\`, which follows the whole build in an empty folder and compares the result |
| \`dist/\` | The voice tool and its reports. Not in git |

On 1 January 2027, \`follow.ts\` ended with exactly the files of this repo: 24 in Blood and 26 in Next.js.
`;
const file = join(VIDEO, "audio.md");
if (process.argv.includes("--check")) { const same = readFileSync(file, "utf8") === text; console.log(same ? "the plan is up to date" : "Run node video/tools/plan.ts"); process.exit(same ? 0 : 1); }
writeFileSync(file, text);
console.log(`audio.md: ${parts.length} parts, ${clock(all)} of voice`);

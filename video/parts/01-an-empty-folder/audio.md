# The tools and an empty folder: narration

**Part 01** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Blood · **Follows:** Intro · **Leads into:** Packages, and who may do what
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/an-empty-folder.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 01 The tools and an empty folder |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 1:31 of voice (277 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Have the four tools, and an empty folder that holds the shared design and the shared data |
| Must mention | a Mac with an Apple chip · Blood, Node, Tailwind, the linker · exactly this version of Blood · the shared design and data are copied · three tables · unsold never goes below zero |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 1`. It makes `video/parts/01-an-empty-folder/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 1. An empty folder, the tools and the design](../../build.md#step-1), with all the code |
| New lines | None |
| Files | - |
| Copied | `shared/theme.css` · `shared/fonts/archivo.woff2` · `shared/fonts/archivo-narrow.woff2` · `shared/schema.sql` · `shared/seed.sql` · `shared/store.css` · `shared/shoes/switchback.svg` · `shared/shoes/paperboy.svg` · `shared/shoes/nightbus.svg` · `shared/shoes/lowtide.svg` |
| Commands | None |
| Checkpoint | Two folders with the design and the data. Both stores use them, so they can't drift apart. |

## Narration

```text
You need a Mac with an Apple chip, and four tools. The first is Blood itself. Then Node, version twenty-six, for the Next J S store later. [pause] The Tailwind program comes as one file, because Blood has no N P M. And the last one is a small linker, which turns our code into one Web Assembly file. If you have Rust, you already have it. [pause]

One thing about Blood. Install exactly the version at the end of this line. This language changes fast, and its makers promise nothing about older code yet. [pause]

Now make an empty folder. In it, we need two things that are the same for both stores, and the first one is the design. It's one file with the colors, the fonts and the sizes, and another one with the boxes of the wall. [pause] The second one is the data. That's the tables, and a file that fills them with four shoes. [pause]

Don't type these. Copy them from the project. They aren't Blood, and they aren't Next J S, and that's the point. Both stores read the same files, so neither of them can look better by accident. [pause]

Take ten seconds for the tables, because everything depends on them. There are only three. Drops, those are the shoes. Then stock, with one row for each size. It says how many we made, and how many are unsold. And orders, with the number of the pair. [pause]

And look at this line in the stock table. Unsold can never go below zero. That's our last safety net. Even if our code has a mistake, the database will refuse to sell a pair that isn't there. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "You need a Mac" | Four tools land on an empty desk, one after the other: Blood, Node.js 26, Tailwind, a linker |
| 2 | 0:22 | "One thing about Blood." | Terminal: `curl -fsSL https://blood-lang.org/install.sh \| sh -s -- --version 0.0.28`. Then `blood --version` prints 0.0.28 |
| 3 | 0:31 | "Now make an empty" | An empty folder. Two things fall into it: a palette and a small table |
| 4 | 0:51 | "Don't type these. Copy" | The folder in the middle. Two lines go from it, one to each store |
| 5 | 1:03 | "Take ten seconds for" | VS Code: `shared/schema.sql`. The three tables |
| 6 | 1:19 | "And look at this" | VS Code: `shared/schema.sql`. The check on the column "unsold" |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| The installer takes an exact version | `--version VER` in https://blood-lang.org/install.sh, read 1 January 2027 |
| What a follower needs | sneaker-drop/README.md, "What you need" |
| Blood promises nothing about older code before 1.0 | README.md of github.com/anomalyco/blood at v0.0.28 |
| Unsold can't go below zero | shared/schema.sql: CHECK (unsold >= 0 AND unsold <= made) |

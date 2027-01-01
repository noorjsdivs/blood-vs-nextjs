# Next.js, the project: narration

**Part 09** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Next.js · **Follows:** Blood, hot reload, by hand · **Leads into:** Next.js, the home page
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/next-project.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 09 Next.js, the project |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 1:00 of voice (179 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Set up the Next.js project the way an experienced developer would |
| Must mention | no extra libraries · three packages for the app · exact versions · the standalone folder · the same headers |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 9`. It makes `video/parts/09-next-project/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 9. Next.js: the project](../../build.md#step-9), with all the code |
| New lines | 89 in 5 files |
| Files | `next/package.json` (new) · `next/tsconfig.json` (new) · `next/next.config.ts` (new) · `next/postcss.config.mjs` (new) · `next/.gitignore` (new) |
| Copied | `next/package-lock.json` |
| Commands | `npm ci` |
| Checkpoint | The packages are installed in the same versions. |

## Narration

```text
Now the same store in Next J S, the way an experienced Next J S developer would write it. No extra libraries, and no tricks to make it look bad. [pause]

This is Next J S sixteen, and we have three packages for the app. Next, React, and React for the browser. Everything else is types and Tailwind. And there's no database package, because S Q Lite is now a part of Node itself. [pause] The versions are exact, with no little arrow in front. So you get what I got. [pause]

In the config, one line matters most, and that's the word standalone. It makes a folder with only what the server needs. That's the fair version to compare. Without it, we'd have to count every package that we installed. [pause]

The other lines tell Next J S where our shared design is, and add two headers, the same ones that the Blood store sends. The smaller files are for Type Script, for Tailwind, and for Git. [pause]

Then we install. This command takes exactly what's in the lock file, and nothing newer. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "Now the same store" | The empty place on the right. The five slices appear in it, still grey |
| 2 | 0:10 | "This is Next J" | VS Code: `next/package.json`. The dependencies |
| 3 | 0:30 | "In the config, one" | VS Code: `next/next.config.ts`. The line "standalone" |
| 4 | 0:42 | "The other lines tell" | VS Code: `next/next.config.ts`, `next/tsconfig.json`, `next/postcss.config.mjs`, `next/.gitignore`. Page by page |
| 5 | 0:54 | "Then we install. This" | Terminal: `npm ci`. The packages are installed |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| Next.js 16.5.3, and three packages for the app, in exact versions | next/package.json |
| SQLite is part of Node | nodejs.org/api/sqlite.html, used in next/lib/db.ts as `node:sqlite` |
| The same headers as in Blood | next/next.config.ts and blood/server/main.blood |

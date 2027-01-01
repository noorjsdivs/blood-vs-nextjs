# Are they really the same?: narration

**Part 15** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** What we measured, and why · **Follows:** Next.js, the pages that never change · **Leads into:** The same job, side by side
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/really-the-same.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 15 Are they really the same? |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 0:35 of voice (104 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Trust the numbers, because both stores really do the same |
| Must mention | one set of tests for both · pictures of every page · four pixels |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 15`. It makes `video/parts/15-really-the-same/audio.mp3` |

## Narration

```text
Two stores, and both are done. Before we compare any number, we have to check that they really do the same. Otherwise, the numbers mean nothing. [pause]

One set of tests runs against both. It buys, it fights over the last pair, and it loses the connection. It uses only the keyboard, and it switches Java Script off. Both stores have to pass every one of them, and they do. [pause]

And then, pictures. Every page, in eight window sizes, dark and light, compared with the design, pixel by pixel. That's two hundred and forty pictures for each store, and the biggest difference was four pixels. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "Two stores, and both" | Two finished stores next to each other |
| 2 | 0:09 | "One set of tests" | Terminal: `sneaker-drop/tests/run.sh`. The same tests run against Blood and against Next.js, and all pass |
| 3 | 0:23 | "And then, pictures. Every" | A picture of each page lies on top of the design, and four pixels light up |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| One set of tests runs against both | sneaker-drop/tests/api.spec.ts and pages.spec.ts |
| 240 pictures each, 4 pixels at most | docs/ch12.md |

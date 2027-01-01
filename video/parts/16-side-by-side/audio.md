# The same job, side by side: narration

**Part 16** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** What we measured, and why · **Follows:** Are they really the same? · **Leads into:** What the browser downloads
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/side-by-side.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 16 The same job, side by side |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 0:42 of voice (123 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Compare the three pieces of code that matter, and say who gave us more |
| Must mention | selling a pair · keeping the stock live · telling a thousand windows · what Blood gave us · what Next.js gave us |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 16`. It makes `video/parts/16-side-by-side/audio.mp3` |

## Narration

```text
Before the numbers, one more look at the code. These are the three pieces that matter, next to each other. First, selling a pair. [pause] You can read both sides now. The bright lines are the ones that protect the last pair. [pause]

Next, keeping the stock live in the browser. In React, it's an effect, and some state. In Blood, it's one more case in the list of things that can happen. [pause]

And then, telling a thousand windows. Blood had the hub and the ticker ready, and in Next J S, we wrote the room and the heartbeat ourselves. [pause]

So Blood gave us more for live updates. Next J S gave us more for everything around it, the addresses, hot reload, and the build. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "Before the numbers, one" | **Scene 5** in `/notes`. Blood is on the left, TypeScript on the right. **Right arrow** at "You can read both" |
| 2 | 0:14 | "Next, keeping the stock" | **Scene 5** in `/notes`. The browser's side of the live connection. **Right arrow** at "Next, keeping the stock", "In React, it's an" |
| 3 | 0:24 | "And then, telling a" | **Scene 5** in `/notes`. The server's side of the live connection. **Right arrow** at "And then, telling a", "Blood had the hub" |
| 4 | 0:34 | "So Blood gave us" | Two scales. On Blood's side lies "live", on the other side lie "addresses", "hot reload" and "build" |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| The lines on screen | stage/video.ts finds them in the real files, and tests/video.spec.ts checks them |

# Next.js, live in every window: narration

**Part 13** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Next.js · **Follows:** Next.js, selling a pair · **Leads into:** Next.js, the pages that never change
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/next-live.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 13 Next.js, live in every window |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 2:08 of voice (381 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Write the live connection that Blood had ready, and know its three traps |
| Must mention | nothing is ready for this · rooms · a mark and a heartbeat · global again, and now it matters · a window that stopped reading · compression holds messages back · the hook · connecting again |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 13`. It makes `video/parts/13-next-live/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 13. Next.js: live in every window](../../build.md#step-13), with all the code |
| New lines | 174 in 8 files |
| Files | `next/lib/db.ts` (+18) · `next/app/drops/[slug]/use-stock.ts` (+52) · `next/app/drops/[slug]/wall.tsx` (+6) · `next/app/drops/[slug]/page.tsx` (+2) · `next/app/api/drops/[slug]/buy/route.ts` (+2) · `next/lib/live.ts` (new) · `next/app/api/drops/[slug]/live/route.ts` (new) · `next/app/api/drops/[slug]/restock/route.ts` (new) |
| Copied | Nothing |
| Commands | `HUNDRED_KEY=demo npm run dev` |
| Checkpoint | A sale takes a box away in every open window, and restocking works. |

## Narration

```text
Now, the live connection. Next J S has nothing ready for this, so we write it ourselves. It's about sixty lines, and it's the hardest file on this side. [pause]

We have the same idea. A sale leaves a mark, and every fifty milliseconds, one message goes to everybody. For each shoe, we keep a room, and a room is a set of open windows. [pause] When somebody connects, they join the room. When they leave, we take them out. And when the room is empty, we stop its heartbeat. [pause]

And here is that word again, global. This time, it's not about development. Next J S bundles each route on its own. The route that sells a pair, and the route that holds the windows, are two different bundles. [pause]

With a normal variable, each of them could have its own list. You'd sell a pair, and nobody would hear about it. So the list has to live in a place that both of them share. [pause]

We also have to think about a window that stopped reading, for example a laptop that went to sleep. If we keep sending, the messages pile up in memory. So after a while, we drop it. It connects again later, and gets the current stock. [pause]

The live route is short, but look at this header. It says, don't change this on the way. Without it, Next J S compresses the stream, and it holds the messages back to do that. Your live page would arrive in lumps. [pause]

In the browser, we finish our own hook. An effect opens the connection, and closes it when you leave the page. When a message comes in, we take it over. And we ignore anything that is older than what we already show. [pause]

The browser connects again by itself, but not after an error from the server. So that part is ours. And this is the announcement for screen readers, every ten seconds at most, the same as in Blood. [pause]

Then there's restocking, with the same secret key. And in the route that sells a pair, one new line leaves the mark. [pause]

So we start it with the key, and we open two windows again, one next to the other. [pause]

I buy on the left. And the box falls on the right. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "Now, the live connection." | An empty place where Blood had its hub and its ticker |
| 2 | 0:10 | "We have the same" | VS Code: `next/lib/live.ts`. The rooms and the heartbeat |
| 3 | 0:29 | "And here is that" | Two boxes, "sells a pair" and "holds the windows". Each has its own list, and the sale never reaches the windows |
| 4 | 0:42 | "With a normal variable," | VS Code: `next/lib/live.ts`. The line with `globalThis` |
| 5 | 0:54 | "We also have to" | VS Code: `next/lib/live.ts`. The limit for a window that is too slow |
| 6 | 1:09 | "The live route is" | VS Code: `next/app/api/drops/[slug]/live/route.ts`. The header "no-transform" |
| 7 | 1:22 | "In the browser, we" | VS Code: `next/app/drops/[slug]/use-stock.ts`. The effect, and the check of the version |
| 8 | 1:36 | "The browser connects again" | VS Code: `next/app/drops/[slug]/use-stock.ts`, `next/app/drops/[slug]/wall.tsx`, `next/app/drops/[slug]/page.tsx`. Connecting again, and the announcement |
| 9 | 1:48 | "Then there's restocking, with" | VS Code: `next/app/api/drops/[slug]/restock/route.ts`, `next/app/api/drops/[slug]/buy/route.ts`, `next/lib/db.ts`. The restock route, and the mark after a sale |
| 10 | 1:56 | "So we start it" | Terminal: `HUNDRED_KEY=demo npm run dev`. Ready, with the address |
| 11 | 2:03 | "I buy on the" | **Checkpoint.** Two windows. Buy in the left one. The box falls in the right one |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| About 60 lines, one message every 50 ms, rooms that close, and a limit for slow windows | next/lib/live.ts |
| Each route is bundled on its own | next/lib/live.ts, and DIARY.md |
| Compression holds events back | next/app/api/drops/[slug]/live/route.ts |
| At most one announcement every ten seconds | next/app/drops/[slug]/use-stock.ts |

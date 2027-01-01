# The rush, with the names: narration

**Part 19** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** What we measured, and why · **Follows:** The same page on a slow connection · **Leads into:** A day of working with it
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/the-rush.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 19 The rush, with the names |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 1:38 of voice (293 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Answer the question from the start, run the rush with names, and explain the memory |
| Must mention | Blood is left, Next.js is right · nobody got pair one hundred and one · the memory · no garbage collector · a plain Node server needs a good part of it |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 19`. It makes `video/parts/19-the-rush/audio.mp3` |

## Narration

```text
And now, the answer. Blood is on the left. Next J S is on the right. Did you pick the right side? [pause 1.2s]

A thousand shoppers arrive in each store, and now they all want to buy. You know what happens inside. Every sale goes through that one line of S Q L, and leaves a mark. And the heartbeat tells everybody. [pause]

Here is every pair, in the order they sold. One to a hundred, in both stores. Nobody got pair one hundred and one, and nothing was sold twice. For a real store, that matters more than any speed. [pause]

So, what did it cost? With a thousand open windows, Blood's server uses about ten megabytes of memory. Next J S uses two hundred and one. [pause]

Until other people see a sale, it takes thirty-five milliseconds in Blood, and thirty-nine in Next J S. That's too close to call, because most of it is our own heartbeat. [pause] But in one second, Blood answers twenty-seven thousand orders, and Next J S seven thousand seven hundred. That's three and a half times as many. [pause]

Back to the memory. Why is it so different? Blood's server is one compiled program, and it has no garbage collector. That's a helper that runs next to your code, and looks for memory that nobody needs anymore. Blood settles that while it compiles. [pause] So everything that you see fits in ten megabytes. [pause]

Next J S runs inside Node. So I also tested a plain Node server, without Next J S. For the same thousand connections, that alone needs fifty-four. [pause] The rest is Next J S and our store. So a good part of it is the price of a whole Java Script engine, and you'd pay that with any Node framework. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "And now, the answer." | **Scene 8** in `/notes`. The names appear over the stores |
| 2 | 0:08 | "A thousand shoppers arrive" | **Scene 8** in `/notes`. Press **Send in 1,000 shoppers** |
| 3 | 0:21 | "Here is every pair," | **Scene 8** in `/notes`. The rush is over. Press **Every pair** |
| 4 | 0:34 | "So, what did it" | **Scene 8** in `/notes`. The memory of both servers. **Right arrow** at "So, what did it", "With a thousand open" |
| 5 | 0:43 | "Until other people see" | **Scene 8** in `/notes`. The delay and the orders per second.. **Right arrow** at "Until other people see", "But in one second," |
| 6 | 1:01 | "Back to the memory." | **Scene 8** in `/notes`. Blood's memory, taken apart. **Right arrow** at "Back to the memory.", "Blood's server is one" |
| 7 | 1:19 | "Next J S runs" | **Scene 8** in `/notes`. The memory of Next.js, taken apart. **Right arrow** at "Next J S runs", "The rest is Next" |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| 9.5 and 200.9 MB with 1,000 connections, and 54.2 MB for a plain Node.js server | RESULTS.md, sections 2 and 5 |
| 35 and 39 ms with 1,000 connections, 27,085 and 7,746 orders per second | RESULTS.md, section 6 |
| Nobody gets pair 101 | tests/stage.spec.ts: 1,000 shoppers, and nothing is oversold |
| Blood has no garbage collector | README.md of github.com/anomalyco/blood at v0.0.28 |

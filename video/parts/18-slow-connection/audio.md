# The same page on a slow connection: narration

**Part 18** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** What we measured, and why · **Follows:** What the browser downloads · **Leads into:** The rush, with the names
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/slow-connection.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 18 The same page on a slow connection |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 0:47 of voice (140 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | See what the size of the code means on a slow phone connection |
| Must mention | the names are hidden again · both show the real stock first · the wait is for the live part · one win for each |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 18`. It makes `video/parts/18-slow-connection/audio.mp3` |

## Narration

```text
What does that mean on a bad connection? The names are hidden again, so you can still change your guess. [pause]

Look closely. Both of them show the real stock before any of our code has run, because the server sends a finished page. What we wait for is the moment when it goes live. [pause]

On a slow mobile connection, a hundred kilobytes take about half a second. So here, the size of the code really counts. [pause]

So here are the real times, with one store at a time. Until you see the page, it takes one point four seconds in Blood, and one point three in Next J S. That's a small win for Next J S. [pause] And until it's live, two seconds against two point nine. That one goes to Blood, and it's the code that makes the difference. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "What does that mean" | **Scene 7** in `/notes`. The names are hidden. Press **Try slow 4G** |
| 2 | 0:07 | "Look closely. Both of" | **Scene 7** in `/notes`. Both stores show the stock, and both are still waiting to go live |
| 3 | 0:19 | "On a slow mobile" | **Scene 7** in `/notes`. Both are live now |
| 4 | 0:26 | "So here are the" | **Scene 7** in `/notes`. The measured times. **Right arrow** at "So here are the", "So here are the", "And until it's live," |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| The page shows the stock before the code runs | tests/pages.spec.ts, the test without JavaScript |
| 100 kB take about half a second | The slow 4G setting of the stage and the tests: 1.6 Mbit/s, sneaker-drop/stage/slow.ts |
| Visible after 1,406 and 1,336 ms, live after 2,040 and 2,898 ms | RESULTS.md, section 6 |

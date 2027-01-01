# What the browser downloads: narration

**Part 17** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** What we measured, and why · **Follows:** The same job, side by side · **Leads into:** The same page on a slow connection
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/downloads.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 17 What the browser downloads |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 1:02 of voice (184 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Know what the browser downloads in each store, and what it is made of |
| Must mention | the text page · the product page · what's inside · React is most of it · be fair, the next pages share it |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 17`. It makes `video/parts/17-downloads/audio.mp3` |

## Narration

```text
Now the numbers, and this time with the reasons. First, the page with only text. [pause] Next J S sends one hundred and forty kilobytes of Java Script. Blood sends zero. And with fonts and styles, it's two hundred and twelve against sixty-six. [pause]

On the product page, Blood needs code too. There, it's eighty-five kilobytes against one hundred and forty-two and a half. And for the whole page, one hundred and fifty-two against two hundred and sixteen. [pause]

So what's in there? Blood sends seventy kilobytes of Web Assembly. That's our wall and the framework in one file. And about fifteen of Java Script, to start it. [pause]

In Next J S, React is seventy-two. Next J S itself, with our theme button, is sixty-eight. And the wall that we wrote is two. [pause] You pay for the tools, and hardly anything for your own code. [pause]

But let's be fair here. In Next J S, you pay that once, and the next pages share most of it. In Blood, every interactive part brings its own file. In a big app with many of them, this can look different. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "Now the numbers, and" | **Scene 6** in `/notes`. The page with only text. **Right arrow** at "Next J S sends", "And with fonts and" |
| 2 | 0:14 | "On the product page," | **Scene 6** in `/notes`. The product page. **Right arrow** at "On the product page,", "There, it's eighty-five kilobytes", "And for the whole" |
| 3 | 0:26 | "So what's in there?" | **Scene 6** in `/notes`. Blood's code, taken apart. **Right arrow** at "So what's in there?", "Blood sends seventy kilobytes" |
| 4 | 0:36 | "In Next J S, React" | **Scene 6** in `/notes`. The code of Next.js, taken apart. **Right arrow** at "In Next J S," |
| 5 | 0:49 | "But let's be fair" | **Scene 6** in `/notes`. The fair reading. **Right arrow** at "But let's be fair" |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| 140.4 and 0 kB, 212.1 and 65.6 kB, 85.0 and 142.5 kB, 152.0 and 216.3 kB | RESULTS.md, section 1 |
| 70.4 kB of WebAssembly and 14.6 kB of JavaScript in Blood | RESULTS.md, section 1 |
| React 72.2 kB, Next.js and the theme button 68.2 kB, our wall 2.1 kB | RESULTS.md, section 5 |

# Intro: narration

**Part 00** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** The intro · **Follows:** - · **Leads into:** The tools and an empty folder
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/intro.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 00 Intro |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 4:30 of voice (787 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Show both stores selling out and every result first, then say what Blood is, the rules, and how to build along |
| Must mention | a thousand people and a hundred pairs · why Blood is a topic · which side is Next.js · every result · what Blood is · the four rules · the five slices · the last part has the numbers |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 0`. It makes `video/parts/00-intro/audio.mp3` |

## Narration

```text
A thousand people want these shoes. And there are only a hundred pairs. [pause]

Two stores, the same shoe, and the same moment. Watch the boxes. Every box is one real pair. [pause]

And gone. In both stores, every pair is sold. [pause]

One of these stores is built with Next J S. The other one is written in Blood, a programming language that was only days old when I started. [pause]

Blood comes from the team behind Open Code, the open source coding agent. It came out on the twenty-second of December. Ten days later, it had more than thirty-three thousand stars on Git Hub. [pause] That's a lot of attention for something so young. So I wanted to know what's really in it. [pause]

With a thousand people connected, one of these two servers needs about ten megabytes of memory. The other one needs two hundred and one. [pause]

So pick a side now. Left or right, which one is Next J S? I'll show you when we run this again, with the names on. [pause 1.2s]

Today we build both of them, from an empty folder, and you can build along. But first, I'll show you how it ends. [pause]

So, here are the results, all of them. The code your browser downloads for the product page is eighty-five kilobytes in Blood, and one hundred and forty-two and a half in Next J S. [pause] On a page that is only text, Next J S sends one hundred and forty kilobytes of Java Script. Blood sends zero. [pause]

Memory with a thousand visitors, ten megabytes against two hundred and one. The folder you put on a server, seven megabytes against thirty-four and a half. [pause] And lines of code. Here, Next J S wins. It needs nine hundred and four, and Blood needs one thousand one hundred and seven. [pause]

The last five are times, and they're empty on purpose. My Mac was too busy to measure them fairly, and I won't show you a number that I don't trust. [pause]

Those are the numbers. But a number without a reason doesn't help you much. So we'll build both stores, and you'll see where each of these lines comes from. [pause]

If you like it when things are measured, and not only claimed, subscribe to React B D. It helps me to make more videos like this one. [pause]

So, what is Blood? It's a programming language, and it comes with its own web framework. The server is one program, and Node isn't needed next to it. The interactive parts run in the browser as Web Assembly. [pause]

Why would anybody make a new language now? Its creator, Kit Langton, wrote a lot of code together with A I agents. And then, building and testing became the slow part. He says that this new way of working needs new languages. [pause]

And it's version zero point zero point twenty-eight. Two newer ones came out within two days. So please don't move your company to it tonight. [pause]

To make this fair, I set four rules. One. The same design, the same database, and the same tests. [pause] Two. In the Blood version, we write no Java Script. The framework brings a little of its own, and I count that too. [pause]

Three. I built both with an A I called Claude. So this compares two tools, and my typing speed doesn't matter. [pause] And four. If Next J S wins something, I'll say it. [pause]

This is the store that we build. It's called Hundred. There's a home page with four shoes, and a product page where every box is one pair, and a column is one size. [pause] You pick a size, you buy, and you get a number. Pair one of a hundred. And everybody else sees your box disappear. [pause]

We build it in the same five slices, twice. First the home page, straight from the database. Then the wall of boxes. Then buying, and that's where two people fight over the last pair. [pause] Then the live connection. And at the end, the pages that never change. [pause]

After every slice, the store runs, and you can open it in your browser. So you always know that you're on the right way. [pause]

All the code is in one document, step by step. I'll explain every part of it, but I'll speed up the typing. If you get lost, open the step with the same name, and compare. [pause]

At the end, your files are the same as mine, line by line. I have a script that starts in an empty folder, follows every step, builds it, and compares. So I know that the steps work. [pause]

If you only want the numbers and the reasons, jump to the end, where we measure. Everybody else, open a terminal, and let's build. [pause]
```

## When the times are measured

These paragraphs wait for numbers from [the results](../../../sneaker-drop/RESULTS.md). Write each number in words in the draft, in place of the paragraph above, and compile again. If a result says "too close to call", don't name a winner.

| # | Say this then |
| --- | --- |
| 11 | [next] Until the stock is live on a slow connection, [LOAD-LIVE, Blood] against [LOAD-LIVE, Next.js]. [next] Until others see a sale, [DELAY, Blood] against [DELAY, Next.js]. [pause] [next] Orders in one second, [ORDERS, Blood] against [ORDERS, Next.js]. [next] From saving a file to seeing it, [RELOAD, Blood] against [RELOAD, Next.js]. [next] And a clean build, [BUILD, Blood] against [BUILD, Next.js]. [pause] |

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "A thousand people want" | **Scene 1** in `/notes`. The names are hidden. Press **Send in 1,000 shoppers**. The video starts when the first boxes disappear. No logo and no greeting before it |
| 2 | 0:05 | "Two stores, the same" | **Scene 1** in `/notes`. Both walls, boxes falling |
| 3 | 0:12 | "And gone. In both" | **Scene 1** in `/notes`. Both stores are empty. Cut the wait if it is longer than a breath |
| 4 | 0:16 | "One of these stores" | The two stores, still without names. Under one of them stands "Next.js", under the other "Blood", and nobody knows which |
| 5 | 0:26 | "Blood comes from the" | The page https://github.com/anomalyco/blood. The name, then the star counter |
| 6 | 0:43 | "With a thousand people" | Two memory bars without names. One stays tiny, the other grows across the screen: 10 MB and 201 MB |
| 7 | 0:51 | "So pick a side" | **Scene 1** in `/notes`. "Store A" and "Store B" next to each other |
| 8 | 1:01 | "Today we build both" | An empty folder opens, and both stores grow out of it |
| 9 | 1:09 | "So, here are the" | **Scene 11** in `/notes`. The full table. Each press shows one line. **Right arrow** at "The code your browser", "On a page that" |
| 10 | 1:27 | "Memory with a thousand" | **Scene 11** in `/notes`. The lines for memory, the server folder and the lines of code. **Right arrow** at "Memory with a thousand", "The folder you put", "And lines of code." |
| 11 | 1:44 | "The last five are" | **Scene 11** in `/notes`. The five lines for times. Without valid measurements they say "Not measured yet". **Right arrow** at "The last five are", "The last five are", "The last five are", "The last five are", "The last five are" |
| 12 | 1:54 | "Those are the numbers." | One number from the table comes forward, and a question mark stands next to it |
| 13 | 2:04 | "If you like it" | The ReactBD card. Subscribe is pressed as it is said |
| 14 | 2:14 | "So, what is Blood?" | **Scene 2** in `/notes`. The title, then a line with each press. **Right arrow** at "The server is one", "The interactive parts run" |
| 15 | 2:26 | "Why would anybody make" | A person and a few small robots work on the same code. They all wait in front of a slow machine, and then a new machine rolls in |
| 16 | 2:40 | "And it's version zero" | **Scene 2** in `/notes`. The version number. **Right arrow** at "And it's version zero" |
| 17 | 2:49 | "To make this fair," | **Scene 2** in `/notes`. The first two rules. **Right arrow** at "To make this fair,", "One. The same design,", "Two. In the Blood" |
| 18 | 3:03 | "Three. I built both" | **Scene 2** in `/notes`. The last two rules. **Right arrow** at "Three. I built both", "And four. If Next" |
| 19 | 3:15 | "This is the store" | The finished store. The home page, then a product page. A size is picked, a pair is bought, and "Pair 1 of 100 is yours" appears |
| 20 | 3:33 | "We build it in" | Five slices appear one after the other: home, wall, buying, live, last pages. Then the same five again, under them |
| 21 | 3:49 | "After every slice, the" | The five slices light up, and a browser window opens after each one |
| 22 | 3:58 | "All the code is" | The page with the build steps scrolls by, and stops at one of them |
| 23 | 4:09 | "At the end, your" | Terminal: `node video/tools/follow.ts ~/hundred`. Every step says ok, and the last lines say that the files are exactly the real ones |
| 24 | 4:22 | "If you only want" | The video's timeline, with the last part lit |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| With 1,000 live connections, Blood needs 9.7 MB and Next.js 201.3 MB | RESULTS.md, section 2 |
| Code on the product page is 85.0 kB and 142.5 kB, and JavaScript on the text page is 0 kB and 140.4 kB | RESULTS.md, section 1 |
| The deploy folder is 6.9 MB and 34.5 MB | RESULTS.md, section 3 |
| 904 lines in Next.js and 1,107 in Blood | RESULTS.md, section 4 |
| The five times are not measured | RESULTS.md, section 6 |
| Blood is made by Anomaly, the company behind OpenCode, and Kit Langton created it because building and testing got slow when working with AI agents | theneuron.ai, "OpenCode's Creators Just Launched Blood", 29 December 2026, read 1 January 2027. The project belongs to github.com/anomalyco, like opencode |
| First release on 22 December 2026 (v0.0.19), 33,705 stars on 1 January 2027 | github.com/anomalyco/blood, read through the GitHub API. **Look again before filming** |
| 0.0.28 came out on 30 December 2026, and 0.0.29 and 0.0.30 within two days | github.com/anomalyco/blood/releases |
| The steps end in exactly the real files | `node video/tools/follow.ts`, run on 1 January 2027: 24 of 24 Blood files and 26 of 26 Next.js files |

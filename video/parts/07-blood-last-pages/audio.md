# Blood, the pages that never change: narration

**Part 07** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Blood · **Follows:** Blood, live in every window · **Leads into:** Blood, hot reload, by hand
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/blood-last-pages.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 07 Blood, the pages that never change |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 0:54 of voice (155 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Add the two pages that never change in the browser, and see that they send no JavaScript |
| Must mention | every pair in order · how it works · both are static · zero kilobytes |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 7`. It makes `video/parts/07-blood-last-pages/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 7. Blood: every pair, and how it works](../../build.md#step-7), with all the code |
| New lines | 135 in 3 files |
| Files | `blood/server/db.blood` (+10) · `blood/server/pages.blood` (+115) · `blood/server/main.blood` (+10) |
| Copied | Nothing |
| Commands | `./build.sh` · `HUNDRED_KEY=demo ./dist/hundred` |
| Checkpoint | All pages are there. Two of them never change in the browser, and send 0 kB of JavaScript. |

## Narration

```text
Two pages are still missing, and they're easy, because we have everything that we need. [pause]

The first one shows every pair, in the order they sold. It asks the database for all orders, and draws a hundred cells. The lime one is yours. [pause]

The second one is called how it works. It explains a drop in four steps, and answers a few questions. It's only text, and it never changes. In the server, each of them gets its number and its address. [pause]

Remember this page. It's the one from the table, with the zero. Both of these pages say static, so they send no script at all. [pause]

So let's build it and start it, and then we look at what the browser really gets. [pause]

There's H T M L, C S S and fonts. And zero kilobytes of Java Script. Keep that in mind for when we build the same page in Next J S. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "Two pages are still" | The store's plan with two empty places in it |
| 2 | 0:06 | "The first one shows" | VS Code: `blood/server/pages.blood`, `blood/server/db.blood`. `record_page` and the query for it |
| 3 | 0:15 | "The second one is" | VS Code: `blood/server/pages.blood`, `blood/server/main.blood`. `about_page` and the two new addresses |
| 4 | 0:28 | "Remember this page. It's" | The results table, with the line "0 kB" lit |
| 5 | 0:37 | "So let's build it" | Terminal: `./build.sh && HUNDRED_KEY=demo ./dist/hundred`. The build, then the address of the server |
| 6 | 0:43 | "There's H T M" | **Checkpoint.** Open both pages, then the Network tab on "How it works". HTML, CSS, fonts, and 0 kB of JavaScript |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| Both pages send no script | `follow.ts`: neither page holds "<script" |
| 0 kB of JavaScript on the text page | RESULTS.md, section 1 |

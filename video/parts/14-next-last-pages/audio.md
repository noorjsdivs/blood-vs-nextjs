# Next.js, the pages that never change: narration

**Part 14** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Next.js · **Follows:** Next.js, live in every window · **Leads into:** Are they really the same?
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/next-last-pages.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 14 Next.js, the pages that never change |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 1:07 of voice (201 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Finish the store, and find the hundred and forty kilobytes on a page that only has text |
| Must mention | what we learned about Next.js · two folders and two files · no client code · made ahead of time · still JavaScript · React, the router and the theme button |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 14`. It makes `video/parts/14-next-last-pages/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 14. Next.js: every pair, and how it works](../../build.md#step-14), with all the code |
| New lines | 153 in 3 files |
| Files | `next/lib/db.ts` (+3) · `next/app/drops/[slug]/record/page.tsx` (new) · `next/app/about/page.tsx` (new) |
| Copied | Nothing |
| Commands | `npm run build` · `HUNDRED_KEY=demo npm start` |
| Checkpoint | All pages are there, in a production build. The Next.js store is finished. |

## Narration

```text
The last two pages. Every pair in the order they sold, and how it works. That's two folders, two files, and one more question to the database. [pause] In both of them, nothing says use client, and there is no state. They're as simple as a page can be. [pause]

Now the production build. And look at this list. Next J S tells you which pages it made ahead of time. How it works is one of them. It's finished H T M L, and the server only has to hand it over. [pause]

So, open the network tab. The page is static, we wrote no client code for it, and still, there is Java Script. React, the router, and our theme button. One hundred and forty kilobytes, for a page that only has text. [pause]

That's the line from the table. Now you've built it yourself, and you know where it comes from. [pause]

So, what did we learn on this side? Your folders are your addresses, hot reload is there from the first minute, and most files are short. [pause] But React always comes along, even to a page that never moves. And for the live updates, we had to write the hard part ourselves. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "The last two pages." | VS Code: `next/app/drops/[slug]/record/page.tsx`, `next/app/about/page.tsx`, `next/lib/db.ts`. The two pages, and one more query |
| 2 | 0:16 | "Now the production build." | Terminal: `npm run build`. The list of routes. "/about" is marked as static |
| 3 | 0:30 | "So, open the network" | **Checkpoint.** HUNDRED_KEY=demo npm start, then "How it works" with the Network tab, filtered on JavaScript. 140 kB of JavaScript |
| 4 | 0:44 | "That's the line from" | The line "0 kB and 140 kB" in the results table, now with the page behind it |
| 5 | 0:50 | "So, what did we" | Three short lines appear: "folders are addresses", "hot reload is there", "JavaScript always comes along" |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| The page is made ahead of time | the list of routes that `npm run build` prints |
| 140.4 kB of JavaScript on that page | RESULTS.md, section 1 |
| What it is made of | RESULTS.md, section 5 |

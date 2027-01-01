# Next.js, the wall: narration

**Part 11** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Next.js · **Follows:** Next.js, the home page · **Leads into:** Next.js, selling a pair
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/next-wall.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 11 Next.js, the wall |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 1:25 of voice (252 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Build the same wall as a React client component, and keep the browser's part small |
| Must mention | two small helpers · use client · you can find each part's partner · one file for four shoes · keep the client part small |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 11`. It makes `video/parts/11-next-wall/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 11. Next.js: the wall, in the browser](../../build.md#step-11), with all the code |
| New lines | 289 in 6 files |
| Files | `next/lib/db.ts` (+32) · `next/lib/http.ts` (new) · `next/lib/visit.ts` (new) · `next/app/drops/[slug]/use-stock.ts` (new) · `next/app/drops/[slug]/wall.tsx` (new) · `next/app/drops/[slug]/page.tsx` (new) |
| Copied | Nothing |
| Commands | `npm run dev` |
| Checkpoint | The product page shows 100 boxes, and a picked size turns lime. |

## Narration

```text
Slice two is the wall, and first we need two small helpers. One checks what comes from outside, like a size or a shopper number. The other one loads the drop for this visitor. [pause] It remembers its answer for one request, because the page title and the page both need it, and we don't want to ask the database twice. [pause]

Now the wall. At the top, it says use client. From here on, the code goes to the browser. And React goes with it. [pause]

You know everything in here. There's a state for the size that you picked. There's a loop for the sizes, and in it, one box for each pair. And there's a radio button in every column. [pause]

The same classes, the same words, the same form. If you put this next to the Blood file, you can point at each part, and find its partner. [pause]

The page itself is a server component. The folder's name has square brackets, so one file serves all four shoes. It draws the shoe on the left, and gives the wall its first stock. [pause]

The story of the shoe and the size guide are down here. They're on the server side too. So that text is not part of the browser's code. [pause] If you take one habit from this video, take this one. Keep the part that says use client as small as you can. [pause]

And there is our wall. I pick a size, and it turns lime. It's the same picture as before. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "Slice two is the" | VS Code: `next/lib/http.ts`, `next/lib/visit.ts`. Both files |
| 2 | 0:20 | "Now the wall. At" | VS Code: `next/app/drops/[slug]/wall.tsx`. The first line |
| 3 | 0:28 | "You know everything in" | VS Code: `next/app/drops/[slug]/wall.tsx`, `next/app/drops/[slug]/use-stock.ts`. The state and the two loops |
| 4 | 0:40 | "The same classes, the" | The Blood file and the React file next to each other. Lines connect each part with its partner |
| 5 | 0:50 | "The page itself is" | VS Code: `next/app/drops/[slug]/page.tsx`, `next/lib/db.ts`. The page, and the new queries |
| 6 | 1:01 | "The story of the" | VS Code: `next/app/drops/[slug]/page.tsx`. The story and the size guide |
| 7 | 1:18 | "And there is our" | **Checkpoint.** Open the Switchback page and pick a size. The column turns lime |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| The visit is loaded once for each request | next/lib/visit.ts, `cache` |
| Both walls look the same | docs/ch12.md: 240 pictures for each store, 4 pixels at most |

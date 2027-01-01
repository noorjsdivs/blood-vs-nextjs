# Next.js, the home page: narration

**Part 10** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Next.js · **Follows:** Next.js, the project · **Leads into:** Next.js, the wall
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/next-home.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 10 Next.js, the home page |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 1:57 of voice (343 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Build the same home page, and see what Next.js does for you |
| Must mention | the same SQL · one connection for all reloads · server only · the theme script and why · the first client component · the file is the address · wait for the request · hot reload is free |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 10`. It makes `video/parts/10-next-home/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 10. Next.js: the database, the layout and the home page](../../build.md#step-10), with all the code |
| New lines | 234 in 8 files |
| Files | `next/lib/db.ts` (new) · `next/lib/stock.ts` (new) · `next/app/globals.css` (new) · `next/components/shoe.tsx` (new) · `next/components/theme-button.tsx` (new) · `next/app/layout.tsx` (new) · `next/app/page.tsx` (new) · `next/app/not-found.tsx` (new) |
| Copied | Nothing |
| Commands | `npm run dev` |
| Checkpoint | The same home page. Hot reload is there from the first minute. |

## Narration

```text
It's the same first slice. Four shoes come from the database, and go onto a page. [pause]

Here is the database file. The query is the same S Q L, word for word. We open the file, create the tables if they're missing, and prepare our questions once, so they're fast later. [pause]

Look at this word, global. During development, Next J S loads our files again and again. Without this line, each time would open a new connection to the database. Remember it, because it comes back, and then it's more serious. [pause]

And the first import says server only. If somebody uses this file in browser code by mistake, the build stops. In Blood, the empty list of capabilities did that job. [pause]

The layout is what shell was in Blood. Header, footer, and the page in between. The small files next to it draw a shoe, load the shared styles, and hold a few words about the stock. [pause]

There's one small script in here, and it runs before the first paint. It reads the theme from the cookie. Why not on the server? [pause] Because then every page would have to be made again for every visitor, and our text page could never be a finished file. That's a decision, and it's the one that I'd make in a real project. [pause]

The theme button is our first client component. In Blood it was a form, and here it changes the page directly. [pause]

And the home page. Look how short this is. The file is called page, it's in the app folder, and that's the address. No numbers, and no list. [pause] The component reads the database directly, because it runs on the server. [pause]

One line is easy to miss. Here we wait for a real request. Without it, Next J S would read the stock once, while it builds, and show that number forever. [pause]

And now we start it. There's nothing to build first, and nothing to set up. [pause]

There are our four shoes. And hot reload is already on. I didn't do anything for it. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "It's the same first" | The same four shoes walk onto the second page |
| 2 | 0:06 | "Here is the database" | VS Code: `next/lib/db.ts`. `open`, the prepared queries and the list of drops |
| 3 | 0:18 | "Look at this word," | VS Code: `next/lib/db.ts`. The line with `globalThis` |
| 4 | 0:31 | "And the first import" | VS Code: `next/lib/db.ts`. The import "server-only" |
| 5 | 0:41 | "The layout is what" | VS Code: `next/app/layout.tsx`, `next/app/globals.css`, `next/components/shoe.tsx`, `next/lib/stock.ts`. The layout, then the small files page by page |
| 6 | 0:53 | "There's one small script" | VS Code: `next/app/layout.tsx`. The small script |
| 7 | 1:13 | "The theme button is" | VS Code: `next/components/theme-button.tsx`. The whole file |
| 8 | 1:21 | "And the home page." | VS Code: `next/app/page.tsx`, `next/app/not-found.tsx`. The whole files |
| 9 | 1:35 | "One line is easy" | VS Code: `next/app/page.tsx`. The line "await connection()" |
| 10 | 1:45 | "And now we start" | Terminal: `npm run dev`. Ready, with the address |
| 11 | 1:51 | "There are our four" | **Checkpoint.** Open 127.0.0.1:4201. The same four shoes as in Blood |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| The query is the same | blood/server/db.blood, `list_drops`, and next/lib/db.ts |
| The connection lives on globalThis | next/lib/db.ts |
| Without waiting for a request, the page would be made at build time | nextjs.org/docs/app/api-reference/functions/connection |

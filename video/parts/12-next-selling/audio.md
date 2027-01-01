# Next.js, selling a pair: narration

**Part 12** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Next.js · **Follows:** Next.js, the wall · **Leads into:** Next.js, live in every window
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/next-selling.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 12 Next.js, selling a pair |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 1:18 of voice (228 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | See that the part that protects the last pair is the same in both stores |
| Must mention | side by side with Blood · let me in first · the same line · it's the database · a file is the address · why not a server action · TypeScript lets me forget one |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 12`. It makes `video/parts/12-next-selling/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 12. Next.js: selling a pair](../../build.md#step-12), with all the code |
| New lines | 111 in 3 files |
| Files | `next/lib/db.ts` (+22) · `next/app/api/drops/[slug]/buy/route.ts` (new) · `next/app/drops/[slug]/pairs/[pair]/page.tsx` (new) |
| Copied | Nothing |
| Commands | `npm run dev` |
| Checkpoint | Buying works, also with JavaScript switched off. |

## Narration

```text
Now we sell a pair. And here they are, side by side, because I want you to see how little is different. [pause]

In S Q Lite, begin immediate means, I'm going to write, so let me in first. It's the same thing that the write transaction did in Blood. We ask the same questions, in the same order. [pause]

And then, the same line. Take one, where unsold is greater than zero. If nothing changed, you're too late. [pause]

So the part that protects the last pair is not Blood, and it's not Next J S. It's the database, and one good line of S Q L. Both stores are equally safe here. [pause]

The address is a file again, in a folder called buy. It reads the form, calls our function, and sends you on to your pair page. [pause]

Maybe you're asking, why not a server action? It would be fine. But I wanted a plain form that behaves the same way in both stores, with and without Java Script. So nobody gets an advantage. [pause]

There is one difference. Type Script also knows every possible answer here. But it lets me forget one, if I'm not careful. In Blood, the compiler made me write them all. [pause]

Size forty-two, and buy. Pair one of a hundred. Then Java Script off, a private window, and again. Pair two, the same as before. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "Now we sell a" | VS Code: `next/lib/db.ts`, `blood/server/db.blood`. `buyPair` next to `buy` |
| 2 | 0:08 | "In S Q Lite," | VS Code: `next/lib/db.ts`. "BEGIN IMMEDIATE" in the helper `transaction` |
| 3 | 0:20 | "And then, the same" | VS Code: `next/lib/db.ts`. The query that takes a pair |
| 4 | 0:27 | "So the part that" | A strong door with the label "database". Both stores stand in front of it |
| 5 | 0:38 | "The address is a" | VS Code: `next/app/api/drops/[slug]/buy/route.ts`, `next/app/drops/[slug]/pairs/[pair]/page.tsx`. Both files |
| 6 | 0:47 | "Maybe you're asking, why" | Two ways lead to the same till: a plain form, and a server action |
| 7 | 0:59 | "There is one difference." | VS Code: `next/app/api/drops/[slug]/buy/route.ts`. The answers |
| 8 | 1:10 | "Size forty-two, and buy." | **Checkpoint.** Buy size 42. Then again in a private window with JavaScript switched off. Pair 1 and pair 2 |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| The same questions and the same line | blood/server/db.blood, `buy`, and next/lib/db.ts, `buyPair` |
| BEGIN IMMEDIATE starts a write right away | sqlite.org/lang_transaction.html, and the source of Blood's SQLite package |
| Buying works without JavaScript | tests/pages.spec.ts, and `follow.ts` |

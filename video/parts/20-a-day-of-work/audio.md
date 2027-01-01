# A day of working with it: narration

**Part 20** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** What we measured, and why · **Follows:** The rush, with the names · **Leads into:** What went wrong
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/a-day-of-work.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 20 A day of working with it |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 0:44 of voice (130 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Say what working in each stack is like, and give Next.js its win |
| Must mention | Next.js wins on lines · why · no times yet · in Blood there's nobody to ask |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 20`. It makes `video/parts/20-a-day-of-work/audio.mp3` |

## Narration

```text
A server isn't the only one who has to live with this code. We do too, and you've seen both sides now. [pause] Here, Next J S wins. It's nine hundred and four lines against one thousand one hundred and seven. You know why. The numbers for every address, the list of them, and those seventy-one lines for hot reload. [pause]

Saving a file and building still have to be measured on a quiet Mac. So you get no number from me yet. [pause]

And then there's the part that I can't put in a table. When you're stuck in Next J S, somebody has had your problem before. You search, and you find an answer. [pause] When you're stuck in Blood, you read the source code of Blood. There's nobody to ask yet. [pause]
```

## When the times are measured

These paragraphs wait for numbers from [the results](../../../sneaker-drop/RESULTS.md). Write each number in words in the draft, in place of the paragraph above, and compile again. If a result says "too close to call", don't name a winner.

| # | Say this then |
| --- | --- |
| 2 | [next] When I save a file, I see the change after [RELOAD, Blood] in Blood, and after [RELOAD, Next.js] in Next J S. [pause] [next] A clean build takes [BUILD, Blood] in Blood, and [BUILD, Next.js] in Next J S. [pause] |

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "A server isn't the" | **Scene 9** in `/notes`. The lines of code. **Right arrow** at "Here, Next J S" |
| 2 | 0:19 | "Saving a file and" | **Scene 9** in `/notes`. Saving a file, and a clean build. Without valid measurements they say "Not measured yet". **Right arrow** at "Saving a file and", "Saving a file and" |
| 3 | 0:27 | "And then there's the" | Two people with the same question. One stands in front of a full library, the other in front of a single open book |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| 904 and 1,107 lines, 71 of them for hot reload | RESULTS.md, section 4 |

# Blood vs Next.js: the plan of the video

The plan behind every script. It is not narrated. The tables are measured from the scripts: `node video/tools/plan.ts` writes this file again.

| Field | Value |
| --- | --- |
| Working title | Blood vs Next.js: I Built the Same App Twice |
| Shape | One video: an intro with every result, both stores built from an empty folder, then the reasons. 23 parts, each in its own folder |
| Voice | Noor – OrbitX natural |
| Language | English |
| The app | Hundred, the sneaker drop store in [sneaker-drop/](../sneaker-drop/README.md), as it is now |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Never said | That one store is faster, before the times are measured. That Blood is ready for production |

## How long it is

| | |
| --- | --- |
| Words | 6,510 |
| **Voice (every `audio.mp3` together)** | **37 min** at 205 words a minute, with the pauses |
| Video | Longer than the voice, because typing, builds and demos come on top |
| A shorter cut | The intro and parts 15 to 22: 12 min of voice. Sentences that point back to the build need a change |

The speed comes from four finished recordings of the same voice. The first recorded part gives the real number.

## The modules

| Module | Parts | Words | Voice | Share | What keeps people watching |
| --- | --- | --- | --- | --- | --- |
| The intro | 00 | 787 | 4:30 | 12% | "Which one is Next.js?" stays open until the names come back in part 19 |
| We build it in Blood | 01 to 08 | 2,810 | 15:45 | 43% | The store runs after every slice |
| We build it in Next.js | 09 to 14 | 1,584 | 8:56 | 24% | The same slices again, so every step is a comparison |
| What we measured, and why | 15 to 22 | 1,329 | 7:29 | 20% | The answer, the reasons, and "should you switch?" |

## The parts

| # | Part | What it is for | Checkpoint | Words | Starts at | Voice |
| --- | --- | --- | --- | --- | --- | --- |
| 00 | [Intro](parts/00-intro/audio.md) | Show both stores selling out and every result first, then say what Blood is, the rules, and how to build along | - | 787 | 0:00 | 4:30 |
| 01 | [The tools and an empty folder](parts/01-an-empty-folder/audio.md) | Have the four tools, and an empty folder that holds the shared design and the shared data | - | 277 | 4:30 | 1:31 |
| 02 | [Packages, and who may do what](parts/02-blood-packages/audio.md) | Understand what a package may do, and write the message that the server and the browser share | - | 274 | 6:01 | 1:31 |
| 03 | [Blood, the home page](parts/03-blood-home/audio.md) | Read four shoes from the database and show them on a page that sends no JavaScript | Open 127.0.0.1:4101, press the theme button, then open the Network tab. Four shoes, both themes, and no JavaScript in the list | 524 | 7:32 | 2:56 |
| 04 | [Blood, the wall](parts/04-blood-wall/audio.md) | Draw a hundred boxes that react when you touch them, without writing JavaScript | Open the Switchback page and pick two sizes. The picked column turns lime, and the mark moves to the second one | 530 | 10:28 | 2:57 |
| 05 | [Blood, selling a pair](parts/05-blood-selling/audio.md) | Sell the last pair to exactly one person, and make it work without JavaScript | Buy size 43. "Pair 1 of 100 is yours" | 391 | 13:25 | 2:13 |
| 06 | [Blood, live in every window](parts/06-blood-live/audio.md) | Take the box away in every open window, with one message for many sales | Two windows. Buy in the left one. The box falls in the right one | 383 | 15:38 | 2:10 |
| 07 | [Blood, the pages that never change](parts/07-blood-last-pages/audio.md) | Add the two pages that never change in the browser, and see that they send no JavaScript | Open both pages, then the Network tab on "How it works". HTML, CSS, fonts, and 0 kB of JavaScript | 155 | 17:47 | 0:54 |
| 08 | [Blood, hot reload, by hand](parts/08-blood-hot-reload/audio.md) | Save a file and see the open page change, and know what that costs in Blood | Change a word in the wall and save. The open page shows the new word | 276 | 18:41 | 1:34 |
| 09 | [Next.js, the project](parts/09-next-project/audio.md) | Set up the Next.js project the way an experienced developer would | - | 179 | 20:15 | 1:00 |
| 10 | [Next.js, the home page](parts/10-next-home/audio.md) | Build the same home page, and see what Next.js does for you | Open 127.0.0.1:4201. The same four shoes as in Blood | 343 | 21:16 | 1:57 |
| 11 | [Next.js, the wall](parts/11-next-wall/audio.md) | Build the same wall as a React client component, and keep the browser's part small | Open the Switchback page and pick a size. The column turns lime | 252 | 23:13 | 1:25 |
| 12 | [Next.js, selling a pair](parts/12-next-selling/audio.md) | See that the part that protects the last pair is the same in both stores | Buy size 42. Then again in a private window with JavaScript switched off. Pair 1 and pair 2 | 228 | 24:38 | 1:18 |
| 13 | [Next.js, live in every window](parts/13-next-live/audio.md) | Write the live connection that Blood had ready, and know its three traps | Two windows. Buy in the left one. The box falls in the right one | 381 | 25:56 | 2:08 |
| 14 | [Next.js, the pages that never change](parts/14-next-last-pages/audio.md) | Finish the store, and find the hundred and forty kilobytes on a page that only has text | HUNDRED_KEY=demo npm start, then "How it works" with the Network tab, filtered on JavaScript. 140 kB of JavaScript | 201 | 28:04 | 1:07 |
| 15 | [Are they really the same?](parts/15-really-the-same/audio.md) | Trust the numbers, because both stores really do the same | - | 104 | 29:11 | 0:35 |
| 16 | [The same job, side by side](parts/16-side-by-side/audio.md) | Compare the three pieces of code that matter, and say who gave us more | - | 123 | 29:46 | 0:42 |
| 17 | [What the browser downloads](parts/17-downloads/audio.md) | Know what the browser downloads in each store, and what it is made of | - | 184 | 30:28 | 1:02 |
| 18 | [The same page on a slow connection](parts/18-slow-connection/audio.md) | See what the size of the code means on a slow phone connection | - | 108 | 31:31 | 0:37 |
| 19 | [The rush, with the names](parts/19-the-rush/audio.md) | Answer the question from the start, run the rush with names, and explain the memory | - | 247 | 32:08 | 1:24 |
| 20 | [A day of working with it](parts/20-a-day-of-work/audio.md) | Say what working in each stack is like, and give Next.js its win | - | 130 | 33:32 | 0:44 |
| 21 | [What went wrong](parts/21-what-went-wrong/audio.md) | Tell four honest mistakes, and make the viewer careful with benchmarks | - | 173 | 34:16 | 0:58 |
| 22 | [So, should you switch?](parts/22-should-you-switch/audio.md) | Give a clear answer, name the limits, and ask for the viewer's guess | - | 260 | 35:14 | 1:27 |

## Before you record

1. **The five times are not measured yet.** The scripts say so openly. Once [the results](../sneaker-drop/RESULTS.md) have them, [Intro](parts/00-intro/audio.md), [The same page on a slow connection](parts/18-slow-connection/audio.md), [The rush, with the names](parts/19-the-rush/audio.md), [A day of working with it](parts/20-a-day-of-work/audio.md) need new words, which wait in their own section there. Those parts then have to be recorded again.
2. Put the code where viewers can get it. The text says it is "in the project", and the first build step copies files from it.
3. Record the build in a new, empty folder, with [build.md](build.md) next to it. Your finished copy stays as it is.
4. For the scenes with the stage, follow [the scene plan](plan/scenes.md#before-you-record).

## How a part is made

1. **The draft**, `plan/scripts/<slug>.txt`. The rules are in [plan/brief.md](plan/brief.md).
2. **The check**, `node video/tools/check.ts 5`. Every file of the build step is named, and every rule of the voice is kept.
3. **The script**, `node video/tools/compile.ts`. It writes `parts/05-…/audio.md`: the brief for Voice Studio, the narration, the picture for every paragraph, and a source for every claim.
4. **The voice**, `node video/tools/voice.ts 5`. Only the `text` block is spoken. It becomes `audio.mp3` in the same folder. It runs on this Mac, and sends nothing out.
5. **The picture**, timed to that voice.

## What is in this folder

| Path | What it is |
| --- | --- |
| `audio.md` | This plan |
| `parts/NN-name/audio.md` | The script of one part. `audio.mp3` comes beside it, and isn't in git |
| [build.md](build.md) | The build for viewers: 14 steps from an empty folder, with all the code. `node video/tools/guide.ts` makes it from the real files |
| [plan/brief.md](plan/brief.md) | How a part is written, and how the voice says each name |
| [plan/scenes.md](plan/scenes.md) | The 12 scenes of `/video` and `/notes`. The stage reads this file |
| `plan/outline.ts`, `plan/scripts/` | The order of the parts, and their drafts |
| `tools/` | The checker, the compiler, the recorder, and `follow.ts`, which follows the whole build in an empty folder and compares the result |
| `dist/` | The voice tool and its reports. Not in git |

On 1 January 2027, `follow.ts` ended with exactly the files of this repo: 24 in Blood and 26 in Next.js.

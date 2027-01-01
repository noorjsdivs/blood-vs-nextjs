# The video: "Blood vs Next.js: I Built the Same App Twice"

Everything for the video is in this folder.

| File | What it is |
|---|---|
| [audio.md](audio.md) | The full spoken text, 26 sections, with what to show on screen |
| [build.md](build.md) | The build for viewers: 14 steps from an empty folder, with all the code |
| [plan.md](plan.md) | The 12 scenes of `/video` and `/notes`. The stage reads this file |
| `speech/` | Only the spoken words, one file per section, ready for a voice tool. Made from audio.md |
| `audio.mp3` | Comes later, made from `speech/` |
| `steps.ts`, `follow.ts`, `guide.ts`, `speech.ts` | The programs behind it, see below |

The side-by-side pictures of the first app stay in [docs/compare/](../docs/compare/), because its test writes them there.

## How the video is built

| Part | Sections | Speaking | Share | What keeps people watching |
|---|---|---|---|---|
| 1. The intro | 1 to 4 | 3:48 | 11% | "Which one is Next.js?" stays open until section 23 |
| 2. Build it in Blood | 5 to 12 | 15:33 | 44% | The store runs after every slice |
| 3. Build it in Next.js | 13 to 18 | 8:50 | 25% | The same slices, so every step is a comparison |
| 4. Results and why | 19 to 26 | 7:32 | 21% | The answer, the reasons, and "should you switch?" |

About 36 minutes of speaking at 150 words a minute. Typing, builds and demos come on top.

The intro, with about this timing:

| Time | What happens |
|---|---|
| 0:00 | 1,000 people, 100 pairs. The boxes are already falling. No logo, no greeting |
| 0:20 | Two stores, one is a language that was only days old |
| 0:30 | 10 MB against 201 MB, without saying which |
| 0:40 | "Pick a side" |
| 0:50 | Every result, line by line |
| 1:39 | What Blood is, and the four rules |
| 2:24 | What we build, and how to follow |

**A shorter video** is already in here: parts 1 and 4, without section 4, take about 10 minutes of speaking. Only the sentences that point back to the build need a change.

## Checked

`follow.ts` starts in an empty folder, follows all steps, builds both stores, buys a pair, listens to the live stock, tries hot reload, and compares the result. On 1 January 2027, all 24 Blood files and all 26 Next.js files were exactly the ones in this repo.

```sh
node video/follow.ts /tmp/hundred-check    # about 3 minutes. Add blood or next for one side
```

After a change in a store or in the text:

```sh
node video/guide.ts     # writes build.md again
node video/speech.ts    # writes speech/ again, and shows the length of each section
```

## Before you record

1. Decide about the five missing times. Without them, the text says openly that they aren't measured.
2. Put the code where viewers can get it. The text says it is "in the project", and step 1 copies files from it.
3. Record the build in a new, empty folder, with [build.md](build.md) next to it. Your finished copy stays as it is.
4. For the scenes with the stage, follow [the plan](plan.md#before-you-record).

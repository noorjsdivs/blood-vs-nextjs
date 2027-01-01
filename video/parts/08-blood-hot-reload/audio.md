# Blood, hot reload, by hand: narration

**Part 08** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Blood · **Follows:** Blood, the pages that never change · **Leads into:** Next.js, the project
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/blood-hot-reload.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 08 Blood, hot reload, by hand |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 1:34 of voice (276 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Save a file and see the open page change, and know what that costs in Blood |
| Must mention | what we learned about Blood · build, restart, reload is no fun · a second door to the browser · a program that watches · seventy-one lines · the mistake with the production door |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 8`. It makes `video/parts/08-blood-hot-reload/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 8. Blood: hot reload](../../build.md#step-8), with all the code |
| New lines | 83 in 6 files |
| Files | `blood/workspace.blood` (+4) · `blood/wasm/dev/package.blood` (new) · `blood/wasm/dev/entry.blood` (new) · `blood/dev/package.blood` (new) · `blood/dev/main.blood` (new) · `blood/dev.sh` (new) |
| Copied | `blood/dev/vendor/blood-dev.js` · `blood/dev/vendor/LICENSE` · `blood/dev/vendor/README.md` |
| Commands | `blood pkg lock` · `./dev.sh` |
| Checkpoint | Saving a file changes the open page. The Blood store is finished. |

## Narration

```text
The store is finished. But I wouldn't want to work like this every day. You change one word, you build, you restart, and you reload the page. [pause]

In Next J S, you never think about hot reload. In Blood, the framework can do it, but you have to set it up. We need a second door to the browser, one that can hand its state over to a newer build. [pause]

We also need a small program that watches our folders, and a script that starts all of that. And the workspace has to allow the watching. [pause] That's seventy-one lines that no visitor will ever see. They're part of the price, so they're in the count. [pause]

And here, I lost some time. I used the small production door for development. Everything compiled, and the page never changed. There was no error. [pause] So if your page doesn't move, check this one word in the second door. It says dispatch, and not the short version for production. [pause]

We have new packages, so we write the lock file one last time. Then we start the watcher, and wait until the store answers. [pause]

I change one word, and I save. And the open page changes too. [pause]

So, what did we learn about Blood? You write down what your code needs, and the compiler checks it. The browser gets a small program only where something moves, and every other page sends no code at all. [pause] And the price is that you do more by hand, like the addresses and hot reload. [pause]

That's the whole Blood store. One server, one wall, and no Java Script from us. Now we do it all again. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "The store is finished." | One word is changed, and then three long steps follow: build, restart, reload |
| 2 | 0:09 | "In Next J S," | A second, bigger door next to the small one. A bag with the state is handed through it |
| 3 | 0:23 | "We also need a" | VS Code: `blood/wasm/dev/package.blood`, `blood/wasm/dev/entry.blood`, `blood/dev/package.blood`, `blood/dev/main.blood`, `blood/dev.sh`, `blood/workspace.blood`. Page by page |
| 4 | 0:39 | "And here, I lost" | VS Code: `blood/wasm/dev/entry.blood`. The word "dispatch" |
| 5 | 0:55 | "We have new packages," | Terminal: `blood pkg lock && ./dev.sh`. The watcher starts, and the address of the store appears |
| 6 | 1:04 | "I change one word," | **Checkpoint.** Change a word in the wall and save. The open page shows the new word |
| 7 | 1:09 | "So, what did we" | Three short lines appear: "say what you need", "send nothing by default", "more by hand" |
| 8 | 1:27 | "That's the whole Blood" | The finished Blood store: one server, one wall. It slides to the left, and an empty place opens on the right |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| 71 lines only for hot reload | RESULTS.md, section 4 |
| The wrong entry gives no error | DIARY.md, "Hot reload rebuilt the code, but the open page didn't change" |
| A saved word shows up in the page | `follow.ts`: "a changed word shows up without starting anything again" |

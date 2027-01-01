# Blood, the wall: narration

**Part 04** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Blood · **Follows:** Blood, the home page · **Leads into:** Blood, selling a pair
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/blood-wall.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 04 Blood, the wall |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 2:57 of voice (530 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Draw a hundred boxes that react when you touch them, without writing JavaScript |
| Must mention | what Web Assembly is · the browser's package may do nothing · props, state, message, draw · radio buttons · the small door to the browser · one transaction for the page · mount · Buy leads nowhere yet |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 4`. It makes `video/parts/04-blood-wall/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 4. Blood: the wall, in the browser](../../build.md#step-4), with all the code |
| New lines | 335 in 11 files |
| Files | `blood/workspace.blood` (+1) · `blood/server/package.blood` (+1) · `blood/server/db.blood` (+40) · `blood/server/pages.blood` (+68) · `blood/server/main.blood` (+32) · `blood/styles.css` (+1) · `blood/build.sh` (+3) · `blood/ui/package.blood` (new) · `blood/ui/wall.blood` (new) · `blood/wasm/wall/package.blood` (new) · `blood/wasm/wall/entry.blood` (new) |
| Copied | Nothing |
| Commands | `blood pkg lock` · `./build.sh` · `./dist/hundred` |
| Checkpoint | The product page shows 100 boxes. Picking a size turns its column lime. Buy has no address yet. |

## Narration

```text
Now the interesting part. A hundred boxes that react when you touch them. And we still write no Java Script. [pause]

For that, we need one idea, and it's called Web Assembly. Your browser can run two kinds of programs. One is Java Script. The other one is a small, finished program that was written in another language. [pause] Every big browser has had this for years. But such a program can't touch the page by itself. So a little Java Script from the framework stands in between, and does that part. [pause]

This gets its own package, called U I. And its list of capabilities is empty again. The code that runs in your visitor's browser can't even ask for a file. [pause] In the workspace and in the server, we only add the new names. [pause]

Let's go through the wall from top to bottom. Props is what the server gives to it, the price, the sizes, and whether this browser already has a pair. State is what the wall remembers. Right now, that's only one thing more, the size that you picked. [pause]

Then comes the message. That's a list of everything that can happen, and at the moment there is one thing. Somebody picks a size. The next function gets this message, and changes the state. And draw turns the state into the page. [pause]

State, message, draw. If you've ever used a reducer in React, you know this already. And the rule is the same. Nothing changes the page behind your back. [pause]

In draw, look at the boxes. There's one loop for the sizes, and one loop for the pairs. If a pair is sold, its box gets a mark, and the C S S lets it disappear. [pause] And each column is really a radio button with a label around it. That's why it works with the keyboard, and that's why the form knows your size without any code. [pause]

This tiny file is the door to the browser. It's one function, and a few lines. From this, Blood makes the Web Assembly file. [pause]

On the server, we add the product page. This function reads the shoe, its sizes and your order in one transaction. Otherwise, somebody could buy a pair between two questions, and the numbers wouldn't agree. [pause]

And this one line puts the wall on the page. It's called mount, and it does two jobs. The server draws the wall right away, as normal H T M L with the real stock. And then the browser loads the Web Assembly, and takes over. [pause]

Two files from before get a little longer. Tailwind has to look into the new folder, too. And the build script now makes the Web Assembly file, next to the server. [pause]

We have a new package, so first we write the lock file again. Then we build and start, as before. [pause]

Open a shoe, and there are a hundred boxes. I pick forty-three, and the column turns lime. I pick forty-one, and it moves. That was our Blood code, running in the browser. [pause]

If you press buy now, you get a page that says not found. We have a button, but nobody is listening. So let's fix that. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "Now the interesting part." | A wall of a hundred boxes. A finger touches one column, and it lights up |
| 2 | 0:07 | "For that, we need" | A browser with two doors. Through one comes JavaScript, through the other a small, closed box called WebAssembly. A small helper carries its wishes to the page |
| 3 | 0:30 | "This gets its own" | VS Code: `blood/ui/package.blood`, `blood/workspace.blood`, `blood/server/package.blood`. The empty list of capabilities, and the new names in the other two files |
| 4 | 0:45 | "Let's go through the" | VS Code: `blood/ui/wall.blood`. `Props` and `State` |
| 5 | 1:00 | "Then comes the message." | VS Code: `blood/ui/wall.blood`. `Msg`, `on` and `draw` |
| 6 | 1:14 | "State, message, draw. If" | Three words in a circle: state, message, draw. An arrow runs around them |
| 7 | 1:23 | "In draw, look at" | VS Code: `blood/ui/wall.blood`. The two loops and the radio button in `draw` |
| 8 | 1:45 | "This tiny file is" | VS Code: `blood/wasm/wall/package.blood`, `blood/wasm/wall/entry.blood`. The whole files |
| 9 | 1:53 | "On the server, we" | VS Code: `blood/server/db.blood`. `load_drop` |
| 10 | 2:05 | "And this one line" | VS Code: `blood/server/pages.blood`, `blood/server/main.blood`. The new page, its address, and the line with "mount" |
| 11 | 2:20 | "Two files from before" | VS Code: `blood/styles.css`, `blood/build.sh`. The new lines only |
| 12 | 2:30 | "We have a new" | Terminal: `blood pkg lock && ./build.sh && ./dist/hundred`. The build also makes wall.wasm now |
| 13 | 2:38 | "Open a shoe, and" | **Checkpoint.** Open the Switchback page and pick two sizes. The picked column turns lime, and the mark moves to the second one |
| 14 | 2:48 | "If you press buy" | The product page. Buy is pressed, and the page says "not found" |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| WebAssembly runs in all big browsers and has no direct access to the page | developer.mozilla.org/docs/WebAssembly, and webassembly.org |
| The ui package may do nothing | blood/ui/package.blood, `caps` |
| The server draws the wall with the real stock | tests/pages.spec.ts, "you can buy, see your pair, and come back to it", without JavaScript |
| Buy has no address yet in this step | video/tools/steps.ts, b-wall |

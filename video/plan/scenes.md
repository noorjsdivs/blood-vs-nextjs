# Video plan: "Blood vs Next.js: I Built the Same App Twice"

**The video is now a build-along.** Its spoken text is in `video/parts`, and [the plan](../audio.md) shows the order. This file describes the 12 scenes of `/video` and `/notes`, which the intro and the last parts use. Read in this order, they are still a complete short version of about 12½ minutes, without the build. The times below belong to that short version.

For React and Next.js developers.

**The idea in one line:** the same store twice, 1,000 shoppers at the same moment, and true numbers, whoever they favour.

- **Every number below is measured**, unless it is a gap like **[LOAD]**. Gaps are times that still need a quiet Mac. They are all listed in [Gaps to fill](#gaps-to-fill).
- **The scenes are built.** Open `/video` on the stage, and its notes in a second window. [Before you record](#before-you-record) says how.
- "Say" holds suggested lines, not a full script. Change them to your own words.
- Numbers come from [the store's results](../../sneaker-drop/RESULTS.md). LiveVote numbers come from [its own results](../../RESULTS.md) and are marked.

## The scenes at a glance

| # | Time | Scene | On screen |
|---|---|---|---|
| 1 | 0:00 | 1,000 people, 100 pairs | The rush, names hidden |
| 2 | 0:35 | What is Blood, and the rules | You, then a short list |
| 3 | 1:30 | Warm-up: the same voting app twice | LiveVote, side by side |
| 4 | 2:15 | The real test: a sneaker drop | One store, buying by hand |
| 5 | 3:10 | The same job in code | Editor, two files next to each other |
| 6 | 5:10 | What the browser downloads | Network tab |
| 7 | 6:20 | The same page on slow 4G | The stage |
| 8 | 7:10 | The rush, with the names | The stage |
| 9 | 8:30 | A day of working with it | Editor and terminal |
| 10 | 9:40 | What went wrong | Diary, short clips |
| 11 | 10:50 | The full table | Results table |
| 12 | 11:35 | So, should you switch? | You, until about 12:30 |

## Scene by scene

### 1. 1,000 people, 100 pairs (0:00 to 0:35)

**Show:** the stage with the names hidden: "Store A" and "Store B". Press **Send in 1,000 shoppers**. Boxes disappear in both stores until both say "All 100 are gone."

**Say:** "A hundred pairs of shoes. A thousand people. Two stores that look the same. One is Next.js. The other is written in a language that was only days old when I started. Which one is which?"

**Why it works:** the question stays open until scene 8.

### 2. What is Blood, and the rules (0:35 to 1:30)

**Show:** you, then four rules on screen.

**Say:**
- "Blood is a new programming language with its own web framework. The server is one program. The interactive parts run in the browser as WebAssembly."
- "My rules: same design, same database tables, same tests. And no JavaScript written by us on the Blood side."
- "I built both with Claude, an AI. So this compares two tools, not my typing speed."
- "I don't care who wins. If Next.js wins something, I'll say it."

**Careful:** say "no JavaScript **written by us**". Blood's framework does send a little JavaScript of its own on the live page.

### 3. Warm-up: the same voting app twice (1:30 to 2:15)

**Show:** [the two poll pages next to each other](../../docs/compare/poll-1440-dark.png), then one vote moving the bars in a second window.

**Say:** "First a small one: live polls. Same page, built twice. On the poll page, Blood sends 88 kB of code and Next.js sends 145." *(LiveVote, compressed)*

Then: "But polls are easy. Nobody fights over a poll."

**Don't** quote any LiveVote times. They were measured on a busy Mac.

### 4. The real test: a sneaker drop (2:15 to 3:10)

**Show:** one store. Pick size 43, buy it, and see "Pair 1 of 100 is yours". Then turn JavaScript off and buy in the other store.

**Say:**
- "Every box on this wall is one real pair. When somebody buys it, it disappears for everybody."
- "The hard part is the last pair. If two people press Buy at the same moment, only one may get it."
- "And it has to work before the code has loaded. Buying is a plain form in both."

### 5. The same job in code (3:10 to 5:10)

Three short comparisons, Blood left and Next.js right. Highlight only the lines named here.

| Show | Blood | Next.js | Point to make |
|---|---|---|---|
| Selling the last pair | [db.blood, 111 to 127](../../sneaker-drop/blood/server/db.blood) | [db.ts, 86 to 100](../../sneaker-drop/next/lib/db.ts) | Almost the same. The important part is one line of SQL: `AND unsold > 0` |
| The live wall | [wall.blood, 69 to 94](../../sneaker-drop/blood/ui/wall.blood) | [use-stock.ts, 17 to 44](../../sneaker-drop/next/app/drops/%5Bslug%5D/use-stock.ts) | Blood: every event goes through one `match`. React: state and effects |
| Telling 1,000 windows | [pulse.blood, 60 to 80](../../sneaker-drop/blood/server/pulse.blood) | [live.ts, 9 to 45](../../sneaker-drop/next/lib/live.ts) | Blood has a live hub and a ticker built in. In Next.js we wrote them ourselves |

**Say:**
- "If you can read TypeScript, you can read this. It looks a bit like Rust, and the idea of the live part is close to a reducer."
- "Look at `needs` and `fails` in Blood. The function says that it needs a database and that it can fail. The compiler checks that."
- "In Next.js the list of open windows has to live on `globalThis`, because every route is bundled on its own. That one surprises people."

### 6. What the browser downloads (5:10 to 6:20)

**Show:** the "How it works" page in both stores, with the Network tab open and the cache off. Then the product page.

| On screen | Blood | Next.js |
|---|---|---|
| JavaScript on the static page | **0 kB** | **140.4 kB** |
| Code on the product page | 85.0 kB | 142.5 kB |
| Whole product page | 152.0 kB | 216.3 kB |

**Say:**
- "This page never changes. Next.js still sends 140 kB of JavaScript. Blood sends none."
- "On the live page the gap is smaller, because Blood needs 70 kB of WebAssembly and 15 kB of framework JavaScript."
- **Why:** "Look inside the 142. React is 72, Next.js itself 68, and our live wall is only 2. You pay for the tools, not for the page."
- "To be fair: most of the Next.js part is a fixed cost that the next pages share. In Blood, every interactive part brings its own file. In a big app this can look different."

**Careful:** the Network tab counts headers too, so its numbers are slightly different. Put the table's numbers on screen.

### 7. The same page on slow 4G (6:20 to 7:10)

**Show:** the stage, with the names still hidden, then press **Try slow 4G**.

**Say:** "Both pages show the real stock before any code runs. What we wait for is the moment the stock goes live."

Then the measured times: **[LOAD-VISIBLE]** and **[LOAD-LIVE]**.

**Careful:** the seconds on the stage are only for showing. Put the numbers from the table on screen.

### 8. The rush, with the names (7:10 to 8:30)

**Show:** the full stage, now with the names and all readings. Press **Send in 1,000 shoppers**. During the rush, try to buy a pair yourself. Afterwards press **Every pair**: both stores list all 100, in the order they sold.

**Say:**
- First the answer to scene 1: "Blood is on the left, Next.js is on the right."
- "Both sold exactly 100 pairs. Nobody got pair 101. That matters more than any speed number."
- "Now look at memory. With 1,000 open windows, Blood uses 10 MB. Next.js uses 201."
- **Why:** "Blood's server is one program in machine code. Next.js runs inside Node.js. And Node.js alone, without Next.js, needs 54 MB for these 1,000 connections. So not all of it is Next.js."
- Then the times: **[DELAY]** and **[ORDERS]**.

**Careful:** the delay includes a wait of up to 50 ms that we chose for both stores. Say it, or people will think both are slow.

### 9. A day of working with it (8:30 to 9:40)

This is the scene where Next.js can shine. Give it real time.

**Show:** change one word in the wall in both editors and save. Then run both builds.

**Say:**
- "Next.js needed less code: 904 lines, and Blood 1,107. 71 of Blood's lines only set up hot reload."
- **Why:** "In Next.js, a folder is an address. In Blood I wrote every address by hand."
- "Saving a file: **[RELOAD]**. Building for production: **[BUILD]**."
- "And when I'm stuck in Next.js, I find an answer in seconds. For Blood there is the source code."

### 10. What went wrong (9:40 to 10:50)

Short and honest, about 15 seconds each. All of them are in [the diary](../../DIARY.md).

| Side | What happened |
|---|---|
| Blood | The button said "Buy for ${s.drop.price}". Our mistake: in Blood, `$$` is one dollar sign. The compiler gave no warning, the browser tests found it |
| Blood | Hot reload rebuilt the code, but the page didn't change, and there was no error. Our mistake: we used the entry meant for production. It cost about 6 minutes |
| Next.js | In the voting app: vote, leave, press Back. The old page came back from memory. The obvious fix then broke another case |
| Both | My first measurements were worthless. The Mac was busy, and the same store was almost five times slower from one try to the next |

**Say about the last one:** "If a benchmark video doesn't tell you what else was running, be careful."

### 11. The full table (10:50 to 11:35)

**Show:** the table, one line at a time. Mark the better side in each line.

| | Blood | Next.js | Better |
|---|---|---|---|
| Code on the product page | 85.0 kB | 142.5 kB | Blood |
| JavaScript on a static page | 0 kB | 140.4 kB | Blood |
| Memory with 1,000 visitors | 9.7 MB | 201.3 MB | Blood |
| Deploy folder | 6.9 MB | 34.5 MB, plus Node.js | Blood |
| Lines of code | 1,107 | 904 | Next.js |
| Stock goes live on slow 4G | **[LOAD-LIVE]** | **[LOAD-LIVE]** | |
| Delay with 1,000 visitors | **[DELAY]** | **[DELAY]** | |
| Orders per second | **[ORDERS]** | **[ORDERS]** | |
| Saving a file | **[RELOAD]** | **[RELOAD]** | |
| Clean build | **[BUILD]** | **[BUILD]** | |

**Say about the deploy folder:** "19 MB of the Next.js one is an image library this store never uses."

### 12. So, should you switch? (11:35 to 12:30)

**Say:**
- "For a product your job depends on: stay with Next.js. It has years of fixes, libraries and people who know it."
- "For a small live tool, or to see where the web could go: try Blood for an evening."
- "What I take with me: a static page doesn't need 140 kB of JavaScript. That's worth thinking about in Next.js too."

**End with a question:** "Did you guess the right store at the start? Tell me which side you picked."

**Careful:** this ending doesn't depend on the missing times. If they surprise us, change the second line, not the first.

## Gaps to fill

The timed tests start by themselves when the Mac is quiet. Then these come from [RESULTS.md, section 6](../../sneaker-drop/RESULTS.md).

| Gap | What goes in | Scenes |
|---|---|---|
| **[LOAD-VISIBLE]** | When the product page is visible on slow 4G | 7 |
| **[LOAD-LIVE]** | When the stock goes live on slow 4G | 7, 11 |
| **[DELAY]** | From an order until another window shows it, with 1,000 connections | 8, 11 |
| **[ORDERS]** | Orders answered per second | 8, 11 |
| **[RELOAD]** | From saving the wall to seeing the change | 9, 11 |
| **[BUILD]** | Clean production build | 9, 11 |

How to say each one, so the sentence is true in every case:

| If the table says | Say |
|---|---|
| One side is better | "X wins here: … against …" |
| Too close to call | "No real difference. My runs overlap, so I won't name a winner" |
| Not yet | Leave the line out. Don't use the number from the stage |

## Don't say

- **"Blood is faster"** without naming what. Say what was measured: download, memory, delay.
- **"Blood has no JavaScript."** The live page has 15 kB from the framework.
- **"Next.js needs 201 MB."** Say "in this store, with 1,000 open windows".
- **"Production ready"** about Blood. Nothing here tests that.
- **"Next.js loses visitors."** It happened only while the Mac had no free processor time, and we haven't measured it on a quiet one.
- **Any number read off the stage.** Both stores share one Mac there.

Say once, clearly: one small store, one Mac, localhost, only Chrome.

## Before you record

1. Close everything else. A busy Mac makes both stores stutter, and Next.js can lose visitors then. If the stage says "Connections failed", don't use that take.
2. Start the stage:
   ```sh
   node sneaker-drop/stage/stage.ts
   ```
3. Open `http://127.0.0.1:4400/video` and press **F** for full screen. Record this window. 1920×1080 looks best, and it also fits 1280×720.
4. Open `http://127.0.0.1:4400/notes` in a second window of the same browser, on another screen. It shows what to say, and a clock to compare with the planned times.
   **Right arrow** or **Next** shows the next step in both windows, and **left arrow** goes back. After a click inside a store, press Next in the notes, because the store has the keyboard then.
   In the video window, 1 to 9 jump to a scene, and 0 to scene 10. Scenes with a store in them start with a full shelf.
5. Use the dark theme in the stores. Do one full rush as a warm-up.
6. Record the rush three times. It takes about 30 seconds, and the shelf is empty after about 9 seconds of buying.
7. For the Network tab in scene 6, start the stores on their own. [The store's README](../../sneaker-drop/README.md) has the commands.

**Memory on the stage:** it counts like Activity Monitor and like the results table, but it shows one live moment. In test runs Blood showed 4 to 8 MB and Next.js up to 255 MB. Next.js goes above the table's 201.3 MB, because the stage sends in many more orders. Say the table's numbers out loud.

**To explain something live:** press **What is happening?** on the stage, or click a reading's name. A window shows one sale in four steps, or why a number differs. It stays away while the names are hidden. `http://127.0.0.1:4400/results` has all results with their reasons on one page, for the end of the video or the description.

**What fills itself in:** the numbers, the code and the notes in `/video` come from the results, the stores and this plan. Reload the page after a change. A time without a valid result says "Not measured yet".

## Extra clips worth recording

- Turn JavaScript off and buy a pair, in both stores.
- Stop a store during the live view. The page says "Reconnecting. Stock may be out of date." Start it again and it catches up by itself.
- Activity Monitor next to the rush.
- The phone layout at 390 px, for a Short: 1,000 shoppers, 100 pairs, vertical.

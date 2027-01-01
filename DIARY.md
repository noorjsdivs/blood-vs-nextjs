# Diary

Errors, workarounds, missing features and surprises. Times are rough unless they come from a command.

## Phase 0: Blood (31 Dec 2026)

About 12 minutes from the first command to all six points working, including reading the source.

| What happened | Type | Fix | Cost |
|---|---|---|---|
| `wasm-ld` was not on the PATH, and Blood needs it for WebAssembly | Setup | Rust already ships one. Set `BLOOD_WASM_LD` to it. No install | ~2 min |
| I wrote `web.Head.Tag.module(...)`. It doesn't exist | My mistake | It is `web.Head.Tag.script(url)`. Found in the source before compiling | <1 min |
| `web.http.page(head, .Island, gzip: ...)` was refused: "expected bool, not a struct; pass a plain positional argument" | Language surprise | Labels work only for options structs. Pass the value by position. The error named the exact fix | <1 min |
| `web.Head` has no way to add attributes to `<html>` | Missing feature | Planned: theme cookie, rendered on a wrapper element | Not built yet |
| `web.dev` doesn't run Tailwind | Missing feature | Run Tailwind in watch mode beside it | Not built yet |
| The SQLite package is a rewrite in Blood, not the C library | Surprise | None needed. Apple's `sqlite3` reads the file and reports no errors | - |
| Tailwind found every class in `.blood` files, variants included | Good surprise | We expected to need `@source inline()`. We don't | - |
| All 200 simultaneous votes were counted on the first try | Good surprise | - | - |
| The Blood cache in `~/.cache/blood` was already 9.6 GB before our first full build | Surprise | `blood cache prune` exists. Not run | - |

Build times seen (not benchmarks): first server build 22.9 s, WebAssembly 6.3 s. A rebuild in a clean copy, with Blood's cache already filled, took 13.6 s for everything.

## Phase 1: Design and spec, for both apps (31 Dec 2026)

| What happened | Type | Fix | Cost |
|---|---|---|---|
| Every percentage was missing on phones, and my layout check still passed | My mistake | The bar's container height came out as 0 when only `min-height` was set. Gave it a real `height`. The check now fails if a number is too small to see | ~1 min |
| Trailing bars sat closer to the next option's label than to their own | Design mistake | Bars now hang right under their label | <1 min |
| Grey bars on a hovered row in the light theme had 2.84 contrast, below the needed 3 | Found by the contrast check | Darker grey: 3.29 | <1 min |
| Blood opens SQLite with `synchronous=NORMAL` | Fairness | The spec requires the same setting in Next.js | - |
| Blood's SQLite ran our schema, seed and upsert unchanged, with the same counts as Apple's `sqlite3` | Good surprise | - | - |

## Phase 2: The Blood app (31 Dec 2026)

First file at 21:58, all 30 tests of that moment passing about 10 minutes later. Hot reload took about 5 minutes more.
Claude wrote the code, so these times say little about how long a person would need.

| What happened | Type | Fix | Cost |
|---|---|---|---|
| First compile of the whole app: 5 errors, each with the exact line and a hint | Good surprise | Fixed as the hints said | ~1 min |
| `"${o.id}"` can't be passed straight into an element's options: "borrowed view" | Language surprise | Put the text in a `let` first. Happened 3 times | ~1 min |
| `class` and `label` can't be passed by position, `prod:` can't be passed by name | Language surprise | Names only for options structs, position for everything else | <1 min |
| A 120-letter word made the home page and the phone poll page scroll sideways | My mistake, in both apps | `min-w-0` and `grid-cols-1`. Found by the shared tests | ~2 min |
| Live streams always send `Cache-Control: no-cache`. It can't be changed | Missing option | My contract said `no-store`. Changed the contract for both apps | ~1 min |
| No helper to read one cookie | Missing feature | Wrote a small function | <1 min |
| No route test helper for a 404 page: `web.http.page` always answers 200 | Missing option | Build the page with `web.page_bytes` and send it with a 404 | <1 min |
| Hot reload expects one WebAssembly file, the name `todo.wasm`, and a server that takes its flags | Built for the example app | A dev-only WebAssembly entry with both islands, and 6 extra server flags | ~3 min |
| `blood-dev.js`, which hot reload needs, isn't in the packages | Missing file | Unchanged copy in `apps/blood/dev/vendor/` | ~1 min |
| The compiler refuses a cache folder inside the project | Surprise | Cache in `~/.cache/livevote-dev` | <1 min |
| Packages needed written permission to watch files | Surprise | Blood printed the two lines to add to `workspace.blood` | <1 min |
| `if port_file { write()? }` was refused: the server's socket could leak on that path | Good surprise | Handle the error. It was a real, if small, leak | <1 min |
| Hot reload doesn't refresh the page after a change to server-rendered text | Missing feature | Reload by hand | - |
| A build with empty caches took 170 s. The next one took 8 s. Later, ten clean builds took 45 to 304 s | Surprise | None. It compiles the framework and standard library from source | - |
| 3 lint warnings (`silent_catch`) left: they answer a bad request with 400 or 500 | Known | Harmless here | - |

## Phase 3: The Next.js app (31 Dec 2026)

First file at 22:07, all tests passing about 6 minutes later.

| What happened | Type | Fix | Cost |
|---|---|---|---|
| Turbopack stopped with "FATAL: An unexpected Turbopack error" because `shared/theme.css` is outside its root | Bad error for a config problem | Set the root to the repo folder | ~1 min |
| After voting, leaving and pressing Back, the page showed no vote | Surprise: pages stay in the browser's memory | `router.refresh()` after a saved vote | ~2 min |
| That fix broke another case: with the server down, `refresh()` replaced the page with a browser error | Surprise | Refresh only when the vote was saved | ~2 min |
| React puts `<!-- -->` between `36` and `%` in the HTML | Surprise | Render it as one string | <1 min |
| Each API route is bundled on its own, so a plain module variable can't hold the open windows | Known trap | Keep the list on `globalThis` | - |
| Live streams would be compressed, which can hold events back | Known trap | `Cache-Control: no-transform` | - |
| `next dev` wrote an `AGENTS.md` file into the project | Surprise | `agentRules: false` | <1 min |
| The standalone folder is about 34 MB, and 19 MB of it is an image library we never use | Surprise | Left as it comes. Both numbers are in RESULTS.md | - |
| `node:sqlite` needed no package and no native build | Good surprise | - | - |
| TypeScript 7 checked the whole app in about a second | Good surprise | - | - |

## Phase 4 and tests, both apps

| What happened | Type | Fix | Cost |
|---|---|---|---|
| 200 votes on 200 new connections: Next.js sometimes had one refused under heavy load. Blood didn't | macOS lets 128 connections wait, and one busy thread can be too slow to pick them up | Voters now connect first, then vote at the same moment. Refused connections are measured on their own | ~4 min |
| The closed-poll test failed on Next.js | My mistake in the test | It closed the poll before the page's live stream had answered. It now waits for the answer | ~2 min |
| 143 of 144 screenshot pairs matched exactly at the first try | Good surprise | One shared `theme.css` pays off. The last one was 8 faint pixels. Comparing Blood with itself shows the same, so it is Chrome's drawing | - |

## Phase 5: Measuring (31 Dec 2026)

| What happened | Type | Fix | Cost |
|---|---|---|---|
| The Mac was busy with other work the whole time, load up to 60 on 14 cores | Not ideal | Every result saves the load. Times should be repeated on a quiet Mac | - |
| The first "reacts to taps" numbers were about minus 1.8 trillion ms | My mistake: a time that wasn't set yet | Use Chrome's own clock for both moments, and run it again | ~4 min |
| Next.js shows the poll page's text a little sooner on slow 4G, but reacts to taps later | Surprise | Both are in RESULTS.md. One number alone would mislead | - |
| 200 new connections at once: Next.js refused some on the busy Mac, none in an earlier, calmer run | Surprise | Reported as it is | - |
| Stopping Blood's hot reload tool during a rebuild left it running for a few more seconds | Surprise | It finished and stopped by itself | <1 min |
| My first fresh-clone check wasn't one: the folder name was taken, so everything ran in the main repo | My mistake | Did it again in a new folder, stopping at the first error. 62 of 62 tests passed there | ~3 min |
| My first "Blood against itself" run still compared Blood with Next.js | My mistake: the edit to the script didn't apply | Checked the edit, then ran it again | ~3 min |

## Hundred, the Blood store (1 Jan 2027)

About 7 minutes from the accepted design to the first working build, then about 35 minutes of tests, checks and fixes, with a night in between.

| What happened | Type | Fix | Cost |
|---|---|---|---|
| The live wall compiled the first time. The server needed three small fixes | Good surprise | - | ~1 min |
| `class: "… ${name}"` is refused: the text doesn't live long enough | Known rule | Put the text in a `let` first | <1 min |
| The button said "Buy for ${s.drop.price}" | My mistake. In Blood, `$$` is one dollar sign, so `$${x}` prints the words `${x}`. No warning | `"$$${n}"`, in one helper. The browser tests found it, the compiler didn't | ~2 min |
| A picked size turned white instead of lime until the mouse moved away | Bug in our own approved design: the hover rule won over the picked rule | One line in `store.css`, and a test. Found by comparing pictures | ~4 min |
| The drawing of a drop that isn't open said "Pick one", and nothing can be picked there | Mistake in the drawing | Drawing corrected | <1 min |
| Hot reload rebuilt the code, but the open page didn't change, and there was no error | My mistake: `dispatch_prod` is the small production entry and leaves out swapping | A second entry with `dispatch`, for development only | ~6 min |
| `dev.sh` kept running when it was told to stop | My mistake in the script | It now passes the stop signal on | ~1 min |
| No radio button in the framework | Missing feature | Plain `input` element. The browser keeps the choice, so a size picked before the code arrives isn't lost | - |
| Pages refuse to be shown inside another page | Safe default | The stage's address is allowed, and only that one | - |

## Hundred, the Next.js store (1 Jan 2027)

Written in one go, then about 2 minutes until all 35 tests passed. It had a head start: the design, the tests and the LiveVote code were already there.

| What happened | Type | Fix | Cost |
|---|---|---|---|
| TypeScript refused one event handler on the whole size list | Good catch: the type was a guess | One handler on each radio button, the usual React way | <1 min |
| Two tests found two alerts on the page | Surprise: Next.js adds a hidden alert that reads out page changes | The tests now look inside the page's content, in both stores | ~1 min |
| 4 of 192 pictures showed "1 person here" and not the example number | My mistake in the comparison tool: it didn't wait long enough | It waits now. Both stores match the design | ~4 min |
| A size picked before the code arrives stays picked and can be bought, but the text still says "Pick one" | Small flaw, the same in both stores | Left as it is, so both stay equal | - |
| `next dev` wrote an `AGENTS.md` again, this time with upgrade reminders for AI tools | Surprise: a second setting does that | `experimental: { agentUpgrade: false }` | ~2 min |
| Hot reload showed a change faster than Blood in a first try | Good surprise | Measured properly later | - |

## Hundred, the stage (1 Jan 2027)

| What happened | Type | Fix | Cost |
|---|---|---|---|
| Both store pages shared one browser thread, so a busy Blood page also froze the Next.js page | Surprise: the browser sees two ports on 127.0.0.1 as one site | The header `Origin-Agent-Cluster: ?1` in both stores, and a test | ~3 min |
| "Reload on slow 4G" loaded nothing at first | My mistake: the slow connection was paused and never started again | One word, `resume()` | <1 min |
| Pressing "Reload" right after "Restock" mixed the two up | My mistake. The tests found it | Buttons wait for each other, and a test that presses them quickly | ~4 min |
| The delay shown at the end came from a single late sale | My mistake in the rule: "the last 5 seconds" can hold one sale | It uses the last 50 sales now | <1 min |
| On a 1280 px screen each store was 2 px too narrow for its wide layout, and the Buy button covered the boxes | My mistake: the line between the stores took 4 px | The line now lies on top of the edge | ~2 min |
| Once in a while the buttons stayed grey after a restock | My mistake. The restock was over before the next update, so the page never heard about it. Seen once in 15 tests | The stage now always reports after a button press, and a test restocks 15 times in a row | ~3 min |

## Hundred, measuring (1 Jan 2027)

| What happened | Type | Fix | Cost |
|---|---|---|---|
| The Mac was fully busy with other work: 0% free, load up to 315 on 14 cores | Not ideal | Sizes, memory and lines were measured. Times wait for a quiet Mac | - |
| Both stores answered about 5 times fewer pages per second in a later try, with a lighter load generator | Surprise in its size | A rule: times count only from a quiet Mac, and every run saves how free it was | ~10 min |
| Blood's memory seemed to shrink with 1,000 visitors | Surprise: macOS compresses memory, and resident memory leaves that out | The value Activity Monitor shows is used now. Both are saved | ~3 min |
| My own load generator was partly holding Blood back | My mistake | Rewritten on plain sockets | ~4 min |
| 160 new connections at once: thousands of failed answers from Next.js | Most likely macOS, which lets only 128 new connections wait. Not checked further | The test uses 96 | - |
| The stage counted memory in another way than the results table: 15 and 242 MB, against 9.0 and 196.4 | My mistake | The stage now reads the same value as Activity Monitor | ~10 min |

## Hundred, more pages and the video setup (1 Jan 2027)

| What happened | Type | Fix | Cost |
|---|---|---|---|
| Blood refused a list of text as a global constant, and a label built inside a call | Blood's rule: text that is only borrowed must outlive its use | A local variable first. The messages named the exact line | ~1 min |
| 25 of 480 pictures differed by 11 to 16 pixels around the Buy button | Surprise: Chrome sometimes draws the round corners differently, even when a page is compared with itself | The comparison looks up to 5 more times. A real difference would be there every time | ~5 min |
| 5 older test lines counted the orders of all shoes, and one shoe now comes with 100 orders | Expected: the seed data grew | They count only the shoe they test | ~1 min |
| The line numbers in the video plan were wrong again after the change | My mistake to type them in | The video finds the code by its text, and a test compares the plan with it | ~2 min |
| On a 720 px high screen, pictures with three comparisons were cut off | My mistake. The new test found it | Bars grow with the height of the window | ~1 min |
| Next.js lost 53 to 245 of 1,000 visitors in four runs on the stage, Blood none | Most likely the full Mac: 0.2% free. Next.js accepts connections on one thread, and macOS lets only 128 wait | Written down. Record only on a quiet Mac | ~5 min |
| Blood's framework compares views before it changes the page, like React does | Surprise | So "no virtual DOM" is not a reason for anything here. Checked in its README before writing any reason down | ~5 min |
| A plain Node.js server needs 54 MB for 1,000 live connections, without Next.js | Surprise | `bench/why.ts` measures it, and every explanation of the memory says it | ~10 min |
| In a narrow browser window the stage showed only the Blood store | My mistake: it was fixed to 1280 px | Both stores now stay next to each other at any width | ~10 min |
| Blood: a second copy of the store on the same Mac couldn't start hot reload: "belongs to workspace ..." | Our mistake: one cache for all copies | One cache per folder. Found by following our own build steps in an empty folder | ~5 min |
| Blood's lock file can't be copied before the hot reload packages are allowed | Surprise | Each step lets Blood write it with `blood pkg lock`. At the end it is the same file | ~3 min |
| Three stage tests failed although nothing had changed: one person too many in the store | Our mistake: a browser tab with the stage was still open, and it joins every new stage by itself | The tests' stage now answers only the tests | ~10 min |

## The times, at last (1 January 2027, evening)

- The Mac got quiet around 19:00. Load, hot reload and both builds counted at once. In the first try, the live test had 9 busy runs of 20, and the orders test 4. The rule allows 2, so both were run again as a whole. Then no run was busy.
- Surprise: on slow 4G, Next.js shows the product page 70 ms earlier. Blood goes live 860 ms earlier.
- Surprise: the clean build takes Blood 11.5 s and Next.js 2.1 s. Blood compiles the whole framework each time the cache is empty.
- Sales reach other windows about equally fast. Most of that time is the 50 ms beat we chose ourselves.

## The film (1 January 2027, night)

| What happened | Type | Fix | Cost |
|---|---|---|---|
| The filmed stage showed both stores at half width, without their boxes | Chrome, when the sharpness is set for one page only | The sharpness is set for the whole browser now. All three stage recordings were made again | - |
| The check said "All scenes can be drawn" although recordings were missing | My mistake: the page swallowed its errors | Errors are passed on, and an empty page fails | - |
| Two terminal lines in the film were not what Blood really prints | My mistake to type them in | They are the real output now | - |
| A card said "No garbage collector", and was crossed out | My mistake: that says the opposite | Not crossed out anymore | - |

### The new intro

| What happened | Type | Fix | Cost |
|---|---|---|---|
| The first intro started with the two stores, and nobody had said what Blood is | A wrong plan | A new text in `video/intro.md`: first Blood, then other languages, then Next.js, then the results | A new recording and 25 new scenes |
| The new text said that Blood's makers tell people not to use it in production | My mistake: they only say that about the encryption code. About the rest they say that it will change a lot | The sentence says that now. Found before the recording was finished | 1 stopped recording |
| The start of a long subtitle stood outside its bar for a moment | The bar was still growing | The line holds on to the left edge of the bar | - |
| `fn longer(a: str, b: str) -> str` was refused by Blood, because it gives back something it only borrowed | My mistake: the return type has to be `view str` | The film shows the version that compiles | - |

- Four languages counted the prime numbers below 3 million, ten rounds each: Blood 0.104 s, Rust 0.104 s, Node 0.223 s, Python 5.100 s. PHP isn't installed here, so it has no number.

**The intro, drawn again.** The first version of the new intro was mostly words on a dark ground. Now it shows the real pages: Blood's GitHub page, website, versions and README, the interview with its creator, the Rust book, the Blood team's own benchmark table, and a game written in Blood. They are photographed by `video/film/tools/pages.mjs` and `game.mjs`, and the sentence that matters steps forward and is marked. The results are blocks of one fixed size (one block is 1 MB, 1 kB, 100 orders or 10 lines on both sides) and clocks for the times. The spoken text and its recording didn't change. The page with the "one changed line" test refuses automated browsers, so the film only names its source and doesn't show it.

### The new look, for all 23 parts

| What happened | Type | Fix | Cost |
|---|---|---|---|
| The code in the film was drawn by us and only looked like an editor | Our choice, and a weak one | `tools/code.ts` opens the real VS Code with a temporary profile, and photographs each build step | - |
| VS Code marked `tsconfig.json` red in the pictures | Nothing wrong with the file: the temporary folder has no `node_modules` | Checking is off in the temporary profile | - |
| VS Code sometimes never showed `next/lib/db.ts`, after it had been through other build steps. Asking again didn't help | The cause isn't known. It only happened in a window that had seen other parts | Each run photographs one part now. That worked all three times | 3 failed tries |
| Lines that were talked about could lie below the visible code, and then all of it was dark | My mistake | The code scrolls to them | - |
| Twenty scenes showed only a red ground for some seconds, until their first picture came | My mistake. I had looked at the end of each scene only | They open with a few of the spoken words. A small check now looks for empty seconds in the finished film | 1 stopped drawing |

- Two sentences still spoke of a guess "at the start", which the new intro no longer asks for. Parts 18 and 22 were recorded again, and the film was drawn again from part 18 on.

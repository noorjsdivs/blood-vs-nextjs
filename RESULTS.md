# Results

The tables are generated from `bench/results/*.json` by `node bench/report.ts`. `--check` fails if they don't match.
Each cell is the median of 10 runs, with the lowest and highest in brackets. Lower is better everywhere.
An app is named as better only when its worst run beats the other app's best run.

**In short**

- **Blood wins** on download size, server memory, deploy size, how soon the poll page reacts to taps on 4G, and how fast a vote
  reaches another window. Its `/about` page has no JavaScript at all.
- **Next.js wins** on clean build time, hot reload of code, lines of code, and how soon the poll page's text is visible on slow 4G.
- **No real difference** in CSS size, CSS hot reload, how soon `/about` is visible, or how the apps look.

**Read this first: the Mac was busy.** Other work was running the whole time (speech generation, a browser and more), and the plan
said to close other apps. Sizes and lines of code don't care. Times do: both apps are probably slower here than on a quiet Mac, and
the ranges are wide. The load is listed at the end. Run `bench/run.sh --all` on a quiet Mac before quoting any time on camera.

## 1. What the browser downloads

Compressed bytes on a first visit. Both apps have compression on, but not the same kind: Blood sends Brotli for files, Next.js
sends gzip. The two "if both used" lines compress the same files in the same way, to compare the code itself.

**`/about`, a page with only text**

<!-- about -->
| | Blood | Next.js | Better |
|---|---|---|---|
| JavaScript | 0.0 kB | 142.3 kB | Blood |
| WebAssembly | 0.0 kB | 0.0 kB | Same |
| CSS | 4.4 kB | 4.4 kB | Same |
| **JavaScript + WebAssembly** | 0.0 kB | 142.3 kB | Blood |
| The same if both used gzip | 0.0 kB | 142.1 kB | Blood |
| The same if both used Brotli | 0.0 kB | 121.5 kB | Blood |
| HTML | 1.2 kB | 2.8 kB | Blood |
| Fonts | 58.8 kB | 58.8 kB | Same |
| Other (Next.js loads linked pages early) | 0.0 kB | 4.6 kB | Blood |
| **Whole page** | 64.4 kB | 212.9 kB | Blood |
<!-- /about -->

**`/p/1`, the live poll**

<!-- poll -->
| | Blood | Next.js | Better |
|---|---|---|---|
| JavaScript | 14.6 kB | 145.0 kB | Blood |
| WebAssembly | 73.1 kB | 0.0 kB | Next.js |
| CSS | 4.4 kB | 4.4 kB | Same |
| **JavaScript + WebAssembly** | 87.7 kB | 145.0 kB | Blood |
| The same if both used gzip | 88.0 kB | 144.7 kB | Blood |
| The same if both used Brotli | 74.8 kB | 123.8 kB | Blood |
| HTML | 1.9 kB | 3.9 kB | Blood |
| Fonts | 58.8 kB | 58.8 kB | Same |
| Other (Next.js loads linked pages early) | 0.0 kB | 4.6 kB | Blood |
| **Whole page** | 152.8 kB | 216.6 kB | Blood |
<!-- /poll -->

## 2. Load time

First visit, phone-sized window, empty cache. The 4G speeds are the ones in Chrome DevTools.

**When the main content is visible (LCP)**

<!-- lcp -->
| | Blood | Next.js | Better |
|---|---|---|---|
| `/about`, no limit | 106 ms (52 ms to 220 ms) | 100 ms (80 ms to 224 ms) | Too close to call |
| `/p/1`, no limit | 108 ms (84 ms to 360 ms) | 102 ms (76 ms to 296 ms) | Too close to call |
| `/about`, fast 4G | 402 ms (392 ms to 424 ms) | 408 ms (400 ms to 604 ms) | Too close to call |
| `/p/1`, fast 4G | 448 ms (436 ms to 472 ms) | 414 ms (400 ms to 444 ms) | Too close to call |
| `/about`, slow 4G | 1,326 ms (1,320 ms to 1,344 ms) | 1,338 ms (1,312 ms to 1,372 ms) | Too close to call |
| `/p/1`, slow 4G | 1,402 ms (1,388 ms to 1,500 ms) | 1,316 ms (1,300 ms to 1,340 ms) | Next.js |
<!-- /lcp -->

**When the poll page reacts to taps.** Not in the original plan. Added because LCP alone hides the cost of JavaScript: the text is
there before the buttons work. It is the time until the page's own code opens the live connection.

<!-- ready -->
| | Blood | Next.js | Better |
|---|---|---|---|
| `/p/1`, no limit | 131 ms (58 ms to 289 ms) | 152 ms (118 ms to 292 ms) | Too close to call |
| `/p/1`, fast 4G | 591 ms (579 ms to 617 ms) | 752 ms (748 ms to 781 ms) | Blood |
| `/p/1`, slow 4G | 2,032 ms (2,029 ms to 2,034 ms) | 2,889 ms (2,866 ms to 2,897 ms) | Blood |
<!-- /ready -->

## 3. Server memory

Resident memory of the server and every child process.

<!-- memory -->
| | Blood | Next.js | Better |
|---|---|---|---|
| Idle | 15.6 MB (14.7 MB to 16.9 MB) | 108.4 MB (106.8 MB to 110.7 MB) | Blood |
| 200 live connections | 15.9 MB (14.9 MB to 17.2 MB) | 135.3 MB (133.4 MB to 139.9 MB) | Blood |
| Processes | 1 | 1 | Same |
<!-- /memory -->

## 4. From saving a file to seeing the change

<!-- reload -->
| | Blood | Next.js | Better |
|---|---|---|---|
| Interactive part (page updates by itself) | 760 ms (509 ms to 1,797 ms) | 55 ms (43 ms to 75 ms) | Next.js |
| Server-rendered page (seen on the next load) | 3,066 ms (2,050 ms to 5,724 ms) | 113 ms (57 ms to 639 ms) | Next.js |
| CSS (page updates by itself) | 84 ms (74 ms to 113 ms) | 77 ms (65 ms to 91 ms) | Too close to call |
<!-- /reload -->

Next.js also updates an open page after a change to server-rendered text. Blood needs a reload by hand, so that line compares the
next load in both.

## 5. Build time and deploy size

"Clean" means no output and no compiler cache, with packages already downloaded. The Next.js folder also needs Node.js on the
server. Blood's folder needs nothing else. The image library is `sharp`: Next.js adds it by itself, and this app never uses it.

Blood's clean builds fell into two groups, five at 45 to 63 seconds and five at 200 to 305, so the median sits in a gap where no
build landed. We don't know why; the busy Mac is the likely reason. Next.js won every run.

<!-- build -->
| | Blood | Next.js | Better |
|---|---|---|---|
| Clean build, empty compiler cache | 131.3 s (44.8 s to 304.4 s) | 10.8 s (4.8 s to 16.1 s) | Next.js |
| Repeat build, caches kept | 11.5 s (8.3 s to 38.0 s) | 8.6 s (4.8 s to 22.0 s) | Too close to call |
| Deploy folder | 7.0 MB | 34.4 MB | Blood |
| Deploy folder without Next.js's image library | 7.0 MB | 15.0 MB | Blood |
<!-- /build -->

## 6. Lines of code we wrote

Without blank lines, comments, generated files and shared files. The hot reload setup is only needed in Blood, because its tool is
built around the framework's own example.

<!-- lines -->
| | Blood | Next.js | Better |
|---|---|---|---|
| App | 985 | 799 | Next.js |
| Config | 85 | 65 | Next.js |
| Hot reload setup | 71 | 0 | Next.js |
| **All** | 1141 | 864 | Next.js |
<!-- /lines -->

## 7. How long a vote takes to show in the second window

Two windows in the same browser on the same Mac. The median of 10 votes per run.

<!-- latency -->
| | Blood | Next.js | Better |
|---|---|---|---|
| Click to change in the other window | 4.7 ms (3.8 ms to 5.5 ms) | 9.8 ms (8.7 ms to 12 ms) | Blood |
<!-- /latency -->

## Extra: 200 votes on 200 new connections

macOS lets only 128 new connections wait. This shows what happens when more arrive at the same moment.
A refused voter gets a connection error, never a false "saved". How often it happens depends on how busy the Mac is: in an earlier
run of this script with about half the load, neither app refused anyone.

<!-- burst -->
| | Blood | Next.js | Better |
|---|---|---|---|
| Votes refused (of 200) | 0 | 16 (0 to 68) | Too close to call |
| Votes accepted but not saved | 0 | 0 | Same |
| Until all 200 are answered | 262 ms (131 ms to 389 ms) | 1,502 ms (940 ms to 2,339 ms) | Blood |
<!-- /burst -->

## The machine

<!-- machine -->
Apple M4 Pro, 14 cores, 48 GB memory, macOS 27.2.1, Node.js v26.12.1, Google Chrome 159.0.8154.113.

| Test | When | Load before | Load after | Runs per app |
|---|---|---|---|---|
| size | 2026-12-31 16:36 UTC | 28.5 | 18.0 | 10 |
| lcp | 2026-12-31 16:56 UTC | 37.4 | 43.0 | 10 |
| memory | 2026-12-31 16:33 UTC | 13.5 | 33.6 | 10 |
| reload | 2026-12-31 16:29 UTC | 11.8 | 21.8 | 10 |
| build-clean | 2026-12-31 17:35 UTC | 59.0 | 42.9 | 10 |
| build-repeat | 2026-12-31 16:50 UTC | 32.7 | 44.6 | 10 |
| latency | 2026-12-31 16:45 UTC | 30.6 | 29.7 | 10 |
| burst | 2026-12-31 16:46 UTC | 28.7 | 32.8 | 10 |
<!-- /machine -->

The tests ran one at a time, never together. During the second half of the clean builds, both finished apps were also running so
they could be tried by hand. "Load" is the average number of programs wanting to run; above
14 on this Mac, they have to wait for each other.

## What this does NOT prove

- **Not that one is better.** This is one small app, on one Mac, written in one evening by Claude, an AI. People would write other code
  and take other times.
- **Nothing about real servers.** Everything ran on localhost. There was no Linux, no CDN, no HTTPS and no real phone. The 4G
  speeds are simulated by Chrome.
- **Nothing about heavy traffic.** 200 open connections is small. Requests per second were not measured.
- **Nothing about big apps.** Most of Next.js's JavaScript is a fixed cost that further pages share. A Blood page downloads a
  WebAssembly file for its own interactive part, so many of those would add up. We didn't test where the lines cross.
- **Nothing about maturity.** Blood and its web framework are days old. Next.js has years of fixes, documentation, libraries and
  people who know it. No table here shows that.
- **Only Chrome.** Safari and Firefox were not tested.

## Differences we could not remove

- **Compression:** Blood sends Brotli for files and gzip for pages. Next.js sends gzip for both. Many hosts add Brotli in
  front of Next.js, so section 1 shows both.
- **SQLite:** Next.js uses SQLite inside Node.js. Blood's SQLite is its own rewrite, not the original C library.
- **Theme button on pages without an interactive part:** in Blood it sends a form and the page loads again. In Next.js it
  switches at once. That is part of what its JavaScript buys.
- **Early loading:** Next.js loads linked pages in the background, so the next click is faster. We count the bytes, but didn't
  measure the faster click.

## Changes made along the way

- The live stream's `Cache-Control` was `no-store` in the first contract. Blood can only send `no-cache`, so both apps now do.
- The "200 votes at once" test opens its 200 connections before voting. With brand-new connections macOS sometimes refused one
  before Next.js could see it. That case is measured above instead of hidden.
- "Reacts to taps" and the burst of new connections were added to the plan. The first helps Blood, so judge it with that in mind.

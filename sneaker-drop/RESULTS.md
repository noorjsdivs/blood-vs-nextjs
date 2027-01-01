# Hundred: results

The sneaker drop store, built in Blood 0.0.28 and in Next.js 16.5.3. Production builds, one store at a time, 10 runs each, and the store that goes first alternates.

The tables are made from `bench/results/*.json` by `node bench/report.ts`. `--check` fails if they don't match.
Each cell is the median, with the lowest and highest in brackets. Lower is better unless the line says otherwise.
A store is named as better only when its worst run beats the other store's best run.

**In short, so far**

- **Blood wins** on download size, server memory and deploy size. Its pages without an interactive part send no JavaScript at all.
- **Next.js wins** on lines of code. It also sends a slightly smaller CSS file.
- **No times yet.** The Mac was fully busy with other work on 1 January 2027, so load time, delay, orders per second, hot reload and build time are still open. There is no speed winner.

Bytes, folder sizes and lines of code don't depend on how busy the Mac is. Memory moved little between the 10 runs, and the gap is far bigger than the spread.

## 1. What the browser downloads

Compressed bytes on a first visit. Blood sends Brotli for files, Next.js sends gzip. The two "if both used" lines compress the same files in the same way, to compare the code itself.

**The product page with the live wall, `/drops/switchback`**

<!-- drop -->
| | Blood | Next.js | Better |
|---|---|---|---|
| JavaScript | 14.6 kB | 142.5 kB | Blood |
| WebAssembly | 70.3 kB | 0.0 kB | Next.js |
| **JavaScript + WebAssembly** | 84.9 kB | 142.5 kB | Blood |
| The same if both used gzip | 85.0 kB | 142.3 kB | Blood |
| The same if both used Brotli | 72.4 kB | 121.5 kB | Blood |
| CSS | 4.6 kB | 4.5 kB | Next.js |
| HTML | 2.2 kB | 4.5 kB | Blood |
| Fonts | 58.8 kB | 58.8 kB | Same |
| Shoe pictures | 0.7 kB | 0.7 kB | Same |
| Other (Next.js loads linked pages early) | 0.0 kB | 2.8 kB | Blood |
| **Whole page** | 151.1 kB | 213.8 kB | Blood |
<!-- /drop -->

**"How it works", a page with only text, `/about`**

<!-- about -->
| | Blood | Next.js | Better |
|---|---|---|---|
| JavaScript | 0.0 kB | 140.4 kB | Blood |
| WebAssembly | 0.0 kB | 0.0 kB | Same |
| **JavaScript + WebAssembly** | 0.0 kB | 140.4 kB | Blood |
| The same if both used gzip | 0.0 kB | 140.2 kB | Blood |
| The same if both used Brotli | 0.0 kB | 119.7 kB | Blood |
| CSS | 4.6 kB | 4.5 kB | Next.js |
| HTML | 1.3 kB | 2.9 kB | Blood |
| Fonts | 58.8 kB | 58.8 kB | Same |
| Shoe pictures | 0.0 kB | 0.0 kB | Same |
| Other (Next.js loads linked pages early) | 0.0 kB | 2.8 kB | Blood |
| **Whole page** | 64.6 kB | 209.3 kB | Blood |
<!-- /about -->

**All drops, `/`**

<!-- home -->
| | Blood | Next.js | Better |
|---|---|---|---|
| JavaScript | 0.0 kB | 140.4 kB | Blood |
| WebAssembly | 0.0 kB | 0.0 kB | Same |
| **JavaScript + WebAssembly** | 0.0 kB | 140.4 kB | Blood |
| The same if both used gzip | 0.0 kB | 140.2 kB | Blood |
| The same if both used Brotli | 0.0 kB | 119.7 kB | Blood |
| CSS | 4.6 kB | 4.5 kB | Next.js |
| HTML | 1.5 kB | 4.1 kB | Blood |
| Fonts | 58.8 kB | 58.8 kB | Same |
| Shoe pictures | 2.8 kB | 2.9 kB | Blood |
| Other (Next.js loads linked pages early) | 0.0 kB | 5.4 kB | Blood |
| **Whole page** | 67.7 kB | 216.2 kB | Blood |
<!-- /home -->

## 2. Server memory

The server and all its child processes, as Activity Monitor shows it. Each live connection is one open shop window.

<!-- memory -->
| | Blood | Next.js | Better |
|---|---|---|---|
| Nobody connected | 7.9 MB (7.6 MB to 9.0 MB) | 66.0 MB (63.4 MB to 66.7 MB) | Blood |
| 200 live connections | 8.2 MB (7.9 MB to 9.3 MB) | 100.2 MB (95.6 MB to 104.0 MB) | Blood |
| 1,000 live connections | 9.0 MB (6.4 MB to 9.7 MB) | 196.4 MB (190.1 MB to 209.4 MB) | Blood |
| 1,000, after 60 orders | 9.0 MB (6.4 MB to 9.9 MB) | 203.5 MB (194.6 MB to 214.9 MB) | Blood |
| Server processes | 1 | 1 | Same |
<!-- /memory -->

## 3. Deploy size

The Next.js folder also needs Node.js on the server. Blood's folder needs nothing else. The image library is `sharp`: Next.js adds it by itself, and this store never uses it.

<!-- deploy -->
| | Blood | Next.js | Better |
|---|---|---|---|
| Deploy folder | 6.9 MB | 34.3 MB | Blood |
| Without Next.js's image library | 6.9 MB | 14.9 MB | Blood |
<!-- /deploy -->

## 4. Lines of code we wrote

Without blank lines, comments, generated files and shared files. Only Blood needs a hot reload setup, because its tool is built around the framework's own example.

<!-- lines -->
| | Blood | Next.js | Better |
|---|---|---|---|
| App | 807 | 650 | Next.js |
| Config | 73 | 76 | Blood |
| Hot reload setup | 71 | 0 | Next.js |
| **All** | 951 | 726 | Next.js |
<!-- /lines -->

## 5. Times: only from a quiet Mac

"Not yet" means there is no result that can be trusted. A time counts only if at least 18 of the 20 runs started with 40% or more of the processor free.
The scripts are ready and tried out. Close other apps, plug the Mac in, and run `sneaker-drop/bench/run.sh --all`.

**When the main content is visible (LCP).** First visit, phone-sized window, empty cache. The 4G speeds are the ones in Chrome DevTools.

<!-- lcp -->
| | Blood | Next.js | Better |
|---|---|---|---|
| `/about`, no limit | not yet | not yet | |
| `/drops/switchback`, no limit | not yet | not yet | |
| `/about`, fast 4G | not yet | not yet | |
| `/drops/switchback`, fast 4G | not yet | not yet | |
| `/about`, slow 4G | not yet | not yet | |
| `/drops/switchback`, slow 4G | not yet | not yet | |
<!-- /lcp -->

**When the stock goes live.** Until the page's own code asks for live stock. The real stock is visible before that, and buying already works.

<!-- ready -->
| | Blood | Next.js | Better |
|---|---|---|---|
| `/drops/switchback`, no limit | not yet | not yet | |
| `/drops/switchback`, fast 4G | not yet | not yet | |
| `/drops/switchback`, slow 4G | not yet | not yet | |
<!-- /ready -->

**From an order until another window shows it.** Both stores collect changes for up to 50 ms, by our own rule, and that wait is included.

<!-- delay -->
| | Blood | Next.js | Better |
|---|---|---|---|
| 200 connections, one other window | not yet | not yet | |
| 200 connections, the last window | not yet | not yet | |
| 1,000 connections, one other window | not yet | not yet | |
| 1,000 connections, the last window | not yet | not yet | |
<!-- /delay -->

**How much one server can do.** 96 connections that never pause. 100 orders get a pair, and all others are told it's too late.

<!-- busy -->
| | Blood | Next.js | Better |
|---|---|---|---|
| Orders answered per second (more is better) | not yet | not yet | |
| Product pages per second (more is better) | not yet | not yet | |
| Processor time for 1,000 orders | not yet | not yet | |
| Processor time for 1,000 product pages | not yet | not yet | |
| Oversold pairs | not yet | not yet | |
| Wrong or missing answers | not yet | not yet | |
<!-- /busy -->

**From saving a file to seeing the change**

<!-- reload -->
| | Blood | Next.js | Better |
|---|---|---|---|
| Interactive part (page updates by itself) | not yet | not yet | |
| Server-rendered page (seen on the next load) | not yet | not yet | |
| CSS (page updates by itself) | not yet | not yet | |
<!-- /reload -->

**Production build.** "Clean" means no output and no compiler cache, with packages already downloaded.

<!-- build -->
| | Blood | Next.js | Better |
|---|---|---|---|
| Clean build, empty compiler cache | not yet | not yet | |
| Repeat build, caches kept | not yet | not yet | |
<!-- /build -->

## The machine

<!-- machine -->
Apple M4 Pro, 14 cores, 48 GB memory, macOS 27.2.1, Node.js v26.12.1, Google Chrome 159.0.8154.113.

| Test | When | Runs per store | Processor free before a run | Load |
|---|---|---|---|---|
| size | 2027-01-01 08:31 UTC | 10 | 0% (0 to 0) | 35 (30 to 51) |
| live | 2027-01-01 08:40 UTC | 10 | 0% (0 to 0) | 35 (30 to 42) |
<!-- /machine -->

## What this does NOT prove

- **Not that one is better.** This is one small store, on one Mac, written by Claude, an AI. People would write other code.
- **Nothing about real servers.** Everything ran on localhost, without Linux, a CDN, HTTPS or a real phone.
- **Nothing about big apps.** Most of Next.js's JavaScript is a fixed cost that further pages share. In Blood, each interactive part brings its own WebAssembly file, so many of those would add up.
- **Nothing about many servers.** Both stores are one process with one SQLite file. Real Next.js sites often run several copies or use a host that does it for them.
- **Nothing about maturity.** Blood and its web framework are days old. Next.js has years of fixes, documentation, libraries and people who know it. No table here shows that.
- **Only Chrome.** Safari and Firefox were not tested.

## Differences we could not remove

- **Compression:** see section 1. Many hosts add Brotli in front of Next.js.
- **SQLite:** Next.js uses the one inside Node.js. Blood's SQLite is its own rewrite, not the original C library.
- **Theme button:** in Blood it sends a form and the page loads again. In Next.js it switches at once. That is part of what its JavaScript buys.
- **Early loading:** Next.js loads linked pages in the background, so the next click is faster. We count the bytes, but don't measure the faster click.

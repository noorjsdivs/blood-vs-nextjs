# Hundred: results

The sneaker drop store, built in Blood 0.0.28 and in Next.js 16.5.3. Production builds, one store at a time, 10 runs each, and the store that goes first alternates.

The tables are made from `bench/results/*.json` by `node bench/report.ts`. `--check` fails if they don't match.
Each cell is the median, with the lowest and highest in brackets. Lower is better unless the line says otherwise.
A store is named as better only when its worst run beats the other store's best run.

**In short, so far**

- **Blood wins** on download size, server memory and deploy size. Its pages without an interactive part send no JavaScript at all.
- **Next.js wins** on lines of code.
- **No times yet.** The Mac was fully busy with other work on 1 January 2027, so load time, delay, orders per second, hot reload and build time are still open. There is no speed winner.

Bytes, folder sizes and lines of code don't depend on how busy the Mac is. Memory moved little between the 10 runs, and the gap is far bigger than the spread.

## 1. What the browser downloads

Compressed bytes on a first visit. Blood sends Brotli for files, Next.js sends gzip. The two "if both used" lines compress the same files in the same way, to compare the code itself.

**The product page with the live wall, `/drops/switchback`**

<!-- drop -->
| | Blood | Next.js | Better |
|---|---|---|---|
| JavaScript | 14.6 kB | 142.5 kB | Blood |
| WebAssembly | 70.4 kB | 0 kB | Next.js |
| **JavaScript + WebAssembly** | 85.0 kB | 142.5 kB | Blood |
| The same if both used gzip | 85.1 kB | 142.3 kB | Blood |
| The same if both used Brotli | 72.5 kB | 121.5 kB | Blood |
| CSS | 4.7 kB | 4.7 kB | Same |
| HTML | 2.8 kB | 5.8 kB | Blood |
| Fonts | 58.8 kB | 58.8 kB | Same |
| Shoe pictures | 0.7 kB | 0.7 kB | Same |
| Other (Next.js loads linked pages early) | 0 kB | 3.8 kB | Blood |
| **Whole page** | 152.0 kB | 216.3 kB | Blood |
<!-- /drop -->

**"How it works", a static page, `/about`**

<!-- about -->
| | Blood | Next.js | Better |
|---|---|---|---|
| JavaScript | 0 kB | 140.4 kB | Blood |
| WebAssembly | 0 kB | 0 kB | Same |
| **JavaScript + WebAssembly** | 0 kB | 140.4 kB | Blood |
| The same if both used gzip | 0 kB | 140.2 kB | Blood |
| The same if both used Brotli | 0 kB | 119.7 kB | Blood |
| CSS | 4.7 kB | 4.7 kB | Same |
| HTML | 2.1 kB | 4.4 kB | Blood |
| Fonts | 58.8 kB | 58.8 kB | Same |
| Shoe pictures | 0 kB | 0 kB | Same |
| Other (Next.js loads linked pages early) | 0 kB | 3.8 kB | Blood |
| **Whole page** | 65.6 kB | 212.1 kB | Blood |
<!-- /about -->

**All drops, `/`**

<!-- home -->
| | Blood | Next.js | Better |
|---|---|---|---|
| JavaScript | 0 kB | 140.4 kB | Blood |
| WebAssembly | 0 kB | 0 kB | Same |
| **JavaScript + WebAssembly** | 0 kB | 140.4 kB | Blood |
| The same if both used gzip | 0 kB | 140.2 kB | Blood |
| The same if both used Brotli | 0 kB | 119.7 kB | Blood |
| CSS | 4.7 kB | 4.7 kB | Same |
| HTML | 1.7 kB | 4.6 kB | Blood |
| Fonts | 58.8 kB | 58.8 kB | Same |
| Shoe pictures | 2.8 kB | 2.9 kB | Blood |
| Other (Next.js loads linked pages early) | 0 kB | 6.5 kB | Blood |
| **Whole page** | 68.1 kB | 217.8 kB | Blood |
<!-- /home -->

## 2. Server memory

The server and all its child processes, as Activity Monitor shows it. Each live connection is one open shop window.

<!-- memory -->
| | Blood | Next.js | Better |
|---|---|---|---|
| Nobody connected | 8.6 MB (7.8 MB to 9.2 MB) | 66.5 MB (63.0 MB to 67.7 MB) | Blood |
| 200 live connections | 8.9 MB (8.1 MB to 9.5 MB) | 99.7 MB (97.1 MB to 103.3 MB) | Blood |
| 1,000 live connections | 9.7 MB (9.0 MB to 10.4 MB) | 201.3 MB (194.2 MB to 210.7 MB) | Blood |
| 1,000, after 60 orders | 10.2 MB (6.3 MB to 10.8 MB) | 207.8 MB (199.3 MB to 215.0 MB) | Blood |
| Server processes | 1 | 1 | Same |
<!-- /memory -->

## 3. Deploy size

The Next.js folder also needs Node.js on the server. Blood's folder needs nothing else. The image library is `sharp`: Next.js adds it by itself, and this store never uses it.

<!-- deploy -->
| | Blood | Next.js | Better |
|---|---|---|---|
| Deploy folder | 6.9 MB | 34.5 MB | Blood |
| Without Next.js's image library | 6.9 MB | 15.1 MB | Blood |
<!-- /deploy -->

## 4. Lines of code we wrote

Without blank lines, comments, generated files and shared files. Only Blood needs a hot reload setup, because its tool is built around the framework's own example.

<!-- lines -->
| | Blood | Next.js | Better |
|---|---|---|---|
| App | 963 | 828 | Next.js |
| Config | 73 | 76 | Blood |
| Hot reload setup | 71 | 0 | Next.js |
| **All** | 1,107 | 904 | Next.js |
<!-- /lines -->

## 5. Where the gaps come from

`bench/why.ts` takes the numbers above apart. The plain Node.js server has no Next.js in it: it only holds 1,000 live connections and sends them the same kind of message.

<!-- why -->
| Number | Part of Next.js's side | Size |
|---|---|---|
| Code on the product page | React | 72.2 kB |
| Code on the product page | Next.js and the theme button | 68.2 kB |
| Code on the product page | Our wall | 2.1 kB |
| Memory with 1,000 connections | What a plain Node.js server needs | 54.2 MB |
| Memory with 1,000 connections | Next.js and our store | 147.1 MB |
| Deploy folder | An image library this store never uses | 19.4 MB |
| Deploy folder | Next.js and our store | 15.1 MB |

Each further connection costs Blood 1.2 kB and Next.js 138 kB. Blood's server has 1 thread, and the Next.js one 13.
<!-- /why -->

- **Code:** Next.js sends React and its own browser code with every page, and further pages share it. Blood sends one WebAssembly file per interactive part, with the framework inside.
- **Memory:** about a quarter of the Next.js number is what Node.js needs for the connections alone. Blood's server is one program in machine code, without a garbage collector.
- **Lines:** in Next.js a page gets its address from its folder, and hot reload is built in. In Blood we wrote both by hand.

These are our readings of the numbers. Only the sizes in the table are measured.

## 6. Times: only from a quiet Mac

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
| size | 2027-01-01 09:54 UTC | 10 | 5% (0 to 19) | 22 (19 to 23) |
| live | 2027-01-01 10:03 UTC | 10 | 0% (0 to 11) | 39 (21 to 150) |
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

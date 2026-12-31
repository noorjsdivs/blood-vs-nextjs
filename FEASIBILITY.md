# Phase 0: can Blood build this app?

**Yes. All six points work**, with no JavaScript written by us. Tested on 31 Dec 2026.

| Piece | Version |
|---|---|
| Blood | 0.0.28 |
| blood-web | `d911f71ef4308dad524a250ea89bcdeea77603f5` |
| Tailwind standalone CLI | 4.3.5 |
| wasm-ld | LLD 23.1.5, from the Rust toolchain |
| Machine | Apple M4 Pro, 48 GB, macOS 27.2.1 |

## Results

| # | What we needed | Result | Evidence |
|---|---|---|---|
| 1 | Server-rendered page | Works | The vote count is in the HTML before any script runs |
| 2 | One interactive island | Works | Clicking Vote in the browser runs our Blood code as WebAssembly |
| 3 | SQLite save and read | Works | Count survives a restart. Apple's `sqlite3` reads the file: `integrity ok` |
| 4 | Live update between two windows | Works | Two votes in window A showed up in window B as 1, then 2 |
| 5 | Tailwind classes from `.blood` files | Works | `md:`, `dark:`, `hover:` and `focus-visible:` were all found. No `@source inline()` needed |
| 6 | Static page with no script tag | Works | `/about` has 0 script tags. The browser requested only the page and `app.css` |

Extra checks, because later phases depend on them:

- **200 votes at the same moment:** 200 replies of `200`, total went from 4 to 204. None lost.
- **Reconnect:** I stopped the server for 4 seconds and restarted it. Both windows reconnected by themselves and showed the next vote.
- **200 live connections:** all 200 received the vote. The server is one process.
- **Cross-site vote:** refused with 403.

## Run it

```sh
cd spikes
./build.sh           # CSS, WebAssembly and server
./proof/http.sh      # server rendering, SQLite, live stream, 200 votes, sizes
./proof/live200.sh   # 200 open live connections
```

Raw output: [`http.txt`](spikes/proof/http.txt) and [`live200.txt`](spikes/proof/live200.txt). The two-window and reconnect tests were done by hand in a browser. They become Playwright tests later.

The main commands inside `build.sh`:

```sh
tailwindcss -i styles.css -o target/assets/app.css --minify
blood --frozen build spike.wasm.bw_call -o target/assets/app.wasm --emit cdylib --target wasm32-unknown-unknown --opt z --lto full
blood --frozen build spike.server.main -o target/spike-server
```

## Spike sizes, compressed

These are for a one-button spike, **not** the final app. Do not quote them as results.

| File | Bytes sent | Encoding |
|---|---:|---|
| `app.wasm` (our code + framework) | 61,769 | br |
| `blood-boot-prod.js` (framework) | 11,896 | br |
| `blood-net.js` (framework, for fetch and live updates) | 2,735 | br |
| `app.css` | 2,230 | br |

## Things that affect the comparison

1. **Blood's SQLite is not the usual SQLite.** `sql.sqlite` uses `bsqlite`, a rewrite in Blood that reads and writes the same file format. A typical Next.js app uses the original C library. The video should say so.
2. **Default compression differs.** blood-web sends assets as Brotli (quality 4) and HTML as gzip, but leaves HTML under about 1 KB uncompressed. I still have to check what Next.js does and match the two.
3. **`/about` in Next.js probably won't be 0 KB.** I expect the App Router to send its runtime even on static pages. That is not measured yet. If it's true, we report it and don't work around it.

## Limits found in the source

- **No attributes on `<html>`.** `web.Head` supports only `lang` and `dir`, so we can't write `<html data-theme="light">`. Plan: keep the theme in a cookie and render it on a wrapper element. This also lets the toggle work on `/about` without JavaScript. Not built yet.
- **No general cookie helper found.** Cookies are set with `with_header("Set-Cookie", ...)`, which replaces any earlier one, so one response can set one cookie that way. One is enough for a vote.
- **The dev server doesn't run Tailwind.** `web.dev` reloads when a `.css` file changes, so Tailwind must run in watch mode beside it.

## Not tested yet

- Hot reload (`web.dev`). It is needed for the "time from save to change" measurement.
- The theme cookie and the voter cookie.
- Safari and Firefox.

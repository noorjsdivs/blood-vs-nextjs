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

## Next.js

Not started.

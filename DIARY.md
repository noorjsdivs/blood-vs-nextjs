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

## Next.js

Not started.

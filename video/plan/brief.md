# How a part is written

Each part is one draft, `plan/scripts/<slug>.txt`. A tool turns it into `parts/<NN>-<slug>/audio.md`. Never edit an `audio.md` by hand. The order of the parts is in [outline.ts](outline.ts).

```sh
node video/tools/check.ts all     # every rule below, against the real code. Finish at 0 warnings
node video/tools/compile.ts       # writes parts/*/audio.md
node video/tools/plan.ts          # writes video/audio.md
```

## The format

A header (`goal:` and `mention:`), an empty line, then one block for each paragraph. A block is one tag line and one line of narration. At the end comes `facts:`, and one line for each fact: `what the narration says | where it is true`.

| Tag | What is on screen |
| --- | --- |
| `[STAGE 6 :: what is seen]` | Scene 6 in `/notes` and `/video` on the stage |
| `[S a picture, described so that somebody can draw it]` | A drawn scene |
| `[DOC https://… :: what is lit on the page]` | A web page |
| `[APP Two windows :: what happens]` | The running store |
| `[CODE blood/server/db.blood; next/lib/db.ts :: what is lit]` | VS Code, with paths from `sneaker-drop/` |
| `[CMD the command :: what it prints]` | The terminal |
| `[RUN what is done :: what is seen]` | The checkpoint |

- `[next]` in the narration is one press of the right arrow in the scene. It isn't spoken, and it ends up in the scene map.
- A line that starts with `later: ` holds the words for when the times are measured.
- Every file that is new or changes in a build step is named in a `CODE` tag of its part.

## The voice

"Noor – OrbitX natural": a calm, clear teacher, the same tone from start to end. Plain English, contractions, short sentences.

- Every paragraph ends with `[pause]`, and a longer stop is `[pause 1.2s]`. At most 6 sentences between two pauses, and at most 32 words in a sentence.
- Written for the ear. No symbol, path, address or code name.
- Numbers in words, no digits.
- **Never "card", "cart", "rider" or "writer"**: the voice says them wrong.
- No dash and no semicolon.
- AI is named only in the intro: in the reason why Blood exists, and in the rule about how both stores were built.

| On screen | In the narration |
| --- | --- |
| Next.js, Node.js | Next J S, Node |
| JavaScript, TypeScript, WebAssembly | Java Script, Type Script, Web Assembly |
| SQL, SQLite | S Q L, S Q Lite |
| HTML, CSS, JSX, npm, UI, AI | H T M L, C S S, J S X, N P M, U I, A I |
| 85.0 kB, 200.9 MB | eighty-five kilobytes, two hundred and one |

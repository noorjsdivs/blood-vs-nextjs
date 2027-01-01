# The film

Draws the whole video: 23 parts, 39:54, 1920 × 1080 at 60 pictures a second. It follows our own voice recording word by word. Made in the way of the NoorPay film, with its own look.

Everything on the screen is real: the stores are filmed while they run, the code is photographed in the real VS Code with the repo's files open, terminal lines are what the tools printed, and numbers come from the results table. On a documentation page, the passage that matters stays where it is and lights up, and the rest gets darker.

## Make it again

Needs Node 26, Python 3 with numpy and scipy, FFmpeg, Chrome, VS Code, and the voice files in `video/parts`.

| Step | Command, from `video/film` |
|---|---|
| 1. When each word is spoken | `python3 tools/timing.py 00` (one part) |
| 2. Scenes and subtitles | `node tools/plan.ts`, then `node tools/numbers.ts` |
| 3. Film the stores | `node record/steps.ts <empty folder>` and `node record/stage.ts` |
| 4. Photograph the documentation | `node tools/docs.mjs` |
| 5. Photograph the code in VS Code, one part per run | `node tools/code.ts 03`, and so on up to 14 |
| 6. The moving backgrounds | `node tools/grounds.mjs` |
| 7. Short sounds for what moves, one part per run | `node tools/noises.mjs 00`, and so on up to 22 |
| 8. Check that every scene can be drawn | `node tools/check.mjs` |
| 9. Draw one part, or all | `node tools/draw.mjs 00`, or `node tools/draw.mjs film` |
| 10. Chapters and subtitles for YouTube | `node tools/publish.ts` |

Is there a moment with nothing but the background? `python3 tools/empty.py` lists them.

Only a few seconds changed? `node tools/draw.mjs film 61 95` draws just those pieces again and joins the film.

## Where things are

| Where | What |
|---|---|
| `src/scenes/` | One file per part. A scene starts things by the words of the voice, not by the clock |
| `src/Captions.tsx` | The subtitles. Their letters fade in one by one, as they are spoken |
| `src/theme.ts`, `src/stage.tsx` | Colors, and the moving backgrounds |
| `src/Take.tsx`, `src/Docs.tsx`, `src/Bench.tsx` | The real stores, the documentation, and the editor beside the browser |
| `tools/code.ts`, `tools/vscode/` | Opens VS Code with a temporary profile. Your own settings are only read |
| `src/real/` | Terminal output and results, as they were |
| `out/` | The finished films. Not in Git |

The music is made by `tools/sound.py` from sine waves, so nothing in it is borrowed.

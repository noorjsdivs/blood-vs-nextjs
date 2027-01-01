# Hundred: a sneaker drop, built twice

**[Watch how it was built on YouTube](https://youtu.be/8nPyECoE5eo)**

100 pairs, 1,000 shoppers, the same store in Blood and in Next.js. **Both stores work and look the same**, and the stage shows them side by side.
[RESULTS.md](RESULTS.md) has sizes, memory, lines of code, and the times from a quiet Mac.

- [What it does](shared/SPEC.md) and [the API contract](shared/API.md)
- How they are made: [Blood](../docs/ch08.md), [Next.js](../docs/ch09.md), [the stage](../docs/ch10.md)

## Start the Blood store

Needs Blood 0.0.28 and the Tailwind CLI, as [the main README](../README.md#what-you-need) says.

```sh
cd sneaker-drop/blood
blood pkg fetch
./build.sh
HUNDRED_KEY=demo ./dist/hundred     # http://127.0.0.1:4101
```

## Start the Next.js store

Needs Node 26.

```sh
cd sneaker-drop/next
npm ci
npm run build
HUNDRED_KEY=demo npm start          # http://127.0.0.1:4201
```

## Open the stage

Build both stores first. The stage starts its own two stores, so the ones above can stay open or closed.

```sh
node sneaker-drop/stage/stage.ts    # http://127.0.0.1:4400. Best from 1280 px wide
```

Press "Send in 1,000 shoppers", and afterwards "Every pair" to see all 100 in the order they sold. Ctrl+C stops the stage and its stores. **The numbers on it are for showing, not results:** both stores share one Mac there.

Press "What is happening?" or a reading's name for an explanation. All results with their reasons are at `http://127.0.0.1:4400/results`.

The video's scenes are at `http://127.0.0.1:4400/video`, and the speaker notes for a second window at `http://127.0.0.1:4400/notes`. The arrow keys move both. [The plan](../video/plan/scenes.md) explains the rest.

## Restock

Puts all 100 pairs back. Use port 4201 for Next.js.

```sh
curl -X POST -H "Authorization: Bearer demo" http://127.0.0.1:4101/api/drops/switchback/restock
```

For hot reload, use `./dev.sh` in `blood/` or `npm run dev` in `next/`.

## Check it

The tests use the Playwright from the LiveVote `tests/` folder and your installed Chrome. They start their own stores with their own data.

```sh
tests/run.sh                          # the shared tests on both stores. One store: --project blood or next
tests/stage.sh                        # the stage and the video. Close the stage first
node tests/compare.ts next            # every page and state against the design, 8 widths, 2 themes
node tests/crowd.ts next 1000 --watch # watch 1,000 shoppers empty the shelf
./design/build.sh                     # the design preview
```

## Measure it

Close other apps and plug the Mac in. It waits for free processor time before each pair of runs, and saves how free the Mac was.

```sh
bench/run.sh                          # 10 runs per store, one store at a time
bench/run.sh --all                    # also the 10 clean builds per store
node bench/report.ts --check          # does RESULTS.md match the raw data?
```

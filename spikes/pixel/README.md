# Can Blood run Pixel War?

**Yes, with 1,000 live windows.** Tested on 31 Dec 2026 with Blood 0.0.28 and blood-web `d911f71`. No JavaScript written by us in the app.
The files in `proof/` are our test scripts, not part of it.

| Question | Result |
|---|---|
| Paint on a canvas | Works. A stroke across the whole board in one jump has no gaps: 140 of 140 cells |
| Paint by touch | Works, with a simulated phone in Chrome. Not tried on a real phone |
| Other windows show the same picture | Works. Every one of the 16,000 cells matched, also in a window opened later |
| 1,000 live windows | Works. 1,000 of 1,000 got all 40,000 pixels |
| Smooth while the crowd paints | 60 frames per second in Chrome, the same as with nobody painting |

## With a crowd

200 strokes per second, 20 pixels each, for 10 seconds. One run each on a busy Mac, so these are not benchmarks.

| Live windows | Stroke to other windows (median, 95%) | Server memory after | Lost pixels |
|---|---|---|---|
| 200 (100 strokes per second) | 29 ms, 53 ms | 7.5 MB | 0 |
| 1,000 | 46 ms, 98 ms | 34 MB | 0 |
| 5,000 | 132 ms, 250 ms | 181 MB | 0 in the 1,000 windows that were checked |

The server sends one update every 50 ms, so about 25 ms of each delay is on purpose.

The first try with 5,000 used one test process, which couldn't read fast enough: 335 ms and 648 MB, still with no pixel lost.
The crowd has to be split over several processes for the real measurement.

## Things to know before building

- **Canvas needs one extra framework file.** `blood-canvas2d.min.js` isn't in the packages, so `vendor/` has an unchanged copy (5.6 kB).
  It must be counted in the results.
- **The canvas is empty in the HTML.** The picture arrives with the live connection. A picture drawn by the server is still to be solved,
  in both apps.
- **Memory is kept after a crowd leaves.** Blood stayed at 648 MB when all 5,000 windows had closed.
- **Fast strokes are joined with straight lines,** because Blood gives us one pointer position per event.
- **Not tested here:** saving the board in SQLite, painting by keyboard, Safari and Firefox, and anything in Next.js.

## Try it

```sh
./build.sh
./target/pixel              # http://127.0.0.1:4300
node proof/paint.ts         # paint in real Chrome and compare every pixel
node proof/crowd.ts 1000    # 1,000 live windows, 200 strokes per second
```

`proof/` uses the installed Google Chrome and the packages in `tests/`.

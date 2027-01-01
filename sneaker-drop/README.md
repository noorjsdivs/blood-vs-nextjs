# Hundred: a sneaker drop, built twice

100 pairs, 1,000 shoppers, the same store in Blood and in Next.js. **Both stores work and look the same.** Nothing has been measured yet, so there is no winner here.

- [What it does](shared/SPEC.md) and [the API contract](shared/API.md)
- How they are made: [Blood](../docs/ch08.md), [Next.js](../docs/ch09.md)

## Start the Blood store

Needs Blood 0.0.28 and the Tailwind CLI, the same as [LiveVote](../README.md).

```sh
cd sneaker-drop/blood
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
node tests/compare.ts next            # every page and state against the design, 8 widths, 2 themes
node tests/crowd.ts next 1000 --watch # watch 1,000 shoppers empty the shelf
./design/build.sh                     # the design preview
```

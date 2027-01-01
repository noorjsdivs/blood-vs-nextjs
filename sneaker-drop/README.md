# Hundred: a sneaker drop, built twice

100 pairs, 1,000 shoppers, the same store in Blood and in Next.js. **The Blood store works. The Next.js store isn't built yet**, and the two haven't been compared or measured.

- [What it does](shared/SPEC.md) and [the API contract](shared/API.md)
- [How the Blood store is made](../docs/ch08.md)

## Start the Blood store

Needs Blood 0.0.28 and the Tailwind CLI, the same as [LiveVote](../README.md).

```sh
cd sneaker-drop/blood
./build.sh
HUNDRED_KEY=demo ./dist/hundred     # http://127.0.0.1:4101
```

Put all 100 pairs back:

```sh
curl -X POST -H "Authorization: Bearer demo" http://127.0.0.1:4101/api/drops/switchback/restock
```

`./dev.sh` starts it with hot reload instead.

## Check it

The tests use the Playwright from the LiveVote `tests/` folder and your installed Chrome. They start their own stores with their own data.

```sh
tests/run.sh                          # the shared tests
node tests/compare.ts                 # every page and state against the design, 8 widths, 2 themes
node tests/crowd.ts 1000 --watch      # watch 1,000 shoppers empty the shelf
./design/build.sh                     # the design preview
```

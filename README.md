# LiveVote: Blood vs Next.js

The same live voting app, built twice and measured fairly.

The second example is [Hundred, a live sneaker drop store](sneaker-drop/README.md), also built twice, with both stores on one page.

- [RESULTS.md](RESULTS.md): the numbers, and what they don't prove
- [DIARY.md](DIARY.md): errors, workarounds and surprises
- [shared/SPEC.md](shared/SPEC.md) and [shared/API.md](shared/API.md): what both apps must do
- [docs/](docs/): notes for each video chapter, and [both apps side by side](docs/compare/)
- [video/](video/audio.md): everything for the video: the spoken text, the build step by step, and the scenes
- [FEASIBILITY.md](FEASIBILITY.md) and `spikes/`: the first proof that Blood could do this

| | Version |
|---|---|
| Blood | 0.0.28, with blood-web at `d911f71ef4308dad524a250ea89bcdeea77603f5` |
| Next.js | 16.5.3, React 19.3.1, TypeScript 7.1.2 |
| Tailwind CSS | 4.3.5 in both |

## What you need

An Apple Silicon Mac with Blood 0.0.28 (`curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.28`), Node.js 26, Google Chrome, and `wasm-ld` (it comes with Rust, or `brew install lld`).
Blood also needs the Tailwind program. Run this in the repo folder:

```sh
mkdir -p .tools
curl -fL -o .tools/tailwindcss https://github.com/tailwindlabs/tailwindcss/releases/download/v4.3.5/tailwindcss-macos-arm64
echo "f3f4f5d1727e2b693b8f1c9a1492b5dd87008c86ea286bee1589cb458e6235fc  .tools/tailwindcss" | shasum -a 256 -c -
chmod +x .tools/tailwindcss
```

## Start Blood: http://127.0.0.1:4100

The first build compiles the framework too and takes a few minutes.

```sh
cd apps/blood
blood pkg fetch
./build.sh
./dist/livevote
```

## Start Next.js: http://127.0.0.1:4200

In a second terminal:

```sh
cd apps/next
npm ci
npm run build
npm start
```

Each app makes its own `livevote.db` with 5 polls and 2,000 votes. Delete the file to start again.
For hot reload use `./dev.sh` (Blood) or `npm run dev` (Next.js).

## Test

Build both apps first. The tests start their own servers and databases.

```sh
cd tests
npm ci
npx playwright test
node compare.ts
```

`compare.ts` compares both apps pixel by pixel at 6 widths.

## Measure

Close other apps and plug the Mac in. This takes about 10 minutes, or up to an hour with `--all`, which adds the 10 clean builds.

```sh
bench/run.sh
```

It saves raw data in `bench/results/` and updates the tables in `RESULTS.md`.

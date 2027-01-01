# Blood programming language vs Next.js: the same full-stack app, built twice

[![Subscribe to ReactBD on YouTube](https://img.shields.io/badge/YouTube-Subscribe-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/@reactjsBD?sub_confirmation=1)
[![Follow @reactbd on Medium](https://img.shields.io/badge/Medium-Follow-000000?style=for-the-badge&logo=medium&logoColor=white)](https://medium.com/@reactbd)
[![Join the Discord](https://img.shields.io/badge/Discord-Join-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/emtX5zCUku)
[![Visit reactbd.com](https://img.shields.io/badge/Website-reactbd.com-DC5842?style=for-the-badge&logo=react&logoColor=white)](https://reactbd.com/)
[![Portfolio of Noor Mohammad](https://img.shields.io/badge/Portfolio-Noor%20Mohammad-333333?style=for-the-badge&logo=github&logoColor=white)](https://noormohammad.reactbd.com/)
[![Buy Me a Coffee](https://img.shields.io/badge/Support-Buy%20Me%20a%20Coffee-B8860B?style=for-the-badge&logo=buymeacoffee&logoColor=white)](https://buymeacoffee.com/reactbd)

[![Blood Programming Language Is Actually Insane: the video](video/youtube/thumbnail.jpg)](https://youtu.be/8nPyECoE5eo)

**[Watch the full build on YouTube](https://youtu.be/8nPyECoE5eo)** (40 minutes), by [Noor Mohammad](https://noormohammad.reactbd.com/) from [ReactBD](https://www.youtube.com/@reactjsBD).<br>
New to Blood? Start with the [Blood Language Full Course](https://www.youtube.com/watch?v=wHOxu4rz3fY). I write about it on [Medium](https://medium.com/@reactbd) too.

One live sneaker store, built once in the new [Blood programming language](https://blood-lang.org) and once in [Next.js](https://nextjs.org), with the same design and the same tests. Then both were measured: server memory, speed, bundle size, hot reload and build time.

Blood is a new language from the team behind OpenCode. It compiles to machine code for the server and to WebAssembly for the browser. You can use this repo as a Blood language tutorial: [every build step](video/build.md) starts from an empty folder.

![The same live store built in the Blood programming language and in Next.js, side by side](sneaker-drop/screenshots/both-rush-720.png)

## Blood vs Next.js: the results

| | Blood | Next.js | Better |
|---|---|---|---|
| Server memory, 1,000 live connections | 9.5 MB | 200.9 MB | Blood |
| Orders answered per second | 27,085 | 7,746 | Blood |
| Code sent for the product page | 85.0 kB | 142.5 kB | Blood |
| Code sent for a page that never changes | 0 kB | 140.4 kB | Blood |
| Product page visible on slow 4G | 1,406 ms | 1,336 ms | Next.js |
| Hot reload of an interactive part | 779 ms | 43 ms | Next.js |
| Clean production build | 11.5 s | 2.1 s | Next.js |
| Lines of code | 1,107 | 904 | Next.js |

This is one small store on one Mac (Apple M4 Pro), all on localhost. Both stores were written with Claude, an AI. [All results, and what they don't prove](sneaker-drop/RESULTS.md).

Blood is early pre-alpha, and its web framework is only days old. Use it to learn, not for a product you depend on.

If this project helped you, a star on GitHub helps other people find it.

## What is in here

- [sneaker-drop/](sneaker-drop/README.md): **Hundred**, the store from the video, in Blood and in Next.js
- [video/build.md](video/build.md): every build step from the video, from an empty folder
- [video/](video/audio.md): the spoken text, the plan and the scenes
- [LiveVote](#the-first-example-livevote): a smaller app, also built twice. Its code is in `apps/`, its numbers are in [RESULTS.md](RESULTS.md)
- [DIARY.md](DIARY.md): errors, workarounds and surprises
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

## Start the store

```sh
git clone https://github.com/noorjsdivs/blood-vs-nextjs.git
cd blood-vs-nextjs
```

Blood, at http://127.0.0.1:4101. The first build compiles the framework too and takes a few minutes.

```sh
cd sneaker-drop/blood
blood pkg fetch
./build.sh
HUNDRED_KEY=demo ./dist/hundred
```

Next.js, at http://127.0.0.1:4201, in a second terminal:

```sh
cd sneaker-drop/next
npm ci
npm run build
HUNDRED_KEY=demo npm start
```

`demo` is only an example for your own computer. Choose your own key if you ever put the store online.

To see both side by side with 1,000 shoppers, run `node sneaker-drop/stage/stage.ts` from the repo folder and open http://127.0.0.1:4400. [More about the store](sneaker-drop/README.md)

## The first example: LiveVote

The same live voting app, built twice. What both apps must do: [SPEC.md](shared/SPEC.md) and [API.md](shared/API.md). [Notes](docs/) and [both apps side by side](docs/compare/).

### Start Blood: http://127.0.0.1:4100

The first build compiles the framework too and takes a few minutes.

```sh
cd apps/blood
blood pkg fetch
./build.sh
./dist/livevote
```

### Start Next.js: http://127.0.0.1:4200

In a second terminal:

```sh
cd apps/next
npm ci
npm run build
npm start
```

Each app makes its own `livevote.db` with 5 polls and 2,000 votes. Delete the file to start again.
For hot reload use `./dev.sh` (Blood) or `npm run dev` (Next.js).

### Test

Build both apps first. The tests start their own servers and databases.

```sh
cd tests
npm ci
npx playwright test
node compare.ts
```

`compare.ts` compares both apps pixel by pixel at 6 widths.

### Measure

Close other apps and plug the Mac in. This takes about 10 minutes, or up to an hour with `--all`, which adds the 10 clean builds.

```sh
bench/run.sh
```

It saves raw data in `bench/results/` and updates the tables in `RESULTS.md`.

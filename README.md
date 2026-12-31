# LiveVote: Blood vs Next.js

The same live voting app, built twice and measured fairly. **Status: Phase 1 done (spec and design preview). The apps are not built yet.**

- [FEASIBILITY.md](FEASIBILITY.md): what works in Blood, with proof
- [shared/SPEC.md](shared/SPEC.md) and [shared/API.md](shared/API.md): what both apps must do
- [design/screenshots/](design/screenshots/): preview of the poll page
- [DIARY.md](DIARY.md): errors, workarounds and surprises
- [docs/](docs/): notes for each video chapter

## Run the Phase 0 spikes (Apple Silicon Mac)

You need Blood 0.0.28 and `wasm-ld` (from Rust, or `brew install lld`). Then get Tailwind:

```sh
mkdir -p .tools
curl -fL -o .tools/tailwindcss https://github.com/tailwindlabs/tailwindcss/releases/download/v4.3.5/tailwindcss-macos-arm64
echo "f3f4f5d1727e2b693b8f1c9a1492b5dd87008c86ea286bee1589cb458e6235fc  .tools/tailwindcss" | shasum -a 256 -c -
chmod +x .tools/tailwindcss
```

Then fetch the pinned packages, build and start:

```sh
cd spikes
blood pkg fetch
./build.sh
./target/spike-server
```

Open http://127.0.0.1:4100 in two windows.

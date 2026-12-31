#!/bin/sh
# Builds the Phase 0 spikes. Needs Blood 0.0.28, Tailwind standalone 4.3.5 and wasm-ld.
set -eu
cd "$(dirname "$0")"
export PATH="$HOME/.blood/bin:$PATH"
TAILWIND="${TAILWIND:-../.tools/tailwindcss}"
if [ -z "${BLOOD_WASM_LD:-}" ] && ! command -v wasm-ld >/dev/null; then
  BLOOD_WASM_LD="$(rustc --print sysroot)/lib/rustlib/aarch64-apple-darwin/bin/gcc-ld/wasm-ld"
  export BLOOD_WASM_LD
fi
mkdir -p target/assets
"$TAILWIND" -i styles.css -o target/assets/app.css --minify
blood --frozen build spike.wasm.bw_call -o target/assets/app.wasm --emit cdylib --target wasm32-unknown-unknown --opt z --lto full & W=$!
blood --frozen build spike.server.main -o target/spike-server & S=$!
wait $W; wait $S

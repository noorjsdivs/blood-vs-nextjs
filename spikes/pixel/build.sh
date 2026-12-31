#!/bin/sh
# Builds the Pixel War spike. Run ./target/pixel from this folder afterwards.
set -eu
cd "$(dirname "$0")"
export PATH="$HOME/.blood/bin:$PATH"
if [ -z "${BLOOD_WASM_LD:-}" ] && ! command -v wasm-ld >/dev/null; then
  BLOOD_WASM_LD="$(rustc --print sysroot)/lib/rustlib/aarch64-apple-darwin/bin/gcc-ld/wasm-ld"
  export BLOOD_WASM_LD
fi
mkdir -p target/assets
cp app.css vendor/blood-canvas2d.min.js target/assets/
blood --frozen build pixel.wasm.bw_call -o target/assets/app.wasm --emit cdylib --target wasm32-unknown-unknown --opt z --lto full & W=$!
blood --frozen build pixel.server.main -o target/pixel & S=$!
wait $W; wait $S

#!/bin/sh
# Production build. Everything the app needs ends up in dist/.
set -eu
cd "$(dirname "$0")"
. ./env.sh
rm -rf dist
mkdir -p dist/assets dist/fonts
cp ../../shared/fonts/*.woff2 dist/fonts/
cp ../../shared/schema.sql ../../shared/seed.sql dist/
wasm() { blood --frozen build "livevote.wasm.$1.bw_call" -o "dist/assets/$1.wasm" --emit cdylib --target wasm32-unknown-unknown --opt z --lto full; }
"$TAILWIND" -i styles.css -o dist/assets/app.css --minify
wasm poll & A=$!
wasm create & B=$!
blood --frozen build livevote.server.main -o dist/livevote & C=$!
wait $A; wait $B; wait $C

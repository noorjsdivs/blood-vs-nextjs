#!/bin/sh
# Production build. Everything the store needs ends up in dist/.
set -eu
cd "$(dirname "$0")"
. ./env.sh
mkdir -p dist/assets dist/fonts dist/shoes
cp ../../shared/fonts/*.woff2 dist/fonts/
cp ../shared/shoes/*.svg dist/shoes/
cp ../shared/schema.sql ../shared/seed.sql dist/
"$TAILWIND" -i styles.css -o dist/assets/app.css --minify
blood --frozen build hundred.wasm.wall.bw_call -o dist/assets/wall.wasm --emit cdylib --target wasm32-unknown-unknown --opt z --lto full & A=$!
blood --frozen build hundred.server.main -o dist/hundred & B=$!
wait $A; wait $B

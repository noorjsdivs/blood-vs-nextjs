#!/bin/sh
# Development server with hot reload. PORT (4101) and HUNDRED_DB work as in production.
set -eu
cd "$(dirname "$0")"
. ./env.sh
mkdir -p dist-dev/assets dist-dev/fonts dist-dev/shoes "$HOME/.cache/hundred-dev$(echo "$PWD" | tr / -)"
cp ../../shared/fonts/*.woff2 dist-dev/fonts/
cp ../shared/shoes/*.svg dist-dev/shoes/
cp ../shared/schema.sql ../shared/seed.sql dist-dev/
"$TAILWIND" -i styles.css -o dist-dev/assets/app.css
blood --frozen build hundred.dev.main -o dist-dev/dev
"$TAILWIND" -i styles.css -o dist-dev/assets/app.css --watch=always &
TW=$!
./dist-dev/dev &
DEV=$!
trap 'kill $TW $DEV 2>/dev/null' INT TERM
wait $DEV || true
kill $TW 2>/dev/null || true

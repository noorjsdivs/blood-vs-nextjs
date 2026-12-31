#!/bin/sh
# Development server with hot reload. PORT (4100) and LIVEVOTE_DB work as in production.
set -eu
cd "$(dirname "$0")"
. ./env.sh
mkdir -p dist-dev/assets dist-dev/fonts "$HOME/.cache/livevote-dev"
cp ../../shared/fonts/*.woff2 dist-dev/fonts/
cp ../../shared/schema.sql ../../shared/seed.sql dist-dev/
"$TAILWIND" -i styles.css -o dist-dev/assets/app.css
[ -x dist-dev/dev ] || blood --frozen build livevote.dev.main -o dist-dev/dev
"$TAILWIND" -i styles.css -o dist-dev/assets/app.css --watch=always &
TW=$!
trap 'kill $TW 2>/dev/null' EXIT INT TERM
./dist-dev/dev

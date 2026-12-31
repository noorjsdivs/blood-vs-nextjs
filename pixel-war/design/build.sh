#!/bin/sh
# Builds the design preview into dist/, checks it and takes the pictures in screenshots/.
set -eu
cd "$(dirname "$0")"
node render.mjs
../../.tools/tailwindcss -i preview.css -o dist/preview.css --minify 2>/dev/null
node check.ts

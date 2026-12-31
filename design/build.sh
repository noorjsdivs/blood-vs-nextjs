#!/bin/sh
# Build the preview, then check every state at every width. Arguments: screenshots to save.
set -e
cd "$(dirname "$0")/.."
node design/render.mjs
.tools/tailwindcss -i design/preview.css -o design/dist/preview.css --minify
node design/shoot.mjs "$@"

#!/bin/sh
# Runs the stage's own tests. Close the stage first: they start their own on the same port.
cd "$(dirname "$0")" && exec ../../tests/node_modules/.bin/playwright test -c stage.config.ts "$@"

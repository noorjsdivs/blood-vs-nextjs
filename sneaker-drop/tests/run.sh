#!/bin/sh
# Runs the shared tests against the built stores. Extra words go to Playwright, for example: tests/run.sh -g keyboard
cd "$(dirname "$0")" && exec ../../tests/node_modules/.bin/playwright test -c playwright.config.ts "$@"

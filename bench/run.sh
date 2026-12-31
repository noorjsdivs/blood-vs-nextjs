#!/bin/sh
# Runs every measurement, one at a time. Close other apps first and plug the Mac in.
#   bench/run.sh          about 10 minutes
#   bench/run.sh --all    also the 10 clean builds, about 40 minutes
set -eu
cd "$(dirname "$0")/.."
(cd apps/blood && ./build.sh >/dev/null)
(cd apps/next && npm run build >/dev/null)
for name in lines size memory lcp latency burst reload; do node "bench/$name.ts"; done
node bench/build.ts repeat
if [ "${1:-}" = "--all" ]; then node bench/build.ts clean; fi
node bench/report.ts

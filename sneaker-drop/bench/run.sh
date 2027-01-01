#!/bin/sh
# Runs every measurement, one at a time, 10 runs per store. Close other apps first and plug the Mac in.
#   bench/run.sh          everything except the clean builds
#   bench/run.sh --all    also the 10 clean builds per store, which can take an hour
# Before each pair of runs it waits until at least 40% of the processor is free, for 3 minutes at most.
set -eu
cd "$(dirname "$0")/.."
if curl -s -o /dev/null http://127.0.0.1:4400; then echo "Close the stage first."; exit 1; fi
blood/build.sh >/dev/null
(cd next && npm run build >/dev/null)
for name in lines deploy size live load busy reload; do node "bench/$name.ts"; done
node bench/why.ts
node bench/build.ts repeat
if [ "${1:-}" = "--all" ]; then node bench/build.ts clean; fi
node bench/report.ts

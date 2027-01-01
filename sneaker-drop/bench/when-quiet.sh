#!/bin/sh
# Waits until the Mac has been quiet for a whole minute, then runs all timed tests, one at a time.
# Later, each pair of runs waits up to 20 minutes for a quiet Mac. Gives up after 12 hours without a quiet minute.
cd "$(dirname "$0")/.."
quiet=0; tries=0
while [ $quiet -lt 6 ]; do
  tries=$((tries + 1))
  [ $tries -gt 4320 ] && { echo "The Mac was never quiet for a minute. Nothing was measured."; exit 1; }
  # The second look covers the last 8 seconds. The first one covers the time since the Mac started.
  free=$(top -l 2 -s 8 -n 0 | awk '/CPU usage/ { f = $7 } END { print int(f) }')
  # An open stage means somebody is using the stores, so that isn't quiet either.
  if [ "$free" -ge 40 ] && ! curl -s -o /dev/null http://127.0.0.1:4400; then quiet=$((quiet + 1)); else quiet=0; fi
  sleep 2
done
echo "quiet since $(date)"
export BENCH_PATIENCE=1200
failed=0
for test in live load busy reload "build repeat" "build clean"; do
  set -- $test
  echo "== $test, $(date)"
  node "bench/$1.ts" ${2:-} || { echo "FAILED: $test"; failed=1; }
done
node bench/report.ts
echo "finished $(date)"
exit $failed

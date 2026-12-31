#!/bin/sh
# Proves the six Phase 0 points over HTTP. Run from spikes/ after building.
set -u
B=http://127.0.0.1:4100
DB=target/proof.db
rm -f "$DB" "$DB-wal" "$DB-shm"
start() { ./target/spike-server --port 4100 --db "$DB" 2>>target/server-run.log & PID=$!; for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do curl -fs -o /dev/null $B/about && return; sleep 0.1; done; echo "server did not start"; tail target/server-run.log; exit 1; }
trap 'kill $PID 2>/dev/null' EXIT
start
vote() { curl -s -X POST -H "Origin: $B" -H "Sec-Fetch-Site: same-origin" $B/api/vote; }
echo "1. SSR: number in the HTML before any script"
vote; echo; vote; echo; vote; echo
curl -s $B/ | grep -o '<output[^>]*>[0-9]*</output>'
echo "2. Island tags on /"; curl -s $B/ | grep -o '<script[^>]*>\|data-bw-src="[^"]*"\|data-bw-feat="[^"]*"'
echo "3. SQLite survives a restart"
kill $PID; wait $PID 2>/dev/null; start
curl -s $B/ | grep -o '<output[^>]*>[0-9]*</output>'
echo "   system sqlite3 reads the same file: $(sqlite3 "$DB" 'select count(*) from votes') rows, integrity $(sqlite3 "$DB" 'pragma integrity_check')"
echo "4. SSE pushes a vote to an open stream"
curl -sN -m 2 $B/live > target/sse.txt & C=$!; sleep 0.5; vote >/dev/null; wait $C; cat target/sse.txt
echo "5. 200 votes at once"
A=$(sqlite3 "$DB" 'select count(*) from votes')
seq 200 | xargs -P 200 -I{} curl -s -o /dev/null -w '%{http_code}\n' -X POST -H "Origin: $B" -H "Sec-Fetch-Site: same-origin" $B/api/vote | sort | uniq -c
echo "   before $A, after $(sqlite3 "$DB" 'select count(*) from votes'), page says $(curl -s $B/ | grep -o '<output[^>]*>[0-9]*' | grep -o '[0-9]*$')"
echo "6. /about: script tags = $(curl -s $B/about | grep -c '<script'), wasm refs = $(curl -s $B/about | grep -c wasm)"
curl -s $B/about; echo
echo "7. Cross-site vote is refused: $(curl -s -o /dev/null -w '%{http_code}' -X POST -H 'Origin: http://evil.test' -H 'Sec-Fetch-Site: cross-site' $B/api/vote)"
echo "8. Bytes on the wire (Accept-Encoding: gzip, br)"
BOOT=$(curl -s $B/ | grep -o '/assets/blood-boot[^"]*js' | head -1)
NET=$(curl -s $B$BOOT | grep -o 'blood-net[^"]*js' | head -1)
for p in / /about /assets/app.css /assets/app.wasm "$BOOT" "/assets/$NET"; do
  printf '%-48s ' "$p"; curl -s -o /dev/null -D target/h.txt -w '%{size_download} B ' -H 'Accept-Encoding: gzip, br' "$B$p"; E=$(grep -i '^content-encoding' target/h.txt | tr -d '\r'); echo "${E:-(uncompressed)}"
done
echo "9. Server memory (RSS): $(ps -o rss= -p $PID) KB"

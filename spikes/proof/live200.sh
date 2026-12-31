#!/bin/sh
# 200 open SSE streams, one vote: how many streams receive it? Run from spikes/.
B=http://127.0.0.1:4100
rm -rf target/sse target/live.db target/live.db-wal target/live.db-shm; mkdir -p target/sse
./target/spike-server --port 4100 --db target/live.db 2>/dev/null & P=$!
sleep 1; echo "RSS idle: $(ps -o rss= -p $P) KB"
for i in $(seq 200); do curl -sN -m 7 $B/live > target/sse/$i.txt & done
sleep 3; echo "RSS with 200 streams: $(ps -o rss= -p $P) KB"
curl -s -X POST -H "Origin: $B" -H "Sec-Fetch-Site: same-origin" $B/api/vote; echo
sleep 5; echo "streams that got the vote: $(grep -l '^data: 1' target/sse/*.txt | wc -l | tr -d ' ')"
kill $P

# LiveVote API contract

Both apps answer these requests with the same status, headers and JSON. The shared tests check it.

| | Blood | Next.js |
|---|---|---|
| Address | `http://127.0.0.1:4100` | `http://127.0.0.1:4200` |

## Pages

| Path | Answer |
|---|---|
| `GET /` | Poll list, newest first (`id` descending) |
| `GET /p/{id}` | Poll page with real numbers in the HTML. Unknown id: 404 page |
| `GET /new` | Create form |
| `GET /about` | Static page |

## Tally

The one shape used for poll results, everywhere.

```json
{ "id": 1, "version": 7, "closed": false, "total": 684,
  "options": [ { "id": 1, "votes": 118 }, { "id": 2, "votes": 207 } ] }
```

- `options` is in `position` order.
- `version` goes up by 1 with every saved vote, inside the same transaction. A client ignores a
  tally whose `version` is lower than the one it shows, so late messages can't move bars backwards.

## POST /api/polls/{id}/vote

Request: `Content-Type: application/json`, body `{ "option": 3 }` (an option id).

| Status | When | Body |
|---|---|---|
| 200 | Saved, changed, or same choice again | A tally |
| 400 | Body isn't valid JSON of this shape | `{ "error": "bad_request" }` |
| 403 | Request came from another site | `{ "error": "forbidden" }` |
| 404 | No such poll | `{ "error": "not_found" }` |
| 409 | Poll is closed | `{ "error": "closed" }` |
| 422 | Option isn't in this poll | `{ "error": "bad_option" }` |

If the browser has no valid `voter` cookie, a 200 sets one.
Choosing the same option again changes nothing: `version` stays the same and nothing is sent to other windows.

In one write transaction (`BEGIN IMMEDIATE`): check the poll is open, check the option belongs to it,
insert or update the vote, raise `version`, count. Send the live event only after commit.

```sql
INSERT INTO votes (poll_id, voter, option_id, voted_at) VALUES (?, ?, ?, ?)
ON CONFLICT (poll_id, voter) DO UPDATE SET option_id = excluded.option_id, voted_at = excluded.voted_at;
```

## POST /api/polls

Request: `{ "question": "…", "options": ["…", "…"] }`

| Status | When | Body |
|---|---|---|
| 201 | Created | `{ "id": 6 }` |
| 400 / 403 | As above | As above |
| 422 | Validation failed | `{ "errors": [ { "field": "question", "message": "…" } ] }` |

`field` is `question`, `options` (the whole list) or `options.0` to `options.5` (the row as typed).
All errors come back together, in form order.

### Validation

Trim ASCII spaces, tabs and line breaks from both ends first. Count Unicode code points.
Rows left blank are skipped. The same rules run in the browser and on the server.

| Rule | Field | Message |
|---|---|---|
| Question is blank | `question` | Write a question. |
| Question over 140 | `question` | Keep the question to 140 characters or fewer. |
| Fewer than 2 filled options | `options` | Add at least 2 options. |
| More than 6 options | `options` | Use 6 options or fewer. |
| Option over 60 | `options.N` | Keep this option to 60 characters or fewer. |
| Same as an earlier option, ignoring A–Z case | `options.N` | This option is already in the list. |

## GET /api/polls/{id}/live

Server-Sent Events, `Content-Type: text/event-stream`, `Cache-Control: no-cache`. Unknown poll: 404.

```
event: tally
id: 7
data: {"id":1,"version":7,"closed":false,"total":684,"options":[…]}
```

- The current tally is sent straight after connecting, so a window that was offline catches up at once.
- After that, one event per saved vote. Votes are not grouped or delayed.
- A comment line every 15 seconds keeps the connection open.
- This response is not compressed.

## Cookies

| Name | Value | Attributes |
|---|---|---|
| `voter` | 32 lowercase hex characters from a secure random source | `Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax` |
| `theme` | `dark` or `light` | `Path=/; Max-Age=31536000; SameSite=Lax` |

Any other value counts as no cookie. `Secure` is left out because both apps run on plain localhost.

## Theme button

Blood only: `POST /theme` with form field `theme` (`dark` or `light`) sets the cookie and answers 303 back to the page it came from
(same-site paths only, otherwise `/`). Next.js sets the same cookie in the browser. Other values: 400.

## Request safety

All POST routes refuse requests from other sites with 403, using `Sec-Fetch-Site` and by comparing
`Origin` with `Host`. No CORS headers are sent.

## Running

| Variable | Meaning |
|---|---|
| `LIVEVOTE_DB` | Path to the SQLite file. If it doesn't exist, run `schema.sql` then `seed.sql` |
| `PORT` | Replaces the port above |

There are no test-only routes. Tests reset an app by starting it with a new database file.

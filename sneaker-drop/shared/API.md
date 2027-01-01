# Hundred: API contract

Both apps answer these requests with the same status, headers and bodies. The shared tests check it.

| | Blood | Next.js | Stage |
|---|---|---|---|
| Address | `http://127.0.0.1:4101` | `http://127.0.0.1:4201` | `http://127.0.0.1:4400` |

## Pages

| Path | Answer |
|---|---|
| `GET /` | All drops, by `id` |
| `GET /drops/{slug}` | The drop with real stock in the HTML. `?late=42` adds the "too late" message if 42 is a real size. Unknown slug: 404 page |
| `GET /drops/{slug}/pairs/{n}` | That order, if the `shopper` cookie matches. Otherwise the 404 page |
| `GET /drops/{slug}/record` | All 100 pairs of the drop, and which of them are sold. Unknown slug: 404 page |
| `GET /about` | Static page |
| `GET /shoes/{slug}.svg`, `GET /fonts/…` | Files, the same bytes in both |

## POST /api/drops/{slug}/buy

A normal form post: `Content-Type: application/x-www-form-urlencoded`, body `size=42`.

| Status | When | Where it leads |
|---|---|---|
| 303 | Bought | `/drops/{slug}/pairs/38` |
| 303 | This browser already has a pair | The same page, for the pair it has |
| 303 | No pair left in that size | `/drops/{slug}?late=42` |
| 303 | The drop isn't open | `/drops/{slug}` |
| 400 | No size, or not a size of this shoe | |
| 403 | The request came from another site | |
| 404 | No such drop | |

If the browser has no valid `shopper` cookie, the answer sets one.

In one write transaction (`BEGIN IMMEDIATE`), in this order:

1. If this shopper has an order for this drop, stop and use its pair number.
2. Take a pair. If no row changed, stop: too late.
   ```sql
   UPDATE stock SET unsold = unsold - 1 WHERE drop_id = ? AND size = ? AND unsold > 0;
   ```
3. The pair number is `sum(made) - sum(unsold)` for the drop, read after step 2.
4. Insert the order and raise `drops.version` by 1.

Tell the live windows only after commit.

## GET /api/drops/{slug}/live

Server-Sent Events, `Content-Type: text/event-stream`, `Cache-Control: no-cache`, not compressed. Unknown slug: 404.

```
event: stock
data: {"version":37,"unsold":[3,4,6,8,9,11,9,7,4,2],"here":412}
```

- `unsold` has one number per size, smallest size first. `here` is the number of open connections for this drop, this one included.
- Sent straight after connecting, then when something changed, at most once every 50 ms per connection. Changes in between are joined into one event.
- A client ignores the stock of an event whose `version` is lower than the one it shows.
- A comment line every 15 seconds keeps the connection open.

## POST /api/drops/{slug}/restock

For the shop owner. The stage uses it. Header `Authorization: Bearer {HUNDRED_KEY}`, no body.
Deletes the drop's orders, puts every size back to `made`, raises `version` by 1, in one transaction. Answers 204.
Wrong or missing key: 401. If the server was started without `HUNDRED_KEY`: 404. This one isn't refused for coming from another program, because the key protects it.

## Cookies

| Name | Value | Attributes |
|---|---|---|
| `shopper` | 32 lowercase hex characters from a secure random source | `Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax` |
| `theme` | `dark` or `light` | `Path=/; Max-Age=31536000; SameSite=Lax` |

Browsers share cookies between ports, so both stores see the same `shopper`. Their databases are separate, so this changes nothing.

## Request safety

`buy` and `/theme` refuse other sites the way LiveVote does, with `Sec-Fetch-Site` and `Origin` against `Host`. No CORS headers.
Both stores may be shown inside the stage's page: `Content-Security-Policy: frame-ancestors 'self' http://127.0.0.1:4400`.
Every page also sends `Origin-Agent-Cluster: ?1`. It gives each store its own browser thread inside the stage, so neither can hold up the other.

## Running

| Variable | Meaning |
|---|---|
| `HUNDRED_DB` | Path to the SQLite file. If it doesn't exist, run `schema.sql` then `seed.sql` |
| `HUNDRED_KEY` | Turns restocking on. The stage makes a new random one each time it starts the stores. Never saved in the repo |
| `PORT` | Replaces the port above |

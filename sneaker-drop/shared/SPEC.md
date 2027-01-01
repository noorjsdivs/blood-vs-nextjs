# Hundred: specification

A sneaker store that sells 100 pairs of each shoe, built twice. Someone using it must not be able to tell which one is open.
If the two apps differ, this file decides which is right. HTTP details are in [API.md](API.md).

The [LiveVote rules](../../shared/SPEC.md) for the theme button, accessibility and layout apply here too. This file only lists what is new.

## Folders

| Folder | What |
|---|---|
| `shared/` | `store.css`, shoes, `schema.sql`, `seed.sql`, this file. The base theme and fonts come from `../shared` |
| `design/` | Preview pages. The class names in `design/render.mjs` are the reference markup |
| `blood/`, `next/` | The two stores |
| `stage/` | The side-by-side page and the crowd. Ours, not part of either app, never counted in the results |
| `tests/`, `bench/` | One test suite and one set of measurements for both |

## Rules for both

- Pages arrive with real stock in the HTML. No spinner, no placeholder.
- **Buying is a plain HTML form.** It works before any code has loaded, and with code turned off. The code only makes the stock live.
- Never sell pair 101. Stock and order are saved in one database transaction.
- One pair per browser per drop, using a cookie. Trying again shows the pair you already have.
- Stock changes are sent with Server-Sent Events, grouped so that a window gets at most one message every 50 ms. Both use a steady 50 ms beat and not two different methods, so a delay compares the stacks and not the grouping.
- Each app is one server process. SQLite settings are the ones LiveVote uses.
- Blood: no JavaScript written by us. Next.js: Server Components by default, one small client component for the live part.
- Prices are whole dollars. This is a demo: no payment page, no address, nothing ships, and the page says so.

## Color

The interface is black, white and lime. **Lime means yours:** the size you picked, the Buy button, and the label of the pair you bought.
All other color comes from the shoes and the backdrop each one is shown on. Backdrops are the same in both themes.

## On every page

The header, and a footer: "Hundred is a demo. No payment is taken and nothing ships." with a link to "How a drop works". The main part fills the window below the header (`first-screen`), so the footer and the shoe's details start below the fold.

## Home `/`

Heading: "100 pairs of each shoe. No second run.", and one line that says how it goes. The open drop is large, the others small. The whole block is one link.
Under each shoe: "63 pairs left", "Sold out", or the text in `opens`. Correct when the page loads, not live.

## Drop `/drops/{slug}`

**Layout.** Below 640 px: shoe, stock, sizes, and the Buy button fixed at the bottom within thumb reach. From 640 px: shoe on the left, stock on the right.
640 and not 768, because half of a 1440 screen is 720.

**The wall.** One column per size, one box per pair, 100 boxes. It is also the size picker: each column is the label of a radio button.
A sold box lifts off and fades in 300 ms, always from the top of its column, and leaves its outline. Only `transform` and `opacity` move.
Nothing moves on load, or with reduced motion.

| State | Text beside "EU size" | Button |
|---|---|---|
| Nothing picked | Pick one. Each box is one pair. | Buy for $140 |
| Size picked | Size 42: 9 pairs left. | Buy size 42 for $140 |
| Your size sells out while you look | **Pick another size.** | Size 42 just sold out (disabled) |
| Someone was faster | **Too late for 42. Pick another.** | Buy for $140 |
| You have a pair | | "Pair 38 is yours." and "See your order" |
| Sold out | | "All 100 are gone." and "See every pair" |
| Not open yet | | "This drop hasn't opened yet." |

- Without code the button always says "Buy for $140", and the browser itself asks for a size.
- A size with no pairs can't be picked. Its number is crossed out.
- "412 people here" counts open live connections. The HTML already counts the person asking for the page, so the number doesn't jump when the page connects. While the connection is down it says "Reconnecting. Stock may be out of date."
  Buying still works then. Retries never stop.
- A sold-out drop stays live, because a restock can bring it back.

**Accessibility.** Each radio is labelled "Size 42, 9 pairs left" or "Size 42, sold out". Arrow keys move between sizes. The boxes are decoration.
A polite live region says "63 pairs left." at most once every 10 seconds, only after a change. The two bold messages are alerts.

**Below the fold**, rendered on the server and never in the browser's code: the shoe's story and materials from the database, a size guide, and a link to every pair.

## Every pair `/drops/{slug}/record`

All 100 pair numbers in the order they sold, each with its size. Sold pairs are filled, the others are outlines, and yours is lime. Correct when the page loads, not live. Neither store adds its own script to it.
One line sums it up: "46 sold, 54 left. The newest sold 28 seconds after the first." or "All 100 sold in 41 seconds." Times are whole seconds, then minutes from 2 minutes, then hours from 2 hours.
Paperboy comes sold out, with 100 orders in `seed.sql` (made by `make-seed.mjs`).

After a rush this page is the proof: no number is missing, and the database can't hold one twice.

## Your pair `/drops/{slug}/pairs/{n}`

"Pair 38 of 100 is yours", then the label from the end of the box: shoe, size, price. Only the buyer's browser can open it. Anyone else gets the 404 page.

## How it works `/about`

Static: a drop in four steps with small drawn walls, four questions, and what this version is made of. The same in both apart from the stack's name and its parts. This is the "0 KB JavaScript" page: neither app adds its own script to it.

## The stage

`node stage/stage.ts` opens on `http://127.0.0.1:4400` and shows both running stores next to each other. From 1280 px everything fits one screen.
In a narrower window both stores stay next to each other in their phone layout, never under 360 px wide and then shown smaller, and the controls and readings move below.

**Send in shoppers.** 10, 200 or 1,000. The same shoppers go to both stores at the same moment: same order, same sizes, same timing, from a fixed list.
They connect within 3 seconds. Orders start slowly and build up over 20 seconds: after `t` seconds, `(t / 20)²` of them have ordered.
With 1,000 shoppers the 100th order comes after about 6 seconds, and with 200 after about 14. A shopper who is too late tries one other size.
The shoppers run in their own processes, outside both servers.

Both stores are restocked first, so every run starts the same. Nobody orders until everyone is connected to both stores. The shoppers leave 3 seconds after the last order.

**What you see.** Above each store stands its name. In the middle of the bar, both stores share one row per reading, with a bar for each. Lower is better in every row.
On the right, four steps say where the rush is: 100 pairs on each shelf, the shoppers arrive, they all want to buy, everybody has an answer.

**Hide names** calls them Store A and Store B and hides the readings, for the opening of the video. Nothing on the stage says which is which then.

**What is happening?** opens a window with one sale in four steps. Clicking a reading's name opens the same window with its measured result and the reason. Both are off while the names are hidden.

**Results**, at `/results`, shows every measured number, who is better and why, what a number is made of, what isn't measured yet, and what none of it proves. Numbers come from `bench/results`, and the limits from `RESULTS.md`.

**Every pair** opens each store's list of all 100 pairs, as the proof after a rush.

**Restock** puts all 100 pairs back, and sends the shoppers away if they are still there. **Try slow 4G** loads both again at the same moment, with an empty cache,
through a slow connection made by the stage: 150 ms there and back, 1.6 Mbit/s down, 0.75 Mbit/s up, for each store. The next crowd or restock goes back to the normal connection.

The stage starts its own two stores with new databases, and stops them at the end. It uses the same crowd list as `tests/crowd.ts`. One line under the steps says what is happening.
A reading that hasn't been measured yet says "not yet".

| Reading | How it is measured, the same way for both |
|---|---|
| Live stock on slow 4G | From the start of the reload until the page's request for live stock reaches the store. The page is visible before that, and buying already works |
| Until others see a sale | From a shopper sending an order until a different shopper's connection shows that pair as sold. Middle value of the last 50 sales. Includes the wait of up to 50 ms |
| Memory of the server | The server and all its child processes, as Activity Monitor shows them, read about once a second |
| Pairs sold twice | Orders confirmed beyond 100, plus any pair number given out twice. Must stay 0 |

**The stage is for showing, not for the results.** Both stores share one Mac there and slow each other down. The numbers in `RESULTS.md` come from
`bench/`, one store at a time.

### The video walkthrough

`/video` shows the scenes of `video/plan/scenes.md` full screen, moved with the arrow keys. `/notes` shows the plan's words for the current scene in a second window, and can move both.
Nothing in them is typed in twice: numbers come from `bench/results`, code from the stores, notes from the plan. A time without a valid result says "Not measured yet".

## Tests, on both stores

Buy with and without JavaScript. One pair per browser. The last pair with two buyers at once. 1,000 orders for 100 pairs: exactly 100 sold, pair numbers 1 to 100, none twice.
Stock moves in a second window. Your size sells out while you look. Reconnect after the server restarts, with the stock kept. Restock. Someone else's pair page is a 404.
Theme, keyboard only, no sideways scroll at 360, 390, 768, 1024, 1440 and 1920 px, and at 720 and 960 for the stage.

## Measurements

The LiveVote list again (code sent, load time, memory, hot reload, build, deploy size, lines), with memory and delay at 200 and 1,000 connections, plus orders answered per second.
10 runs each, alternating, production builds, median and range. Times count only from a quiet Mac: at least 18 of 20 runs must start with 40% of the processor free. Whoever wins, the table says so.

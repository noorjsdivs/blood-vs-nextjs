# Blood, live in every window: narration

**Part 06** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Blood · **Follows:** Blood, selling a pair · **Leads into:** Blood, the pages that never change
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/blood-live.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 06 Blood, live in every window |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 2:10 of voice (383 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Take the box away in every open window, with one message for many sales |
| Must mention | two windows that don't agree · a hundred thousand messages · a mark and a heartbeat · fifty milliseconds · the hub and the ticker are ready-made · a store shouldn't lie · one line listens · screen readers · restock |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 6`. It makes `video/parts/06-blood-live/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 6. Blood: live in every window](../../build.md#step-6), with all the code |
| New lines | 172 in 4 files |
| Files | `blood/server/db.blood` (+17) · `blood/server/main.blood` (+39) · `blood/ui/wall.blood` (+36) · `blood/server/pulse.blood` (new) |
| Copied | Nothing |
| Commands | `./build.sh` · `HUNDRED_KEY=demo ./dist/hundred` |
| Checkpoint | A sale takes a box away in every open window. Restocking brings all 100 back. |

## Narration

```text
Here are two windows, side by side. I buy a pair on the left. And on the right, nothing happens. That's wrong, because that box is gone. [pause]

We could tell every window about every sale. But think about the rush. A hundred sales in a few seconds, times a thousand windows. That's a hundred thousand messages, and most of them are old when they arrive. So we do something smarter. [pause]

A sale only leaves a mark. It says that something changed here. And every fifty milliseconds, a heartbeat looks at the marks. If there is one, it reads the stock once, and sends one message to everybody. [pause]

So ten sales in the same moment become one message. You wait fifty milliseconds at most, and nobody can see that. [pause]

Blood helps a lot here. The framework already has a hub that knows every open connection, and a ticker that calls us again and again. We write what happens on each tick. [pause] And this lock around the marks is there because more than one thing can touch them. [pause]

In the server, we add the live address. When a window connects, it gets the current stock first. So a window that lost its connection is up to date, the moment it comes back. [pause]

In the browser, the wall gets two new messages. The first one is live, for everything that arrives. The connection is open, there's a new stock, or the connection is lost. For the last one, we tell people that the stock may be old. A store shouldn't lie. [pause]

And this is the whole live connection. It's one line that says, listen to this address, for the event called stock. Connecting again after a break is the framework's job. [pause]

The second message is for people who use a screen reader. They hear the stock too, but at most every ten seconds. Nobody wants to hear a hundred sales read aloud. [pause]

There's also a new address for the owner, and it's called restock. It needs a secret key, and it puts all hundred pairs back. [pause]

We build it, and we start it with a key, so that we can restock. Open the same two windows as before. [pause]

Now I buy on the left, and the box falls on the right. I didn't touch that window. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "Here are two windows," | Two windows next to each other. A pair is bought on the left, and nothing happens on the right |
| 2 | 0:09 | "We could tell every" | One sale sends a letter to each of a thousand windows, and a hundred sales fill the sky with letters |
| 3 | 0:23 | "A sale only leaves" | VS Code: `blood/server/pulse.blood`. The marks, and what happens on each tick |
| 4 | 0:36 | "So ten sales in" | Ten sales fall into one envelope, and one envelope goes to every window |
| 5 | 0:43 | "Blood helps a lot" | VS Code: `blood/server/pulse.blood`. The hub, the ticker and the lock |
| 6 | 0:59 | "In the server, we" | VS Code: `blood/server/main.blood`, `blood/server/db.blood`. The live address, and the function that reads the stock |
| 7 | 1:11 | "In the browser, the" | VS Code: `blood/ui/wall.blood`. The new messages, and what the wall does with them |
| 8 | 1:26 | "And this is the" | VS Code: `blood/ui/wall.blood`. `listen` |
| 9 | 1:36 | "The second message is" | VS Code: `blood/ui/wall.blood`. The message `Say` |
| 10 | 1:47 | "There's also a new" | VS Code: `blood/server/main.blood`, `blood/server/db.blood`. `refill` and `restock` |
| 11 | 1:55 | "We build it, and" | Terminal: `./build.sh && HUNDRED_KEY=demo ./dist/hundred`. The build, then the server with a key for restocking |
| 12 | 2:03 | "Now I buy on" | **Checkpoint.** Two windows. Buy in the left one. The box falls in the right one |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| One message for all marks, every 50 ms | blood/server/pulse.blood |
| Connecting again is the framework's job | tests/pages.spec.ts, "reconnects by itself, with the stock kept", and blood-web at d911f71 |
| At most one announcement every ten seconds | blood/ui/wall.blood, `listen` |
| Another window sees a sale | `follow.ts`: size 43 goes from 16 to 15 in another connection |

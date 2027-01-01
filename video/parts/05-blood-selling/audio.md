# Blood, selling a pair: narration

**Part 05** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Blood · **Follows:** Blood, the wall · **Leads into:** Blood, live in every window
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/blood-selling.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 05 Blood, selling a pair |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 2:13 of voice (391 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Sell the last pair to exactly one person, and make it work without JavaScript |
| Must mention | a write transaction · you can't buy twice · one line of SQL takes the pair · never read first and write later · every possible answer · the cookie · the pair page is only for you · it works without JavaScript |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 5`. It makes `video/parts/05-blood-selling/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 5. Blood: selling a pair](../../build.md#step-5), with all the code |
| New lines | 103 in 3 files |
| Files | `blood/server/db.blood` (+32) · `blood/server/pages.blood` (+33) · `blood/server/main.blood` (+38) |
| Copied | Nothing |
| Commands | `./build.sh` · `./dist/hundred` |
| Checkpoint | Buying works, also with JavaScript switched off. Other windows see it after a reload. |

## Narration

```text
This is the most important function in the whole video. A thousand people press the same button, and one pair is left. Who gets it? [pause]

The function is called buy, and everything in it happens inside a write transaction. That means, all of its steps count as one. The database lets only one of them in at a time. Everybody else waits outside the door for a moment. [pause]

Inside, we ask simple questions. Does this shoe exist? Do we make this size? Is the drop open? [pause] And, do you already have a pair? If you do, you get your old number back. So pressing twice doesn't hurt. [pause]

And then this line. In the stock, make unsold one smaller, but only where unsold is greater than zero. If there is a pair, we have it. If there isn't, nothing changes, and we answer, too late. [pause]

We never read the number first, and write it back later. That's the classic mistake. Two people read that one is left, both write zero, and you've sold the same shoe twice. [pause]

After that, we count how many are sold, and that's your pair number. We save the order, and the transaction ends. Either all of it happened, or none of it. [pause]

Look at what comes back, too. Sold, already, too late, not open. It's a list of every possible end. And when the server answers, it has to handle each one. If you forget too late, it doesn't compile. [pause]

On the server side, a browser gets a random shopper number in a cookie. Scripts on the page can't read that cookie. We also check that the order really comes from our own page, and not from some other website. [pause]

And then we send you on to your pair page. That page is only for you. If somebody else types in the address, they see not found. [pause]

So we build it again, and start it again. And now there's somebody behind that button. [pause]

Let's try it. Size forty-three, and buy. Pair one of a hundred is yours. [pause]

And now watch this. I switch Java Script off completely, and I open a private window, so I'm a new shopper. I pick a size, and I buy. Pair number two. [pause] It's a plain H T M L form, so it doesn't need any of our code in the browser. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "This is the most" | A thousand hands reach for one box |
| 2 | 0:09 | "The function is called" | VS Code: `blood/server/db.blood`. `buy`, the transaction around it |
| 3 | 0:23 | "Inside, we ask simple" | VS Code: `blood/server/db.blood`. The questions at the start of `buy` |
| 4 | 0:36 | "And then this line." | VS Code: `blood/server/db.blood`. The update that takes a pair |
| 5 | 0:49 | "We never read the" | Two people read a sign that says "1 left". Both cross it out and write "0", and one shoe is pulled in two directions |
| 6 | 0:59 | "After that, we count" | VS Code: `blood/server/db.blood`. The pair number, the order and the end of `buy` |
| 7 | 1:09 | "Look at what comes" | VS Code: `blood/server/db.blood`, `blood/server/main.blood`. The list of answers, and the match that handles each one |
| 8 | 1:22 | "On the server side," | VS Code: `blood/server/main.blood`. `order`, with the cookie and the check of the page it came from |
| 9 | 1:35 | "And then we send" | VS Code: `blood/server/pages.blood`. `pair_page` |
| 10 | 1:44 | "So we build it" | Terminal: `./build.sh && ./dist/hundred`. The build, then the address of the server |
| 11 | 1:51 | "Let's try it. Size" | **Checkpoint.** Buy size 43. "Pair 1 of 100 is yours" |
| 12 | 1:56 | "And now watch this." | The product page in a private window, with JavaScript switched off. Pair 2 is sold |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| One write transaction at a time, and the line that takes a pair | blood/server/db.blood, `buy` |
| A second order gets the old number back | tests/api.spec.ts, "one pair per shopper" |
| A forgotten answer doesn't compile | tried on 1 January 2027: "rejected non_exhaustive_match" |
| The cookie is HttpOnly | blood/server/main.blood, `order` |
| The pair page is only for its owner, and buying works without JavaScript | tests/api.spec.ts, tests/pages.spec.ts and `follow.ts` |

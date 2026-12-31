# LiveVote specification

One live voting app, built twice. Someone using it must not be able to tell which one is open.
If the two apps differ, this file decides which is right. HTTP details are in [API.md](API.md).

## Shared files

| File | Use |
|---|---|
| `theme.css` | Every design token, both themes and the results board. Imported by both apps |
| `fonts/` | Archivo Narrow (questions, numbers) and Archivo (everything else). Served from `/fonts/`. Preload `archivo-narrow.woff2` |
| `schema.sql`, `seed.sql` | Database. `seed.sql` is made from `seed.json` by `make-seed.mjs` |

The class names in `design/render.mjs` are the reference markup for the poll page.

## Rules for both

- Pages arrive with real data in the HTML. No spinner or placeholder on first load.
- Page titles: `LiveVote`, `{question} | LiveVote`, `New poll | LiveVote`, `About | LiveVote`, `Not found | LiveVote`.
- SQLite runs with `journal_mode=WAL`, `synchronous=NORMAL`, `foreign_keys=ON` and a 5 second busy timeout.
- Numbers use a comma for thousands (`2,000`). `1 vote`, otherwise `N votes`.
- Percent is the nearest whole number, halves up, in whole-number math: `(200 × votes + total) / (2 × total)`, rounded down. 0 when there are no votes. They may add up to 99 or 101.

## Header, on every page

"LiveVote" links home. Then Polls (hidden below 768 px, where the name does the same job), New poll, About, theme button.

**Theme.** Dark is the base. With no `theme` cookie the page follows the system setting, including while it is open.
The button shows a sun in dark ("Use light theme") and a moon in light ("Use dark theme"), sets the cookie, and wins over the system.
The right theme is there on first paint. `data-theme` may be on `<html>` or on the page wrapper: `theme.css` handles both.
How the cookie reaches the page is up to each stack. Known difference: Blood has no script on `/about`, so its button
submits a form and the page loads again. In Next.js it switches in place. RESULTS.md must say so.

## Home `/`

- Heading: "Polls". Main button: "New poll" (lime).
- One item per poll: question, total votes, and "Open" or "Closed" in words. The whole item is one link.
- Items are separated by a rule, not boxed. One column on phones, two from 768 px. Each item is a size container and sets its type from its own width.
- Numbers are correct when the page loads. This page does not update live.
- No polls: "No polls yet." and "Create the first one." with the New poll button.

## Poll `/p/{id}`

**Layout.** Below 1024 px: question, status, options in one column, options filling the rest of the screen.
From 1024 px: question and status in 5 of 12 columns, options in 7. Content stops growing at 1680 px.

**Question size.** By code points: up to 40 `text-question`, up to 90 `text-question-md`, longer `text-question-sm`.

**Option.** The whole row is one button: ring, label, tag, votes, bar, percent. Options stay in their original order, always.
Bars are scaled so 100% is the full bar length. They always compare fairly with each other.

**Status line**

| State | Word | Text under it |
|---|---|---|
| No vote yet | Live, 684 votes | Tap an option to vote. |
| Voted | Live, 684 votes | You voted for {label}. Tap another option to change it. |
| No votes at all | Live, 0 votes | No votes yet. Tap an option to cast the first one. |
| Connection lost | Reconnecting, 684 votes | The connection dropped. Results will update when it returns. |
| Closed, voted | Closed, 373 votes | You voted for {label}. |
| Closed, not voted | Closed, 373 votes | Voting has ended. |

**Leader.** The option with the most votes gets the lime bar, the filled track and the tag "Leading" ("Winner" when closed).
If several share the top, all get the lime bar and the tag "Tied". With 0 votes there is no leader.

**Voting.** The ring fills at once. Bars and numbers move when the server answers. A second tap while one is being saved waits
for it, and only the last tap is sent. If saving fails, the ring goes back and this appears in a `role="alert"`:
"Your vote wasn't saved. Check your connection and tap the option again." For 409: "This poll has just closed. Your vote wasn't saved."
The message goes away with the next tap.

**Live.** One stream per page. A closed poll opens none. "Reconnecting" shows as soon as the stream drops. Retries never stop.
Voting still works while the stream is down.

**Motion.** Bars and figures move with `transform` for 400 ms. The lead passes in the same 400 ms: lime and the filled track
leave one row and enter the other. Nothing animates on load. With reduced motion, changes are instant.

**Accessibility.** Options are buttons with `aria-pressed`. Bars are decoration, the numbers carry the meaning. A polite live region
says "{label} leads with {n}%. {total} votes." at most once every 10 seconds and only if something changed. It is empty on load.
Your own vote is announced at once: "You voted for {label}."

## New poll `/new`

- Heading: "New poll". Fields: "Question", then "Option 1" to "Option 6". Starts with 2 option rows.
- "Add option" up to 6. "Remove" per row (label "Remove option 3") while there are more than 2. Focus goes to the new row, or to the row before the removed one.
- Main button: "Create poll" (lime). While saving: "Creating poll", disabled.
- Checked on submit, then each field again as it is edited. Messages sit under their field, linked with `aria-describedby` and `aria-invalid`. Focus goes to the first problem.
- If the request itself fails: "The poll wasn't created. Check your connection and try again." What was typed stays.
- Success opens the new poll.
- On phones the main button stays within thumb reach at the bottom, above the safe area.

## About `/about`

Static text, the same in both apps except for one word: the stack's name. No live data. This is the "0 KB JavaScript" page,
so neither app may add its own script to it. Whatever the framework sends is counted and reported.

## Not found

"This page doesn't exist." and a link "See all polls". Status 404.

## Accessibility and layout, everywhere

- WCAG AA contrast in both themes (`node design/contrast.mjs`). Lime is only for the leader and the main button.
- Everything works by keyboard with a visible focus ring. First tab stop: "Skip to content".
- Targets are at least 48 px high. No horizontal scrolling at 360, 390, 768, 1024, 1440 or 1920 px.
- `viewport-fit=cover`, with safe-area padding at the bottom.

# Blood, the home page: narration

**Part 03** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Blood · **Follows:** Packages, and who may do what · **Leads into:** Blood, the wall
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/blood-home.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 03 Blood, the home page |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 2:56 of voice (524 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Read four shoes from the database and show them on a page that sends no JavaScript |
| Must mention | a struct is a row · a function says what it needs · the question mark · the view · full class names · the word Static · every address has a number · the theme button is a form · provide · the first build is slow |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 3`. It makes `video/parts/03-blood-home/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 3. Blood: the database, the home page and the server](../../build.md#step-3), with all the code |
| New lines | 372 in 6 files |
| Files | `blood/server/db.blood` (new) · `blood/server/pages.blood` (new) · `blood/server/main.blood` (new) · `blood/styles.css` (new) · `blood/env.sh` (new) · `blood/build.sh` (new) |
| Copied | Nothing |
| Commands | `./build.sh` · `./dist/hundred` |
| Checkpoint | The home page shows four shoes from the database, in both themes, with no JavaScript at all. |

## Narration

```text
So, our first slice. Four shoes come out of the database, and go onto a page. [pause]

We start with the database. This struct is one row, and the line above it connects it to the columns by their names. The next function creates the tables the first time, and leaves an existing database alone. [pause] And the one that lists the drops asks for all shoes, together with the number of unsold pairs. [pause]

Look at its first line. It says that it needs a database, and that it can fail with a database error. You don't find that out at three in the morning. It's written there, and the compiler checks it. [pause] The question mark at the end means, if this fails, stop here, and hand the error to whoever called me. [pause]

Now the page. There is no H T M L file, and no template. We call functions on the view. One for the main part, one for a heading, one for a link, and the class is the same Tailwind class that you already know. When you read it, it's almost J S X with more brackets. [pause]

The function called shell draws what every page has, the header, the theme button and the footer. Everything that a page wants to show goes in between. [pause]

Write your class names in full, always. Tailwind reads these files as plain text. If you build a class name from two pieces, Tailwind never sees it, and your color is missing. [pause]

And look at this word, static. With it, we tell the framework that this page has no interactive part. So it sends no script. Not a small one. None. [pause]

The third file is the server, and it's the longest one here. At the top, we give every address a number. Then we connect each address to its number. And when a request comes in, we look at the number, and answer. [pause] In Next J S, folders will do this for us. Here we write it by hand, and you'll feel that when we count the lines. [pause]

The theme button is a normal form. It posts to our server, the server saves a cookie, and sends you back. So even dark mode works without Java Script. [pause]

At the bottom, everything comes together. This block says provide. Remember how one function said that it needs a database? Here we hand one over. Forget one thing, and the compiler tells you which one is missing. [pause] A few lines here are only for hot reload. I type them now, so that we don't have to come back. [pause]

Last, a small script. It copies the fonts and the pictures, lets Tailwind make the C S S, and compiles the server. [pause] The two little files next to it say where Tailwind should look for class names, and where our tools are. [pause]

And now we build it. The first time takes a while, because it compiles the whole framework too. After that, it's quicker. [pause]

And there it is. Four shoes, from a real database. Open the network tab, and look for Java Script. There is none. And the whole server is this one file. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "So, our first slice." | Four shoes sit in a small database, and walk one by one onto a page |
| 2 | 0:06 | "We start with the" | VS Code: `blood/server/db.blood`. The struct of a row, `init_db` and `list_drops` |
| 3 | 0:25 | "Look at its first" | VS Code: `blood/server/db.blood`. The first line of `list_drops`: what it needs and how it fails |
| 4 | 0:44 | "Now the page. There" | VS Code: `blood/server/pages.blood`. `home_page` |
| 5 | 1:02 | "The function called shell" | VS Code: `blood/server/pages.blood`. `shell` |
| 6 | 1:12 | "Write your class names" | A class name is cut into two halves. Tailwind walks past both of them, and the color is gone |
| 7 | 1:22 | "And look at this" | VS Code: `blood/server/pages.blood`. The word "Static" |
| 8 | 1:32 | "The third file is" | VS Code: `blood/server/main.blood`. The numbers at the top, `routes` and `reply` |
| 9 | 1:54 | "The theme button is" | VS Code: `blood/server/main.blood`. The theme form |
| 10 | 2:04 | "At the bottom, everything" | VS Code: `blood/server/main.blood`. `main`, with the block "provide" |
| 11 | 2:23 | "Last, a small script." | VS Code: `blood/styles.css`, `blood/env.sh`, `blood/build.sh`. Page by page |
| 12 | 2:38 | "And now we build" | Terminal: `./build.sh && ./dist/hundred`. The build, then the address of the server |
| 13 | 2:45 | "And there it is." | **Checkpoint.** Open 127.0.0.1:4101, press the theme button, then open the Network tab. Four shoes, both themes, and no JavaScript in the list |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| The home page sends no script | tests/api.spec.ts, "the text page has no script of ours", and `follow.ts`: the page must not hold "<script" |
| The theme is a form and a cookie | blood/server/main.blood |
| Static means no script | blood-web at d911f71, and RESULTS.md, section 1, "All drops" |

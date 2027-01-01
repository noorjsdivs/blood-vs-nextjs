# Packages, and who may do what: narration

**Part 02** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** We build it in Blood · **Follows:** The tools and an empty folder · **Leads into:** Blood, the home page
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/blood-packages.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 02 Packages, and who may do what |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 1:31 of voice (274 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Understand what a package may do, and write the message that the server and the browser share |
| Must mention | a workspace has packages · capabilities · grants for other people's packages · the contract · numbers are exact · the lock file |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 2`. It makes `video/parts/02-blood-packages/audio.mp3` |

## What the viewer builds

| | |
| --- | --- |
| Build step | [Step 2. Blood: the workspace and its packages](../../build.md#step-2), with all the code |
| New lines | 69 in 4 files |
| Files | `blood/workspace.blood` (new) · `blood/contract/package.blood` (new) · `blood/contract/types.blood` (new) · `blood/server/package.blood` (new) |
| Copied | Nothing |
| Commands | `blood pkg lock` |
| Checkpoint | Blood knows our packages, and what each one is allowed to do. |

## Narration

```text
A Blood project is a workspace, and a workspace has packages. We start with two. One is called contract, and the server and the browser will both use it. The other one is the server. [pause]

Look at the word caps. It means capabilities. Here the server says what it wants to touch, the clock, files, and the network. And the contract has an empty list. It can do nothing but calculate. [pause] If somebody hides a network call in there, it doesn't compile. [pause]

Then there are the grants in the workspace file. They do the same for packages that other people wrote. The one for the database gets files and the clock, and nothing else. [pause] With N P M, a package can normally read every file that you can read. Here, you have to say yes first. [pause]

Now the contract itself. Stock is the message that our live connection will send. It has a version, the unsold pairs for each size, and how many people are here. The line above it writes the code that packs and unpacks it, so we don't have to. [pause]

Below that are a few small functions for addresses. They look like Type Script with a different accent. There's no return at the end, because the last line is the result. [pause] And this short name next to the numbers means a whole number with sixty-four bits. Blood wants you to be exact about numbers, so you'll see it everywhere. [pause]

Then we let Blood write its lock file. You know this from N P M. It writes down the exact version of everything, so your build and mine use the same code. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "A Blood project is" | VS Code: `blood/workspace.blood`. The list of members |
| 2 | 0:12 | "Look at the word" | VS Code: `blood/server/package.blood`, `blood/contract/package.blood`. The line with "caps" in both files |
| 3 | 0:28 | "Then there are the" | VS Code: `blood/workspace.blood`. The grants |
| 4 | 0:46 | "Now the contract itself." | VS Code: `blood/contract/types.blood`. "Stock", with the line above it |
| 5 | 1:01 | "Below that are a" | VS Code: `blood/contract/types.blood`. The small functions below it |
| 6 | 1:20 | "Then we let Blood" | Terminal: `blood pkg lock`. It writes package.lock |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| What the server and the contract may do | blood/server/package.blood and blood/contract/package.blood, `caps` |
| The database package gets files and the clock | blood/workspace.blood, the grants |
| The fields of the live message | blood/contract/types.blood, `Stock` |

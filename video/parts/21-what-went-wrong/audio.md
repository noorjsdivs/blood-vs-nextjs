# What went wrong: narration

**Part 21** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** What we measured, and why · **Follows:** A day of working with it · **Leads into:** So, should you switch?
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/what-went-wrong.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 21 What went wrong |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 0:58 of voice (173 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Tell four honest mistakes, and make the viewer careful with benchmarks |
| Must mention | the price on the button · hot reload · the lost vote · worthless measurements |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 21`. It makes `video/parts/21-what-went-wrong/audio.mp3` |

## Narration

```text
And things did go wrong. Here are four moments from my diary. One. My buy button didn't show a price. It showed the code for the price. [pause] In Blood, two dollar signs mean one real dollar sign, and I got that wrong. The compiler said nothing. The browser tests found it. [pause]

Two, the hot reload that you've already seen. Everything compiled, there was no error, and the page didn't move. It cost me about six minutes. [pause]

Three is Next J S, in a small voting app that I built before this one. I voted, left the page, and pressed back. And my vote was gone. It was safe in the database, but the browser showed an old page from its memory. [pause]

And four is the one to remember. My first speed measurements were worthless. Other programs were running on my Mac, and the same store was almost five times slower from one try to the next. [pause] So if a benchmark video doesn't tell you what else was running, be careful. That includes mine. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "And things did go" | **Scene 10** in `/notes`. The button with code in place of the price. **Right arrow** at "One. My buy button" |
| 2 | 0:17 | "Two, the hot reload" | **Scene 10** in `/notes`. The page that didn't move. **Right arrow** at "Two, the hot reload" |
| 3 | 0:26 | "Three is Next J" | **Scene 10** in `/notes`. The voting app, and the Back button. **Right arrow** at "Three is Next J" |
| 4 | 0:40 | "And four is the" | **Scene 10** in `/notes`. Two measurements of the same store. **Right arrow** at "And four is the" |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| The four moments | DIARY.md: "The button said", "Hot reload rebuilt the code", "After voting, leaving and pressing Back", "about 5 times fewer pages per second" |

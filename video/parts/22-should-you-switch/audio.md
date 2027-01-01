# So, should you switch?: narration

**Part 22** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** What we measured, and why · **Follows:** What went wrong · **Leads into:** -
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/should-you-switch.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 22 So, should you switch? |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 1:27 of voice (260 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Give a clear answer, name the limits, and ask for the viewer's guess |
| Must mention | the direction of the web · stay with Next.js for your job · try Blood for an evening · a page that never changes · one store on one Mac · the answer to the guess · comments |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 22`. It makes `video/parts/22-should-you-switch/audio.mp3` |

## Narration

```text
So, should you switch? [pause] If your job depends on it, stay with Next J S. It has years of fixes, thousands of libraries, and people who know it. Blood calls itself early pre-alpha. And its web framework says, in its first lines, that you shouldn't rely on it yet. [pause]

If you want to build a small live tool, or see where the web could go, try Blood for an evening. You have a whole store to start from now. [pause]

And this is what I take with me. A page that never changes doesn't need one hundred and forty kilobytes of Java Script. You don't need a new language to think about that. You can ask that question in your next project, on Monday. [pause]

And I think that's the bigger story here. For years, a new page meant more Java Script. Blood starts from the other side. It sends nothing, until something has to move. [pause] Next J S is moving that way too, with its server components. So this idea will stay with us, whichever language wins. [pause]

This was one small store, on one Mac, in one browser. My numbers can't tell you more than that. [pause]

So, did you guess the right store at the start? Blood was on the left. Write me which side you picked, and why. And if you built along, tell me which step was the hardest. [pause]

All the code, the steps and the raw numbers are in the project. If this helped you, subscribe to React B D, and I'll see you in the next one.
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "So, should you switch?" | **Scene 12** in `/notes`. The question, then one answer with each press. **Right arrow** at "If your job depends" |
| 2 | 0:17 | "If you want to" | **Scene 12** in `/notes`. The second answer. **Right arrow** at "If you want to" |
| 3 | 0:27 | "And this is what" | **Scene 12** in `/notes`. The third answer. **Right arrow** at "And this is what" |
| 4 | 0:41 | "And I think that's" | Two roads that come from far apart and run closer and closer together. On one drives Next.js, on the other one Blood |
| 5 | 0:59 | "This was one small" | One store on one Mac, and a lot of empty space around it |
| 6 | 1:06 | "So, did you guess" | **Scene 12** in `/notes`. The last picture. **Right arrow** at "So, did you guess" |
| 7 | 1:17 | "All the code, the" | The project's page with the code, the steps and the raw numbers |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| The framework says "do not rely on it" | README.md of github.com/anomalyco/blood-web |
| Server components send no code of their own to the browser | nextjs.org/docs/app/getting-started/server-and-client-components. What will stay is an opinion, and the text says "I think" |
| Blood calls itself early pre-alpha, with no backward compatibility before 1.0 | README.md of github.com/anomalyco/blood at v0.0.28 |
| What the numbers can't show | RESULTS.md, "What this does not prove" |

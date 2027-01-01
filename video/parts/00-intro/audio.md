# Intro: narration

**Part 00** of "Blood vs Next.js: I Built the Same App Twice" · **Module:** The intro · **Follows:** - · **Leads into:** The tools and an empty folder
· The plan of the whole video is in [../../audio.md](../../audio.md).

Only the ` ```text ` block below is spoken. Everything else is notes for the edit. Made by `node video/tools/compile.ts` from [the draft](../../plan/scripts/intro.txt).

## Voice Studio brief

| Field | Value |
| --- | --- |
| Project | Blood vs Next.js: 00 Intro |
| Voice | Noor – OrbitX natural |
| Style | Calm, clear teacher in one even tone from the first line to the last. No delivery cues |
| Target length | About 5:16 of voice (955 words at 205 a minute, plus the pauses) |
| Audience | React and Next.js developers. No knowledge of Blood is needed |
| Goal | Say what Blood is and why it exists, put it next to other languages and next to Next.js, then show both stores and the results |
| Must mention | how new Blood is · why it was made · what it does differently · Python, PHP and Rust · a language and a framework · the same store twice · where Next.js wins · the rules · the five steps |
| Must not | part numbers · a new welcome or introduction · addresses, file paths or symbols read aloud · "card", "cart", "rider", "writer" (the voice says them wrong) · a speed winner without a measurement |
| Generate | Only when asked: `node video/tools/voice.ts 0`. It makes `video/parts/00-intro/audio.mp3` |

## Narration

```text
Ten days ago, you couldn't even download this programming language. Today it has more than thirty-four thousand stars on Git Hub. [pause]

It's called Blood. It comes from the team behind Open Code, the open source coding agent. And it changes almost every day. Twelve versions came out in the first ten days. [pause]

There's already a small browser written in it. There are games, and a film studio that makes videos from code. So what is this language, and is it really better than the ones you use today? [pause]

Blood is a language for building almost anything. Tools, servers, desktop apps, and websites too. You write it once, and it becomes a real program for your computer, or Web Assembly for the browser. [pause]

And why now? Because of A I. An A I agent writes code in seconds. But then it waits, until the code is checked, built and tested. And it does that again and again, all day. [pause]

The creator of Blood, Kit Langton, had exactly this problem. The first Blood compiler was written in Rust, and he says that after a few weeks, the work on it almost stopped. So they built a language where the waiting is short, and wrote the compiler again, in Blood itself. [pause]

Look at the first line of this function. It says that it needs the file system. If you leave that out, Blood doesn't accept the code. So you, or your A I, can see what a function touches, before you read the rest. Python, P H P and Rust don't tell you that. [pause]

And there's no garbage collector, so nothing has to clean up the memory while your program runs. Blood works that out before it starts. [pause]

Now let's compare it. I gave four languages the same small job. Count all the prime numbers below three million. [pause]

Python needs five seconds. Node needs about two tenths of a second. Rust needs one tenth. And Blood needs one tenth, too. [pause]

The reason is simple. With Python, and with P H P, another program works through your code while it runs. Blood and Rust turn it into machine code first. So against those two, Blood has a big advantage in work like this. [pause]

Against Rust, the speed is a tie. What you save there is the waiting. One tester changed a single line in a project with sixty thousand lines. Rust checked it in about a quarter of a second, and Blood in less than one tenth. You also don't write lifetimes, and that's the part of Rust that many people find hard. [pause]

But Rust is years ahead in safety and in libraries. And when one line changes in a really big project, the Blood team's own test shows Rust building it almost thirteen times faster. And Blood is still very early. Its makers say that it will change a lot, so please don't move your company to it yet. [pause]

So what about us, who build websites? Blood and Next J S aren't the same kind of thing. Blood is a language. Next J S is a framework for React, and it has ten years of work in it. [pause]

But Blood has its own web framework now, and that one does the same job. In Next J S, Node runs your code on the server, and the browser gets React and your components as Java Script. [pause] In Blood, the server is one finished program, without Node. The parts you can click run as Web Assembly. And a page that is only text sends no Java Script at all. [pause]

That sounds good on paper. I wanted to see it in a real app. [pause]

So I built the same store twice. Once in Next J S, and once in Blood. A hundred pairs of one shoe, and a thousand people who want them. Every box you see is one real pair. [pause]

And gone. Both stores sold all hundred pairs, and not one pair was sold twice. [pause]

Here's what I measured. With a thousand visitors, the Blood server needs ten megabytes of memory. Next J S needs two hundred and one. The product page loads eighty-five kilobytes of code in Blood, and one hundred and forty-two and a half in Next J S. And the folder for your server is seven megabytes against thirty-four and a half. [pause]

In one second, Blood takes twenty-seven thousand orders, and Next J S seven thousand seven hundred. On a slow connection, the stock is live after two point nine seconds in Next J S, and after two seconds in Blood. [pause]

And now the other side. Next J S needs fewer lines of code. Nine hundred and four, against one thousand one hundred and seven. When you save a file, you see the change almost at once, and Blood needs eight tenths of a second. A clean build takes two seconds, and eleven and a half in Blood. [pause]

So each of them wins something. And today you'll see why. [pause]

We build both stores from an empty folder, and you can build along. To keep it fair, both get the same design, the same database and the same tests. In the Blood store, we write no Java Script. I built both with an A I called Claude, so my typing speed doesn't matter. And if Next J S wins, I say it. [pause]

We go in five steps. The home page, the wall of boxes, buying, the live updates, and the text pages. After every step, the store runs in your browser. And all the code is in one document, so you can always compare. [pause]

If you like it when things are measured, and not only claimed, subscribe to React B D. [pause] Now open a terminal, and let's build. [pause]
```

## Scene map

One row for each paragraph above. The times are estimates until the voice is recorded.

| # | At | First words | On screen |
| --- | --- | --- | --- |
| 1 | 0:00 | "Ten days ago, you" | The page https://github.com/anomalyco/blood. The word Blood alone, then its page, and the star counter runs up |
| 2 | 0:08 | "It's called Blood. It" | Blood, large. Twelve version numbers drop in one after the other, from 0.0.19 to 0.0.30 |
| 3 | 0:18 | "There's already a small" | A small browser, a game and a film studio. Then the question |
| 4 | 0:30 | "Blood is a language for" | One Blood file becomes a program for the computer, and a WebAssembly file for the browser |
| 5 | 0:41 | "And why now? Because" | A small robot writes code very fast, then stands in front of a slow bar, again and again |
| 6 | 0:53 | "The creator of Blood," | Kit Langton, the slow compiler in Rust, and the new one in Blood. The bar gets short |
| 7 | 1:09 | "Look at the first" | A real function from Blood's README. The word needs lights up. Without it, the real compiler refuses the code |
| 8 | 1:26 | "And there's no garbage" | Memory that is cleaned up while a program runs, next to memory that is settled before the start |
| 9 | 1:35 | "Now let's compare it." | Four lanes: Python, Node, Rust and Blood. All get the same job |
| 10 | 1:42 | "Python needs five seconds." | The race, as it was measured. Python still runs, and the others are long finished |
| 11 | 1:50 | "The reason is simple." | Python and PHP: another program works through the code. Blood and Rust: machine code first |
| 12 | 2:03 | "Against Rust, the speed" | Two bars for the check after one changed line. Then the lifetime marks disappear from a Rust function |
| 13 | 2:22 | "But Rust is years" | Rust's side: safety, libraries, and the big build. Then the warning from Blood's README |
| 14 | 2:40 | "So what about us," | A language and a framework, next to each other. Two different things |
| 15 | 2:53 | "But Blood has its" | Left Next.js: Node on the server, and JavaScript travels to the browser. Right Blood: one program, and a small WebAssembly file. For a text page 0 kB against 140.4 kB |
| 16 | 3:16 | "That sounds good on" | The plan on paper folds away, and the real store stands there |
| 17 | 3:21 | "So I built the" | Both stores with their names, and a full shelf. A thousand people come in, and the boxes disappear |
| 18 | 3:33 | "And gone. Both stores" | Both stores are empty |
| 19 | 3:39 | "Here's what I measured." | The results table: memory, code and server folder |
| 20 | 3:58 | "In one second, Blood" | The results table: orders, and the slow connection |
| 21 | 4:11 | "And now the other" | The results table: the three lines that Next.js wins |
| 22 | 4:29 | "So each of them" | The whole table. Both sides have lime lines |
| 23 | 4:34 | "We build both stores" | The four rules, one after the other |
| 24 | 4:53 | "We go in five" | An empty folder, and the five steps, for both stores |
| 25 | 5:07 | "If you like it" | The ReactBD card. Subscribe is pressed as it is said. Then a terminal opens |

## Facts behind every line

| The narration says | Where it is true |
| --- | --- |
| More than 34,000 stars | github.com/anomalyco/blood: 34,376 on 1 January 2027, when its page was photographed for the film |
| Twelve versions in ten days | The releases on the same page: 0.0.19 on 22 December 2026 was the first public one, 0.0.30 came out on 1 January 2027 |
| A browser, games, and a film studio | Blood Browser by context-dot-dev, Bloodshot by the Blood team, and games in many of the videos about Blood |
| It builds native programs and WebAssembly, and has no garbage collector and no lifetime parameters | README.md of github.com/anomalyco/blood |
| Without needs the compiler refuses the function | The README's own example, compiled here with Blood 0.0.28 (video/film/src/real/terminal.json) |
| Kit Langton made it because checking and building kept his agents waiting, and the first compiler, in Rust, got too slow | news.sulat.com, 23 and 24 December 2026 |
| Counting primes: Blood 0.104 s, Rust 0.104 s, Node 0.223 s, Python 5.100 s | Measured on this Mac on 1 January 2027, ten rounds: video/languages/README.md. PHP was not measured |
| After one changed line, Rust checks in 0.27 to 0.29 s and Blood in 0.07 to 0.08 s | capitalandcompute.net, 29 December 2026: Blood 0.0.25, Rust 1.101.0, a project of 61,000 lines. Not measured by us |
| Rust builds a changed line in a very big project almost thirteen times faster | github.com/anomalyco/blood-benchmarks: 0.74 s against 9.48 s, one million lines, Blood 0.0.17. Its authors call it provisional |
| Blood is early and will change a lot | The warning at the top of its README: early pre-alpha, with no backward compatibility before 1.0 |
| Next.js has ten years of work in it | First released in October 2016 |
| In Blood, a text page sends no JavaScript, and in Next.js 140.4 kB | sneaker-drop/RESULTS.md, section 1 |
| No pair was sold twice | The stores' tests, where many people want the last pairs at the same moment |
| Memory 9.5 and 200.9 MB, code 85.0 and 142.5 kB, folder 6.9 and 34.5 MB, lines 1,107 and 904 | sneaker-drop/RESULTS.md, sections 1 to 4 |
| Orders 27,085 and 7,746 in one second, live after 2,040 and 2,898 ms, reload 779 and 43 ms, clean build 11.5 and 2.1 s | sneaker-drop/RESULTS.md, section 6 |

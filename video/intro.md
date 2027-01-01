# The new intro

This is the approved text. It was recorded on 1 January 2027 in `parts/00-intro/`, and its pictures are in `film/src/scenes/00.tsx`. To change a sentence, edit `plan/scripts/intro.txt`.

**The order:** what Blood is → why it exists → what it does differently → Blood next to Python, PHP and Rust → Blood next to Next.js → our store in both → the results → the rules and the plan → we start.

**Length:** 955 words. The old intro had 836 words and took 4:52, and this one takes 5:22.

Words like "Next J S" and "Java Script" are written the way the voice has to say them.

---

## 1. Blood, right away

**You see:** the word Blood alone on black. Then its GitHub page, the star counter running up, and the twelve versions dropping in one after the other.

> Ten days ago, you couldn't even download this programming language. Today it has more than thirty-four thousand stars on Git Hub. [pause]
>
> It's called Blood. It comes from the team behind Open Code, the open source coding agent. And it changes almost every day. Twelve versions came out in the first ten days. [pause]
>
> There's already a small browser written in it. There are games, and a film studio that makes videos from code. So what is this language, and is it really better than the ones you use today? [pause]

## 2. What Blood is

**You see:** one Blood file in the middle. It splits in two: a program for the server, and a WebAssembly file for the browser.

> Blood is a language for building almost anything. Tools, servers, desktop apps, and websites too. You write it once, and it becomes a real program for your computer, or Web Assembly for the browser. [pause]

## 3. Why somebody made a new language

**You see:** a small robot writes code very fast, then stands in front of a slow progress bar. The bar gets shorter.

> And why now? Because of A I. An A I agent writes code in seconds. But then it waits, until the code is checked, built and tested. And it does that again and again, all day. [pause]
>
> The creator of Blood, Kit Langton, had exactly this problem. The first Blood compiler was written in Rust, and he says that after a few weeks, the work on it almost stopped. So they built a language where the waiting is short, and wrote the compiler again, in Blood itself. [pause]

## 4. What it does differently

**You see:** one real function from the Blood README. The word `needs` lights up. Then the line is removed, and the compiler refuses the code.

> Look at the first line of this function. It says that it needs the file system. If you leave that out, Blood doesn't accept the code. So you, or your A I, can see what a function touches, before you read the rest. Python, P H P and Rust don't tell you that. [pause]
>
> And there's no garbage collector, so nothing has to clean up the memory while your program runs. Blood works that out before it starts. [pause]

## 5. Blood next to Python, PHP and Rust

**You see:** four lanes start at the same moment: Blood, Rust, Node, Python. Blood and Rust finish together. Python is still running while the voice goes on. Then two short bars for the check, and the big build where Rust wins.

> Now let's compare it. I gave four languages the same small job. Count all the prime numbers below three million. [pause]
>
> Python needs five seconds. Node needs about two tenths of a second. Rust needs one tenth. And Blood needs one tenth, too. [pause]
>
> The reason is simple. With Python, and with P H P, another program works through your code while it runs. Blood and Rust turn it into machine code first. So against those two, Blood has a big advantage in work like this. [pause]
>
> Against Rust, the speed is a tie. What you save there is the waiting. One tester changed a single line in a project with sixty thousand lines. Rust checked it in about a quarter of a second, and Blood in less than one tenth. You also don't write lifetimes, and that's the part of Rust that many people find hard. [pause]
>
> But Rust is years ahead in safety and in libraries. And when one line changes in a really big project, the Blood team's own test shows Rust building it almost thirteen times faster. And Blood is still very early. Its makers say that it will change a lot, so please don't move your company to it yet. [pause]

## 6. Blood next to Next.js

**You see:** the screen splits. Left Next.js: Node on the server, JavaScript travels to the browser. Right Blood: one program on the server, a small WebAssembly file travels, and on a text page nothing travels at all.

> So what about us, who build websites? Blood and Next J S aren't the same kind of thing. Blood is a language. Next J S is a framework for React, and it has ten years of work in it. [pause]
>
> But Blood has its own web framework now, and that one does the same job. In Next J S, Node runs your code on the server, and the browser gets React and your components as Java Script. [pause] In Blood, the server is one finished program, without Node. The parts you can click run as Web Assembly. And a page that is only text sends no Java Script at all. [pause]
>
> That sounds good on paper. I wanted to see it in a real app. [pause]

## 7. The same store, twice

**You see:** both stores side by side with their names. The crowd comes in, the boxes disappear, both walls are empty.

> So I built the same store twice. Once in Next J S, and once in Blood. A hundred pairs of one shoe, and a thousand people who want them. Every box you see is one real pair. [pause]
>
> And gone. Both stores sold all hundred pairs, and not one pair was sold twice. [pause]

## 8. The results

**You see:** the results table, one line at a time. The winner of each line lights up.

> Here's what I measured. With a thousand visitors, the Blood server needs ten megabytes of memory. Next J S needs two hundred and one. The product page loads eighty-five kilobytes of code in Blood, and one hundred and forty-two and a half in Next J S. And the folder for your server is seven megabytes against thirty-four and a half. [pause]
>
> In one second, Blood takes twenty-seven thousand orders, and Next J S seven thousand seven hundred. On a slow connection, the stock is live after two point nine seconds in Next J S, and after two seconds in Blood. [pause]
>
> And now the other side. Next J S needs fewer lines of code. Nine hundred and four, against one thousand one hundred and seven. When you save a file, you see the change almost at once, and Blood needs eight tenths of a second. A clean build takes two seconds, and eleven and a half in Blood. [pause]
>
> So each of them wins something. And today you'll see why. [pause]

## 9. The rules and the plan

**You see:** the four rules. Then an empty folder, and the five steps of the build, first for Blood, then for Next.js.

> We build both stores from an empty folder, and you can build along. To keep it fair, both get the same design, the same database and the same tests. In the Blood store, we write no Java Script. I built both with an A I called Claude, so my typing speed doesn't matter. And if Next J S wins, I say it. [pause]
>
> We go in five steps. The home page, the wall of boxes, buying, the live updates, and the text pages. After every step, the store runs in your browser. And all the code is in one document, so you can always compare. [pause]
>
> If you like it when things are measured, and not only claimed, subscribe to React B D. [pause]
>
> Now open a terminal, and let's build. [pause]

---

## What I took from the Blood videos that do well

Views on 1 January 2027, from a YouTube search for videos since 15 December.

| Video | Views | What its opening does | What I used |
| --- | --- | --- | --- |
| Igor Kudryk, "AI Agents Just Got a New Programming Language" | 562,000 (the channel has 10,900 subscribers) | Says how new Blood is and how much people talk about it, then the problem: AI waits for the compiler | Parts 1 and 3 |
| Founding Engineer, "Is this the END of Java, Python, JavaScript & Rust?" | 216,000 (722 subscribers) | Asks a question, then puts the same small function in several languages | The question in part 1, the same job in part 5 |
| Cloud Codes, "Blood Is Coming for Every Programming Language" | 86,000 | Goes language by language, and also says where Blood loses | Part 5 |

Going by their titles and descriptions, none of the roughly 45 videos I found builds the same web app in Blood and in Next.js. That is what this video has and they don't. No sentence is taken from any of these videos.

## Where every claim comes from

| The text says | Source |
| --- | --- |
| More than 34,000 stars | 34,269 on github.com/anomalyco/blood, 1 January 2027. **Look again before recording** |
| Ten days, twelve versions | First public release 0.0.19 on 22 December, 0.0.30 on 1 January. Same page, releases |
| A browser, games, a film studio | Blood Browser (context-dot-dev), Bloodshot (from the Blood team), and several games shown in the videos above |
| What it builds, no garbage collector, no lifetimes | Blood's README |
| `needs` is required | Blood's README, and our own store uses it |
| Why Kit Langton made it, and the Rust compiler that got too slow | Sulat, 23 and 24 December 2026 |
| Prime numbers: Blood 0.104 s, Rust 0.104 s, Node 0.223 s, Python 5.100 s | **Measured by me today on this Mac**, ten rounds each: `languages/README.md` |
| One changed line: Rust 0.27 to 0.29 s, Blood 0.07 to 0.08 s | Capital & Compute, 29 December 2026. Blood 0.0.25, a project of 61,000 lines. Not measured by us |
| Big project: Rust builds almost thirteen times faster | The Blood team's own benchmarks: 9.48 s against 0.74 s, one million lines, version 0.0.17. They call it provisional |
| Very early, and will change a lot | The warning at the top of Blood's README. It calls itself early pre-alpha. "Don't use it in production" is only said about its encryption code |
| Next.js has ten years of work in it | First released in October 2016 |
| No pair was sold twice | The stores' own tests, where many people buy the last pairs at the same moment |
| All store numbers | `../sneaker-drop/RESULTS.md` |

## Two things to know

1. **PHP has no number.** PHP isn't on this Mac, and I found no fair test of Blood against PHP. So the text only explains why PHP works like Python here. The PHP program is already written. If you allow `brew install php`, I can measure it and add its time.
2. **"Blood is faster than Rust" is not in the text.** Many videos say it. In my test they are equal, so the text says it's a tie.

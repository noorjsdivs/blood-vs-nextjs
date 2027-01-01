# Spoken text: "Blood vs Next.js: I Built the Same App Twice"

The full voice-over. We show every result first, then build both stores from an empty folder, and then look at why the numbers are what they are.

**How to read it**

- Plain text is spoken. Everything else is for you.
- Lines that start with `>` say what is on screen. Don't say them.
- **Build step** names the step in [build.md](build.md), where viewers find all the code.
- **Open scene** means: choose that scene in `/notes` on the stage. `[next]` is one press of the right arrow in it.
- **Gaps** are times that are not measured yet. Each has two versions. Say "With the numbers" only when [the results](../sneaker-drop/RESULTS.md) have them, and "Without them" until then.

Say "kB" as "kilobytes", and "Next.js" as "Next J S", always the same way.

# Part 1: The intro

## 1. 1,000 people, 100 pairs

> Open scene 1. The names are hidden. Press **Send in 1,000 shoppers**. In the edit, start the video when the first boxes disappear. No logo and no greeting before it.

A thousand people want these shoes. There are a hundred pairs.

Two stores, the same shoe, the same moment. Watch the boxes. Every box is one real pair.

> Wait until both stores are empty. Cut the wait if it is longer than a breath.

Gone. In both.

One of these stores is built with Next.js. The other one is written in Blood, a programming language that was only days old when I started.

With a thousand people connected, one of these two servers needs 10 megabytes of memory. The other one needs 201.

So pick a side now. Left or right: which one is Next.js? I'll show you when we run this again with the names on.

Today we build both of them, from an empty folder, and you can build along. But first, I'll show you how it ends.

## 2. Every result, before we write a line

> Open scene 11. Each press shows one line of the table.

Here are the results, all of them.

[next] The code your browser downloads for the product page: 85 kilobytes in Blood, 142 and a half in Next.js. [next] On a page that is only text, Next.js sends 140 kilobytes of JavaScript. Blood sends zero.

[next] Memory with a thousand visitors: 10 megabytes against 201. [next] The folder you put on a server: 7 megabytes against 34 and a half. [next] And lines of code. Here Next.js wins, with 904 against 1,107.

**Gap: the five times**

- **With the numbers:** [next] Until the stock is live on slow 4G: [LOAD-LIVE, Blood] against [LOAD-LIVE, Next.js]. [next] Until others see a sale: [DELAY, Blood] against [DELAY, Next.js]. [next] Orders in one second: [ORDERS, Blood] against [ORDERS, Next.js]. [next] From saving a file to seeing it: [RELOAD, Blood] against [RELOAD, Next.js]. [next] And a clean build: [BUILD, Blood] against [BUILD, Next.js].
- **Without them:** [next] [next] [next] [next] [next] These last five are times. My Mac was too busy to measure them fairly, so they stay empty.

Those are the numbers. A number without a reason doesn't help you much, though. So we'll build both stores, and you'll see where each of these lines comes from.

## 3. What is Blood, and the rules

> Open scene 2.

So, what is Blood? It's a programming language, and it comes with its own web framework.

[next] The server is one program, with no Node.js next to it. [next] The interactive parts run in the browser as WebAssembly. [next] And it's version 0.0.28. So please don't move your company to it tonight.

[next] To make this fair, I set four rules.

[next] One. Same design, same database, same tests.

[next] Two. In the Blood version, we write no JavaScript. The framework brings a little of its own, and I count that too.

[next] Three. I built both with Claude, an AI. So this compares two tools, and my typing speed doesn't matter.

[next] And four. If Next.js wins something, I'll say it.

## 4. What we build, and how to follow

> Show the finished store: home page, product page, buying a pair, the "Pair 1 of 100 is yours" page, and every pair. Then show build.md.

This is the store. It's called Hundred. A home page with four shoes. A product page, where every box is one pair, and a column is one size. You pick a size, you buy, and you get a number. Pair 1 of 100. And everybody else sees your box disappear.

We build it in the same five slices, twice. First the home page, straight from the database. Then the wall of boxes. Then buying, and that's where two people fight over the last pair. Then the live connection. And then the pages that never change.

After every slice, the store runs, and you can open it in your browser. So you never type for an hour and hope.

All the code is in one document, step by step. I'll explain every part of it, but I'll speed up the typing. If you get lost, open the step with the same name and compare.

At the end, your files are the same as mine, line by line. I have a script that starts in an empty folder, follows every step, builds it, and compares. So I know the steps work.

If you only want the numbers and the reasons, jump to the last part. Everybody else, open a terminal.

# Part 2: We build it in Blood

## 5. The tools and an empty folder

> Build step: start
> Terminal. Then the folder tree in the editor.

You need a Mac with an Apple chip, and four tools. Blood itself. Node 26, for the Next.js store later. The Tailwind program, because Blood has no npm. And a small linker called wasm-ld, which turns our code into one WebAssembly file. If you have Rust, you already have it.

One thing about Blood. Install version 0.0.28, exactly that one. This language changes fast, and its makers promise nothing about older code yet.

Now make an empty folder. In it, we need two things that are the same for both stores. The first is the design: one CSS file with the colors, the fonts and the sizes, and one with the boxes of the wall. The second is the data: the tables, and a file that fills them with four shoes.

Don't type these. Copy them from the project. They aren't Blood and they aren't Next.js, and that's the point. Both stores read the same files, so neither can look better by accident.

Take ten seconds for the tables, because everything depends on them. There are only three. Drops, that's the shoes. Stock, with one row per size: how many we made, and how many are unsold. And orders, with the pair number.

And look at this line in the stock table. Unsold can never go below zero. That's our last safety net. Even if our code has a mistake, the database will refuse to sell a pair that isn't there.

## 6. Packages, and who may do what

> Build step: b-packages
> Editor: workspace.blood, contract/package.blood, contract/types.blood, server/package.blood.

A Blood project is a workspace, and a workspace has packages. We start with two. One is called contract, and the server and the browser will both use it. The other one is the server.

Look at the word caps. That means capabilities. Here the server says what it wants to touch: the clock, files, the network. And the contract package has an empty list. It can do nothing but calculate. If somebody hides a network call in there, it doesn't compile.

Then there are the grants in the workspace file. They do the same for packages that other people wrote. The SQLite package gets files and the clock, and nothing else. With npm, a package can normally read every file that you can read. Here you have to say yes first.

Now the contract itself. Stock is the message our live connection will send. It has a version, the unsold pairs per size, and how many people are here. The line above it, derive, writes the JSON code for us.

Below that are a few small functions for addresses. They look like TypeScript with a different accent. No return at the end, because the last line is the result. And this i64 means a whole number with 64 bits. Blood wants you to be exact about numbers, and you'll see that i64 everywhere.

> Terminal: blood pkg lock

Then we let Blood write its lock file. It does the same job as package-lock. It writes down the exact version of everything.

## 7. Blood, slice one: the home page

> Build step: b-home
> Editor: server/db.blood.

First slice: four shoes from the database, on a page.

We start with the database. This struct is one row, and derive sql.Row connects it to the columns by their names. The function init_db creates the tables the first time, and leaves an existing database alone. And list_drops asks for all shoes, together with the number of unsold pairs.

Look at the first line of list_drops. It says: needs a database, and fails with an SQL error. You don't find that out at three in the morning. It's written there, and the compiler checks it. The question mark at the end means: if this fails, stop here and hand the error to whoever called me.

> Editor: server/pages.blood.

Now the page. There is no HTML file and no template. We call functions on v, the view. v dot main, v dot h1, v dot link, and the class is the same Tailwind class you already know. When you read it, it's almost JSX with more brackets.

The function called shell draws what every page has: the header, the theme button and the footer. Everything a page wants to show goes in between.

Write your class names in full, always. Tailwind reads these files as plain text. If you build a class name from two pieces, Tailwind never sees it, and your color is missing.

And look at this word: Static. With it, we tell the framework that this page has no interactive part. So it sends no script. Not a small one. None.

> Editor: server/main.blood.

The third file is the server, and it's the longest one in this step. At the top we give every address a number. In routes, we connect an address to its number. And in reply, we look at the number and answer. In Next.js, folders will do this for us. Here we write it by hand, and you'll feel that in the line count.

The theme button is a normal form. It posts to our server, the server saves a cookie, and sends you back. So even dark mode works without JavaScript.

In main, at the bottom, everything comes together. This block says provide. Remember how list_drops said it needs a database? Here we hand one over. Forget one thing, and the compiler tells you which one is missing. A few lines here are only for hot reload later. I type them now, so we don't have to come back.

> Editor: styles.css, env.sh, build.sh. Then the terminal: chmod +x build.sh, ./build.sh, ./dist/hundred.

Last, a small script. It copies the fonts and the pictures, lets Tailwind make the CSS, and compiles the server.

The first build takes a while, because it compiles the whole framework too. After that it's quicker.

> Browser: http://127.0.0.1:4101, then the Network tab, then the theme button.

And there it is. Four shoes, from a real database. Open the network tab and look for JavaScript. There is none. And the whole server is this one file.

## 8. Blood, slice two: the wall

> Build step: b-wall
> Editor: ui/wall.blood.

Now the interesting part. A hundred boxes that react when you touch them. And we still write no JavaScript.

This gets its own package, called ui. And its list of capabilities is empty again. The code that runs in your visitor's browser can't even ask for a file.

Let's go through it from top to bottom. Props is what the server gives to the wall: the price, the sizes, and whether this browser already has a pair. State is what the wall remembers. Right now, that's only one thing more, the size you picked.

Then Msg. That's a list of everything that can happen. At the moment, there is one thing: somebody picks a size. The function on gets this message and changes the state. And draw turns the state into the page.

State, message, draw. If you've ever used a reducer in React, you know this already. And the rule is the same: nothing changes the page behind your back.

In draw, look at the boxes. One loop for the sizes, and one loop for the pairs. If a pair is sold, its box gets a mark, and the CSS lets it disappear. And each column is really a radio button with a label around it. That's why it works with the keyboard, and that's why the form knows your size without any code.

> Editor: wasm/wall/entry.blood, then the changes in db.blood, pages.blood and main.blood.

This tiny file is the door to the browser. One function, a few lines. From this, Blood makes the WebAssembly file.

On the server, we add the product page. load_drop reads the shoe, its sizes and your order in one transaction. Otherwise somebody could buy a pair between two questions, and the numbers wouldn't agree.

And this one line puts the wall on the page: v dot mount. It does two jobs. The server draws the wall right away, as normal HTML with the real stock. And then the browser loads the WebAssembly and takes over.

> Terminal: blood pkg lock, ./build.sh, ./dist/hundred. Browser: the product page. Pick two sizes.

Build, start, and open a shoe. A hundred boxes. I pick 43, and the column turns lime. I pick 41, and it moves.

That was our Blood code, running in the browser. If you press Buy now, you get a "not found". We have a button, but nobody is listening. So let's fix that.

## 9. Blood, slice three: selling a pair

> Build step: b-buy
> Editor: the function buy in db.blood.

This is the most important function in the whole video. If you watch only one part of the code, watch this one.

A thousand people press the same button. One pair is left. Who gets it?

The function is called buy, and everything in it happens inside tx_write. That's a write transaction. The database lets only one of them in at a time. Everybody else waits outside the door for a moment.

Inside, we ask simple questions. Does this shoe exist? Do we make this size? Is the drop open? Do you already have a pair? If you do, you get your old number back. So pressing twice doesn't hurt.

And then this line. Update stock, set unsold to unsold minus one, where unsold is greater than zero. If there is a pair, we have it. If there isn't, nothing changes, and we answer: too late.

We never read the number first and write it back later. That's the classic mistake. Two people read "one left", both write "zero", and you've sold the same shoe twice.

After that, we count how many are sold. That's your pair number. We save the order, and the transaction ends. Either all of it happened, or none of it.

Look at what comes back, too. Sold, already, too late, not open. It's a list of every possible end. And when the server answers, it has to handle each one. Forget too late, and it doesn't compile.

> Editor: order in main.blood, pair_page in pages.blood.

On the server side, a browser gets a random shopper number in a cookie. Scripts on the page can't read that cookie. We also check that the order really comes from our own page, and not from some other website.

And then we send you on to your pair page. That page is only for you. If somebody else types in the address, they see a "not found".

> Terminal: ./build.sh, ./dist/hundred. Browser: buy size 43. Then switch JavaScript off, use a private window, and buy again.

Let's try it. Size 43, buy. Pair 1 of 100 is yours.

And now watch this. I switch JavaScript off completely, and I open a private window, so I'm a new shopper. Pick a size, buy. Pair number two. It's a plain HTML form, so it doesn't need any of our code in the browser.

## 10. Blood, slice four: live in every window

> Build step: b-live
> Two windows next to each other. Buy in one. The other one doesn't change.

Two windows, side by side. I buy a pair on the left. And on the right, nothing happens. That's wrong, because that box is gone.

We could tell every window about every sale. But think about the rush. A hundred sales in a few seconds, times a thousand windows. That's a hundred thousand messages, and most of them are old when they arrive.

So we do something smarter.

> Editor: server/pulse.blood.

A sale only leaves a mark. It says: something changed here. And every 50 milliseconds, a heartbeat looks at the marks. If there is one, it reads the stock once, and sends one message to everybody.

So ten sales in the same moment become one message. You wait 50 milliseconds at most, and nobody can see that.

Blood helps a lot here. The framework already has a hub that knows every open connection, and a ticker that calls us again and again. We write what happens on each tick. This Mutex around the marks is a lock, because more than one thing can touch them.

> Editor: the changes in main.blood, then in wall.blood.

In the server, we add the live address. When a window connects, it gets the current stock first. So a window that lost its connection is up to date the moment it comes back.

In the browser, the wall gets two new messages. Live, when something arrives, and Say. Live has a few cases: open, a new stock, or the connection is lost. For the last one, we tell people that the stock may be old. A store shouldn't lie.

And listen is the whole live connection. One line: listen to this address, for the event called stock. Connecting again after a break is the framework's job.

And what is Say for? That's for people who use a screen reader. They hear the stock too, but at most every ten seconds. Nobody wants to hear a hundred sales read aloud.

There's also a new address for the owner, restock. It needs a secret key, and it puts all hundred pairs back.

> Terminal: ./build.sh, HUNDRED_KEY=demo ./dist/hundred. Two windows again. Buy on the left.

Again, two windows. I buy on the left, and the box falls on the right. I didn't touch that window.

## 11. Blood, slice five: the pages that never change

> Build step: b-rest
> Editor: record_page and about_page in pages.blood.

Two pages are missing, and they're easy, because we have everything we need.

The first one shows every pair in the order they sold. It asks the database for all orders, and draws a hundred cells. Lime is yours.

The second one is called "How it works". It explains a drop in four steps, and answers a few questions. It's only text, and it never changes.

Remember this page. It's the one from the table, with the zero. Both of these pages say Static, so they send no script at all.

> Terminal: ./build.sh, HUNDRED_KEY=demo ./dist/hundred. Browser: both pages, then the Network tab on "How it works".

Build, start, open it. There's HTML, CSS and fonts. And zero kilobytes of JavaScript. Keep that in mind for when we build the same page in Next.js.

## 12. Blood: hot reload, by hand

> Build step: b-reload
> Editor: wasm/dev, dev/main.blood, dev.sh.

The store is finished. But I wouldn't want to work like this every day. Change one word, build, restart, reload the page.

In Next.js, you never think about hot reload. In Blood, the framework can do it, but you have to set it up. We need a second door to the browser, one that can hand its state to a newer build. We need a small program that watches our folders. And a script that starts all of that.

That's 71 lines that no visitor will ever see. They're part of the price, so they're in the count.

And here I lost some time. I used the small production door for development. Everything compiled, and the page never changed. No error. So if your page doesn't move, check that dev, entry.blood says dispatch, and not dispatch_prod.

> Terminal: chmod +x dev.sh, blood pkg lock, ./dev.sh. Change a word in wall.blood and save.

I change one word and save. And the open page changes too.

That's the whole Blood store. One server, one wall, and no JavaScript from us. Now we do it all again.

# Part 3: We build it in Next.js

## 13. The project

> Build step: n-project
> Editor: package.json, tsconfig.json, next.config.ts, postcss.config.mjs, .gitignore.

Now the same store in Next.js, the way an experienced Next.js developer would write it. No extra libraries, and no tricks to make it look bad.

We have three packages for the app: Next, React, and React DOM. Everything else is types and Tailwind. And there's no database package, because SQLite is now a part of Node itself.

The versions are exact, with no little arrow in front. So you get what I got.

In the config, one line matters most: output standalone. It makes a folder with only what the server needs. That's the fair version to compare. Without it, we'd have to count the whole node_modules folder.

The other lines tell Next.js where our shared design is, and add two headers, the same ones the Blood store sends.

> Terminal: npm ci

Then npm ci, and it installs exactly what's in the lock file.

## 14. Next.js, slice one: the home page

> Build step: n-home
> Editor: lib/db.ts.

The same first slice: four shoes from the database.

Here is the database file. The query is the same SQL, word for word. We open the file, create the tables if they're missing, and prepare our questions once, so they're fast later.

Look at globalThis. During development, Next.js loads our files again and again. Without this line, each time would open a new database connection. Remember this word. It comes back, and then it's more serious.

And the first import says server-only. If somebody imports this file into browser code by mistake, the build stops. In Blood, the empty list of capabilities did that job.

> Editor: shoe.tsx, theme-button.tsx, layout.tsx.

The layout is what shell was in Blood: header, footer, and the page in between.

There's one small script in here, and it runs before the first paint. It reads the theme from the cookie. Why not on the server? Because then every page would have to be made again for every visitor, and our text page could never be a static file. That's a decision, and it's the one I'd make in a real project.

The theme button is our first client component. In Blood it was a form, and here it changes the page directly.

> Editor: page.tsx, not-found.tsx. Terminal: npm run dev. Browser: http://127.0.0.1:4201.

And the home page. Look how short this is. The file is called page, it's in the app folder, and that's the address. No route numbers, no list. The component reads the database directly, because it runs on the server.

One line is easy to miss: await connection. Without it, Next.js would read the stock once, while building, and show that number forever.

Start it, and there are our four shoes. And hot reload is already on. I didn't do anything for it.

## 15. Next.js, slice two: the wall

> Build step: n-wall
> Editor: lib/http.ts, lib/visit.ts, use-stock.ts, wall.tsx.

Slice two, the wall. First two small helpers. One checks what comes from outside, like a size or a shopper number. The other one loads the drop for this visitor. It's wrapped in cache, because the page title and the page both need it, and we don't want to ask the database twice.

Now wall.tsx. At the top it says use client. From here on, the code goes to the browser. And React goes with it.

You know everything in here. useState for the size you picked. A map for the sizes, and in it, one box per pair. A radio button in every column. The same classes, the same words, the same form. If you put this next to the Blood file, you can point at each part and find its partner.

> Editor: app/drops/[slug]/page.tsx. Browser: the product page.

The page itself is a server component. The folder is called slug, in square brackets, so one file serves all four shoes. It draws the shoe on the left, and gives the wall its first stock.

The story of the shoe and the size guide are down here. They're on the server side too. So that text is not part of the browser's code. If you take one habit from this video, take this one: keep use client as small as you can.

And there is our wall. I pick a size, and it turns lime. And it's the same picture as before.

## 16. Next.js, slice three: selling a pair

> Build step: n-buy
> Editor: buyPair in lib/db.ts, next to buy in db.blood.

Selling a pair. And here they are, side by side, because I want you to see how little is different.

In SQLite, begin immediate means: I'm going to write, let me in first. It's the same thing that tx_write did in Blood. We ask the same questions in the same order. And then the same line: take one, where unsold is greater than zero. If nothing changed, you're too late.

So the part that protects the last pair is not Blood, and it's not Next.js. It's the database, and one good line of SQL. Both stores are equally safe here.

> Editor: buy/route.ts, pairs/[pair]/page.tsx.

The route is a file called route, in a folder called buy. It reads the form, calls our function, and sends you on.

Maybe you're asking: why not a Server Action? It would be fine. But I wanted a plain form that behaves the same way in both stores, with and without JavaScript. So nobody gets an advantage.

One difference. TypeScript also knows every possible answer here. But it lets me forget one, if I'm not careful. In Blood, the match forced me to write them all.

> Browser: buy a pair, then once with JavaScript switched off.

Size 42, buy. Pair 1 of 100. JavaScript off, private window, and again. Pair 2. The same as before.

## 17. Next.js, slice four: live in every window

> Build step: n-live
> Editor: lib/live.ts.

Now the live connection. Next.js has nothing ready for this, so we write it ourselves. It's about 60 lines, and this is the hardest file on this side.

We have the same idea: a sale leaves a mark, and every 50 milliseconds, one message goes to everybody. For each shoe we keep a room. A room is a set of open windows. When somebody connects, they join the room. When they leave, we take them out. And when the room is empty, we stop its heartbeat.

And here is globalThis again. This time it's not about development. Next.js bundles each route on its own. The route that sells a pair and the route that holds the windows are two different bundles. With a normal variable, each could have its own list. You'd sell a pair, and nobody would hear about it. So the list has to live in a place that both of them share.

We also have to think about a window that stopped reading, for example a laptop that went to sleep. If we keep sending, the messages pile up in memory. So after a while we drop it. It connects again later and gets the current stock.

> Editor: live/route.ts, restock/route.ts, use-stock.ts, wall.tsx.

The live route is short, but look at this header: no-transform. Without it, Next.js compresses the stream, and it holds the messages back to do that. Your live page would arrive in lumps.

In the browser, we finish our hook, useStock. An effect opens the connection, and closes it when you leave the page. When a message comes in, we merge it. And we ignore anything older than what we already show.

The browser connects again by itself, but not after an error from the server. So that part is ours. And this is the ten-second announcement for screen readers, the same as in Blood.

> Terminal: HUNDRED_KEY=demo npm run dev. Two windows. Buy on the left.

Two windows. Buy on the left. And the box falls on the right.

## 18. Next.js, slice five: the pages that never change

> Build step: n-rest
> Editor: record/page.tsx, about/page.tsx.

The last two pages. Every pair, in the order they sold, and "How it works". Two folders, two files, and no change anywhere else.

In both of them there is no use client, and no state. They're as simple as a page can be.

> Terminal: npm run build, then HUNDRED_KEY=demo npm start. Point at the list of routes.

Now the production build. And look at this list. Next.js tells you which pages it made ahead of time. "How it works" is one of them. It's finished HTML, and the server only has to hand it over.

> Browser: "How it works", Network tab, filter on JavaScript.

So, open the network tab. The page is static, we wrote no client code for it, and still, there is JavaScript. React, the router, and our theme button. 140 kilobytes, for a page that only has text.

That's the line from the table. Now you've built it yourself, and you know where it comes from.

# Part 4: What we measured, and why

## 19. Are they really the same?

> Two stores next to each other. Then the terminal with the tests.

Two stores, done. Before we compare any number, we have to check that they really do the same. Otherwise the numbers mean nothing.

One set of tests runs against both. It buys, it fights over the last pair, it loses the connection, it uses only the keyboard, it switches JavaScript off. Both stores have to pass every one, and they do.

And then pictures. Every page, in eight window sizes, dark and light, compared with the design, pixel by pixel. That's 240 pictures for each store, and the biggest difference was four pixels.

## 20. The same job, side by side

> Open scene 5. Blood is on the left, TypeScript on the right.

Before the numbers, one more look at the code. These are the three pieces that matter, next to each other.

Selling a pair. [next] You can read both sides now. The bright lines are the ones that protect the last pair.

[next] Keeping the stock live in the browser. [next] In React, it's an effect, and some state. In Blood, it's one more case in the list of things that can happen.

[next] And telling a thousand windows. [next] Blood had the hub and the ticker ready, and we wrote the room and the heartbeat ourselves in Next.js.

So Blood gave us more for live updates. Next.js gave us more for everything around it: the addresses, hot reload, the build.

## 21. What the browser downloads

> Open scene 6.

Now the numbers, and this time with the reasons. First, the page with only text.

[next] Next.js sends 140 kilobytes of JavaScript. Blood sends zero. [next] And with fonts and styles, it's 212 against 66.

[next] On the product page, Blood needs code too. [next] There it's 85 kilobytes against 142 and a half. [next] And for the whole page, 152 against 216.

[next] So what's in there? [next] Blood sends 70 kilobytes of WebAssembly. That's our wall and the framework in one file. And about 15 of JavaScript to start it.

[next] In Next.js, React is 72. Next.js itself, with our theme button, is 68. And the wall we wrote is two. You pay for the tools, and hardly anything for your own code.

[next] But be fair here. In Next.js you pay that once, and the next pages share most of it. In Blood, every interactive part brings its own file. In a big app with many of them, this can look different.

## 22. The same page on slow 4G

> Open scene 7. Press **Try slow 4G**. Wait until both are live.

What does that mean on a bad connection? The names are hidden again, so you can still change your guess.

Look closely. Both show the real stock before any of our code has run, because the server sends a finished page. What we wait for is the moment it goes live.

On slow 4G, a hundred kilobytes take about half a second. So here the size of the code really counts.

[next]

**Gap: LOAD-VISIBLE and LOAD-LIVE**

- **With the numbers:** [next] Until you see the page: [LOAD-VISIBLE, Blood] for Blood, and [LOAD-VISIBLE, Next.js] for Next.js. [next] And until it's live: [LOAD-LIVE, Blood] against [LOAD-LIVE, Next.js].
- **Without them:** [next] [next] I have no times here that I trust yet, so I won't name a winner. The stage shows seconds, but there both stores share one computer. That's a demo, and no result.

## 23. The rush, with the names

> Open scene 8.

And now the answer. Blood is on the left. Next.js is on the right. Did you pick the right side?

> Press **Send in 1,000 shoppers**.

A thousand shoppers arrive in each store. And now they all want to buy. You know what happens inside now. Every sale goes through that one line of SQL, and leaves a mark. And the heartbeat tells everybody.

> Let the rush run. When it is over, press **Every pair**.

Here is every pair, in the order they sold. One to a hundred, in both stores. Nobody got pair 101, and nothing was sold twice. For a real store, that matters more than any speed.

[next] So what did it cost? [next] With a thousand open windows, Blood's server uses about 10 megabytes of memory. Next.js uses 201.

**Gap: DELAY and ORDERS**

- **With the numbers:** [next] Until other people see a sale, it takes [DELAY, Blood] in Blood, and [DELAY, Next.js] in Next.js. Up to 50 milliseconds of that is our own heartbeat. [next] And in one second, Blood answers [ORDERS, Blood] orders, and Next.js [ORDERS, Next.js].
- **Without them:** [next] [next] The two speed tests here are still open, so let's stay with the memory.

[next] Why is it so different? [next] Blood's server is one compiled program, and it has no garbage collector. Everything you see fits in 10 megabytes.

[next] Next.js runs inside Node.js. So I also tested a plain Node server, without Next.js. For the same thousand connections, that alone needs 54. [next] The rest is Next.js and our store. So a good part of it is the price of a whole JavaScript engine, and you'd pay that with any Node framework.

## 24. A day of working with it

> Open scene 9.

A server isn't the only one who has to live with this code. We do too, and you've just seen both sides.

[next] Here Next.js wins. 904 lines against 1,107. You know why: the route numbers, the list of addresses, and those 71 lines for hot reload.

**Gap: RELOAD and BUILD**

- **With the numbers:** [next] When I save a file, I see the change after [RELOAD, Blood] in Blood, and after [RELOAD, Next.js] in Next.js. [next] A clean build takes [BUILD, Blood] in Blood, and [BUILD, Next.js] in Next.js.
- **Without them:** [next] [next] Saving a file and building still have to be measured on a quiet Mac. So you get no number from me yet.

And then there's the part I can't put in a table. When you're stuck in Next.js, somebody has had your problem before. You search, and you find an answer. When you're stuck in Blood, you read the source code of Blood. There's nobody to ask yet.

## 25. What went wrong

> Open scene 10.

And things did go wrong. Here are four moments from my diary.

[next] One. My Buy button didn't show a price. It showed the code for the price. In Blood, two dollar signs mean one real dollar sign, and I got that wrong. The compiler said nothing. The browser tests found it.

[next] Two, the hot reload you've already seen. Everything compiled, no error, and the page didn't move. About six minutes.

[next] Three is Next.js, in a small voting app I built before this one. I voted, left the page, and pressed Back. And my vote was gone. It was safe in the database, but the browser showed an old page from its memory.

[next] And four is the one to remember. My first speed measurements were worthless. Other programs were running on my Mac, and the same store was almost five times slower from one try to the next. So if a benchmark video doesn't tell you what else was running, be careful. That includes mine.

## 26. So, should you switch?

> Open scene 12.

So, should you switch?

[next] If your job depends on it, stay with Next.js. It has years of fixes, thousands of libraries, and people who know it. Blood calls itself early pre-alpha, and says that everything can still change.

[next] If you want to build a small live tool, or see where the web could go, try Blood for an evening. You have a whole store to start from now.

[next] And this is what I take with me. A page that never changes doesn't need 140 kilobytes of JavaScript. You don't need a new language to think about that. You can ask that question in your next project, on Monday.

This was one small store, on one Mac, in one browser. My numbers can't tell you more than that.

[next] So, did you guess the right store at the start? Blood was on the left. Write me which side you picked, and why. And if you built along, tell me which step was the hardest. All the code, the steps and the raw numbers are in the project. See you in the next one.

## End

# Filling the gaps

When the timed tests are in, take the numbers from [RESULTS.md, section 6](../sneaker-drop/RESULTS.md) and choose the sentence that fits.

| If the table says | Say |
|---|---|
| One side is better | "Here Blood wins, with … against …", or "Here Next.js wins, with … against …" |
| Too close to call | "There's no real difference. My runs overlap, so I won't name a winner." |
| Not yet | The version without the numbers |

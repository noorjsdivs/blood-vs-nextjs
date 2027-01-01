import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "How it works" };

/** `left` and `mine` draw the small wall: pairs left per size, and the lime column. */
const STEPS = [
  { title: "The drop opens", text: "We make 100 pairs of each shoe. Every box on the wall is one real pair in stock.", left: [4, 6, 7, 5, 3] },
  { title: "You pick a size", text: "Each column is one size. The one you pick turns lime. Lime always means yours.", left: [4, 6, 7, 5, 3], mine: 2 },
  { title: "The boxes go", text: "When somebody buys a pair, its box disappears for everybody, in every open window.", left: [2, 3, 4, 2, 1], mine: 2 },
  { title: "One pair is left", text: "Two people press Buy at the same moment. The first order gets it. The other is told at once.", left: [0, 0, 1, 0, 0], mine: 2 },
];

const QUESTIONS = {
  "Can a pair be sold twice?": "No. Taking the pair and saving the order are one step in the database. Either both happen or neither does.",
  "What if my connection drops?": "The page tells you, and connects again by itself. You can still buy while you wait.",
  "Does it work without JavaScript?": "Yes. Buying is a plain form. Only the live stock needs code in your browser.",
  "Can I buy two?": "No. It is one pair per browser for each drop. If you try again, you see the pair you already have.",
};

const PARTS = {
  Server: "Next.js, running on Node.js",
  "Live wall": "React, running as JavaScript",
  "Live stock": "Server-Sent Events",
  Database: "SQLite",
};

export default function AboutPage() {
  return (
    <main id="content" tabIndex={-1} className="first-screen flex flex-col gap-gutter px-gutter pt-3 pb-gutter outline-none md:pt-4">
      <h1 className="font-display text-question-md font-bold text-balance">How a drop works</h1>
      <ol className="grid max-w-page gap-x-gutter gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ title, text, left, mine }, i) => (
          <li key={title} className="flex flex-col gap-4">
            <SmallWall left={left} mine={mine} />
            <div>
              <h2 className="mb-2 font-display text-title font-bold">{`${i + 1}. ${title}`}</h2>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <Section title="Good to know">
        <dl className="grid gap-x-gutter gap-y-8 md:grid-cols-2">
          {Object.entries(QUESTIONS).map(([question, answer]) => (
            <div key={question} className="max-w-prose">
              <dt className="mb-1 text-lg font-semibold">{question}</dt>
              <dd>{answer}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title="Built twice">
        <p className="max-w-prose text-lg">This store exists in two versions that look and behave the same. This one is built with Next.js.</p>
        <dl className="grid gap-x-gutter gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(PARTS).map(([name, value]) => (
            <div key={name}>
              <dt className="text-muted">{name}</dt>
              <dd className="text-lg font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex max-w-page flex-col gap-6 border-t border-rule pt-gutter">
      <h2 className="font-display text-question-sm font-bold">{title}</h2>
      {children}
    </section>
  );
}

const MADE = [4, 6, 7, 5, 3];

function SmallWall({ left, mine }: { left: number[]; mine?: number }) {
  return (
    <div className="flex items-end gap-1.5" aria-hidden="true">
      {MADE.map((made, column) => (
        <span key={column} className={`stack flex-1 ${column === mine ? "mine" : ""}`}>
          {Array.from({ length: made }, (_, box) => (
            <span key={box} className="box" data-sold={box >= left[column]! ? "" : undefined} />
          ))}
        </span>
      ))}
    </div>
  );
}

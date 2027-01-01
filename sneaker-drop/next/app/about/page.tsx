import type { Metadata } from "next";

export const metadata: Metadata = { title: "How it works" };

export default function AboutPage() {
  return (
    <main id="content" tabIndex={-1} className="flex flex-1 flex-col gap-10 px-gutter pt-3 pb-gutter outline-none md:pt-4">
      <h1 className="font-display text-question-md font-bold text-balance">How a drop works</h1>
      <div className="grid max-w-page gap-x-gutter gap-y-8 md:grid-cols-3">
        <Section title="100 pairs, once">
          We make 100 pairs of each shoe. Every box on the wall is one real pair in stock. When a box is gone, somebody bought it.
        </Section>
        <Section title="One pair each">
          You can buy one pair per drop. If two people want the last pair at the same moment, the first order gets it and the other is told at once.
        </Section>
        <Section title="Built twice">This store exists in two versions that look and behave the same. This one is built with Next.js.</Section>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: string }) {
  return (
    <section className="max-w-prose">
      <h2 className="mb-2 font-display text-title font-bold">{title}</h2>
      <p>{children}</p>
    </section>
  );
}

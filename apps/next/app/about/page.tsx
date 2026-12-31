import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <main id="content" tabIndex={-1} className="mx-auto flex w-full max-w-page flex-1 flex-col gap-8 px-gutter pt-4 pb-gutter outline-none md:pt-8">
      <h1 className="font-display text-question-md font-bold">About LiveVote</h1>
      <div className="flex max-w-prose flex-col gap-5 text-lg">
        <p>LiveVote is a small voting app. Ask a question, share the page and watch the votes come in.</p>
        <p>Each browser gets one vote per poll, remembered with a cookie. Vote again to change it.</p>
        <p>The same app was built twice, once with Blood and once with Next.js. This one is Next.js.</p>
        <p>This page has no live data. It shows what each one sends for a page that only needs text.</p>
      </div>
    </main>
  );
}

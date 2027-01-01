import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main id="content" tabIndex={-1} className="first-screen flex flex-col items-start gap-8 px-gutter pt-3 pb-gutter outline-none md:pt-4">
      <h1 className="font-display text-question-md font-bold text-balance">This page doesn&apos;t exist.</h1>
      <Link href="/" className="inline-flex min-h-14 items-center justify-center rounded-control bg-lime px-6 text-lg font-bold text-ink hover:bg-lime-press">
        See all drops
      </Link>
    </main>
  );
}

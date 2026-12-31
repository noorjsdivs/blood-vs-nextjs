import type { Metadata } from "next";
import { MainLink } from "@/components/main-link";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main id="content" tabIndex={-1} className="mx-auto flex w-full max-w-page flex-1 flex-col items-start gap-8 px-gutter pt-4 pb-gutter outline-none md:pt-8">
      <h1 className="font-display text-question-md font-bold text-balance">This page doesn&apos;t exist.</h1>
      <MainLink href="/">See all polls</MainLink>
    </main>
  );
}

import type { Metadata } from "next";
import { CreateForm } from "./create-form";

export const metadata: Metadata = { title: "New poll" };

export default function NewPollPage() {
  return (
    <main id="content" tabIndex={-1} className="mx-auto flex w-full max-w-page flex-1 flex-col gap-8 px-gutter pt-4 outline-none md:pt-8">
      <h1 className="font-display text-question-md font-bold">New poll</h1>
      <CreateForm />
    </main>
  );
}

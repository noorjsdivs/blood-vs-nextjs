import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import { loadPoll, parseId } from "@/lib/db";
import { validVoter } from "@/lib/http";
import { LivePoll } from "./live-poll";

// Read once per request, used by both the title and the page.
const getPoll = cache(async (raw: string) => {
  const voter = validVoter((await cookies()).get("voter")?.value);
  const id = parseId(raw);
  return (id !== null && loadPoll(id, voter)) || notFound();
});

export async function generateMetadata({ params }: PageProps<"/p/[id]">): Promise<Metadata> {
  return { title: (await getPoll((await params).id)).question };
}

export default async function PollPage({ params }: PageProps<"/p/[id]">) {
  const poll = await getPoll((await params).id);
  return (
    <main id="content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
      <LivePoll key={poll.id} initial={poll} />
    </main>
  );
}

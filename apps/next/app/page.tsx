import Link from "next/link";
import { connection } from "next/server";
import { MainLink } from "@/components/main-link";
import { type ListItem, listPolls } from "@/lib/db";
import { votesText } from "@/lib/tally";

export default async function HomePage() {
  await connection(); // read the database on every request, not at build time
  const polls = listPolls();
  return (
    <main id="content" tabIndex={-1} className="mx-auto flex w-full max-w-page flex-1 flex-col gap-8 px-gutter pt-4 pb-gutter outline-none md:gap-12 md:pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-question-md font-bold">Polls</h1>
        <MainLink href="/new">New poll</MainLink>
      </div>
      {polls.length === 0 && (
        <div className="flex flex-col gap-1">
          <p className="text-lg font-semibold">No polls yet.</p>
          <p className="text-muted">Create the first one.</p>
        </div>
      )}
      <ul className="grid gap-x-gutter md:grid-cols-2">
        {polls.map((poll) => (
          <PollItem key={poll.id} poll={poll} />
        ))}
      </ul>
    </main>
  );
}

function PollItem({ poll }: { poll: ListItem }) {
  return (
    <li className="@container flex border-t-2 border-rule">
      <Link href={`/p/${poll.id}`} className="group flex min-w-0 flex-1 flex-col justify-between gap-5 py-5 @card:gap-8 @card:py-8">
        <span className="font-display text-title font-bold text-balance underline-offset-4 wrap-break-word group-hover:underline @card:text-question-sm">
          {poll.question}
        </span>
        <span className="flex items-center gap-3 text-lg font-semibold tabular-nums">
          <span className={`size-3 shrink-0 rounded-full border-2 border-text ${poll.closed ? "" : "bg-text"}`} />
          <span>{poll.closed ? "Closed" : "Open"}</span>
          <span>{votesText(poll.votes)}</span>
        </span>
      </Link>
    </li>
  );
}

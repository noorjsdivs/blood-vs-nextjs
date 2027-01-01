import Link from "next/link";
import { connection } from "next/server";
import { BACKDROP, Shoe } from "@/components/shoe";
import { type Drop, listDrops } from "@/lib/db";
import { dropPath, pairsText } from "@/lib/stock";

export default async function HomePage() {
  await connection(); // read the database on every request, not at build time
  const [first, ...others] = listDrops();
  return (
    <main id="content" tabIndex={-1} className="first-screen flex flex-col outline-none">
      <div className="flex flex-col gap-3 px-gutter pt-3 pb-6 md:pt-4 md:pb-8">
        <h1 className="font-display text-question-md font-bold text-balance">100 pairs of each shoe. No second run.</h1>
        <p className="max-w-prose text-lg text-balance text-muted">One pair each, first come, first served. Open a drop and watch the boxes go.</p>
      </div>
      <ul className="grid flex-1 grid-cols-1 md:grid-cols-3">
        {first && <DropItem drop={first} large />}
        {others.map((drop) => (
          <DropItem key={drop.id} drop={drop} />
        ))}
      </ul>
    </main>
  );
}

function stateOf({ opens, unsold }: Drop) {
  if (opens) return opens;
  return unsold === 0 ? "Sold out" : `${pairsText(unsold)} left`;
}

function DropItem({ drop, large = false }: { drop: Drop; large?: boolean }) {
  return (
    <li className={`flex text-ink ${BACKDROP[drop.slug]} ${large ? "md:col-span-3 lg:col-span-2 lg:row-span-3" : ""}`}>
      <Link
        href={dropPath(drop.slug)}
        className={`group flex flex-1 flex-col px-gutter py-5 focus-visible:-outline-offset-8 focus-visible:outline-ink ${large ? "md:py-gutter" : ""}`}
      >
        <span className="flex items-baseline justify-between gap-4">
          <span
            className={`font-display font-bold group-hover:underline group-hover:decoration-4 group-hover:underline-offset-8 ${large ? "text-name" : "text-title"}`}
          >
            {drop.name}
          </span>
          <span className="font-display text-title font-bold">{`$${drop.price}`}</span>
        </span>
        <span className="flex flex-1 items-center justify-center py-2">
          <Shoe drop={drop} className={large ? "w-full max-w-3xl" : "w-full max-w-56"} first={large} />
        </span>
        {large ? (
          <span className="flex items-baseline justify-between gap-4">
            <span className="font-display text-title font-bold">{stateOf(drop)}</span>
            <span className="text-lg font-semibold underline underline-offset-4">Choose your size</span>
          </span>
        ) : (
          <span className="font-semibold">{stateOf(drop)}</span>
        )}
      </Link>
    </li>
  );
}

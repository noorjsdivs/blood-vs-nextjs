import Link from "next/link";
import { connection } from "next/server";
import { BACKDROP, Shoe } from "@/components/shoe";
import { type Drop, listDrops } from "@/lib/db";
import { dropPath, pairsText } from "@/lib/stock";

export default async function HomePage() {
  await connection(); // read the database on every request, not at build time
  const [first, ...others] = listDrops();
  return (
    <main id="content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
      <h1 className="px-gutter pt-3 pb-6 font-display text-question-md font-bold text-balance md:pt-4 md:pb-8">100 pairs of each shoe. No second run.</h1>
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
        <span className={`font-semibold ${large ? "text-lg" : ""}`}>{stateOf(drop)}</span>
      </Link>
    </li>
  );
}

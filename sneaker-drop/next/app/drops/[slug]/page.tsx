import type { Metadata } from "next";
import { BACKDROP, Shoe } from "@/components/shoe";
import { parseNumber } from "@/lib/http";
import { countHere } from "@/lib/live";
import { getDrop } from "@/lib/visit";
import { Wall } from "./wall";

export async function generateMetadata({ params }: PageProps<"/drops/[slug]">): Promise<Metadata> {
  return { title: (await getDrop((await params).slug)).drop.name };
}

export default async function DropPage({ params, searchParams }: PageProps<"/drops/[slug]">) {
  const { drop, sizes, order } = await getDrop((await params).slug);
  const late = parseNumber((await searchParams).late);
  return (
    <main id="content" tabIndex={-1} className="grid flex-1 grid-cols-1 grid-rows-[auto_1fr] outline-none sm:grid-cols-2 sm:grid-rows-1">
      <div className={`flex flex-col px-gutter pt-4 pb-3 text-ink sm:py-gutter ${BACKDROP[drop.slug]}`}>
        <div className="flex items-baseline justify-between gap-4 sm:flex-col sm:justify-start sm:gap-3">
          <h1 className="font-display text-name font-bold">{drop.name}</h1>
          <p className="font-display text-title font-bold tabular-nums">{`$${drop.price}`}</p>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <Shoe drop={drop} className="w-full max-w-shoe sm:max-w-none" first />
        </div>
      </div>
      <Wall
        key={drop.id}
        slug={drop.slug}
        price={drop.price}
        open={!drop.opens}
        pair={order?.pair ?? null}
        late={sizes.some((s) => s.size === late) ? late : null}
        initial={{ version: drop.version, sizes, here: countHere(drop.id) + 1 }}
      />
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { BACKDROP, Shoe } from "@/components/shoe";
import type { Drop } from "@/lib/db";
import { parseNumber } from "@/lib/http";
import { countHere } from "@/lib/live";
import { recordPath } from "@/lib/stock";
import { getDrop } from "@/lib/visit";
import { Wall } from "./wall";

export async function generateMetadata({ params }: PageProps<"/drops/[slug]">): Promise<Metadata> {
  return { title: (await getDrop((await params).slug)).drop.name };
}

export default async function DropPage({ params, searchParams }: PageProps<"/drops/[slug]">) {
  const { drop, sizes, order } = await getDrop((await params).slug);
  const late = parseNumber((await searchParams).late);
  return (
    <>
      <main id="content" tabIndex={-1} className="first-screen grid grid-cols-1 grid-rows-[auto_1fr] outline-none sm:grid-cols-2 sm:grid-rows-1">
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
      <Details drop={drop} />
    </>
  );
}

/** Foot length in cm for sizes 38 to 47. */
const FOOT = ["23.8", "24.5", "25.2", "25.8", "26.5", "27.2", "27.8", "28.5", "29.2", "29.8"];

/** The shoe's story and the size guide, below the fold. A Server Component, so none of it is sent as code. */
function Details({ drop }: { drop: Drop }) {
  const facts = { Upper: drop.upper, Sole: drop.sole, Made: "100 pairs, and never again" };
  return (
    <aside aria-label={`About ${drop.name}`} className="grid gap-x-gutter gap-y-10 border-t border-rule px-gutter py-gutter md:grid-cols-2">
      <section className="flex flex-col gap-5">
        <h2 className="font-display text-question-sm font-bold text-balance">{`About ${drop.name}`}</h2>
        <p className="max-w-prose text-lg">{drop.story}</p>
        <dl className="grid max-w-prose grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          {Object.entries(facts).map(([name, value]) => (
            <Fragment key={name}>
              <dt className="text-muted">{name}</dt>
              <dd className="font-medium">{value}</dd>
            </Fragment>
          ))}
        </dl>
        <p>
          <Link href={recordPath(drop.slug)} className="inline-flex min-h-tap items-center font-semibold underline underline-offset-4">
            See every pair, in the order they sold
          </Link>
        </p>
      </section>
      <section className="flex flex-col gap-5">
        <h2 className="font-display text-question-sm font-bold text-balance">Find your size</h2>
        <p className="max-w-prose text-lg">{`${drop.fit}. Measure your foot from heel to toe, and pick the size above that length.`}</p>
        <dl className="grid grid-cols-5 gap-x-2 gap-y-4 tabular-nums">
          {FOOT.map((cm, i) => (
            <div key={cm} className="border-t border-rule pt-2">
              <dt className="font-display text-title font-bold">{38 + i}</dt>
              <dd className="text-sm text-muted">{`${cm} cm`}</dd>
            </div>
          ))}
        </dl>
      </section>
    </aside>
  );
}

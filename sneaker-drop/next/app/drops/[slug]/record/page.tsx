import type { Metadata } from "next";
import Link from "next/link";
import { type Drop, listOrders } from "@/lib/db";
import { dropPath } from "@/lib/stock";
import { getDrop } from "@/lib/visit";

export async function generateMetadata({ params }: PageProps<"/drops/[slug]/record">): Promise<Metadata> {
  return { title: `Every pair of ${(await getDrop((await params).slug)).drop.name}` };
}

/** All 100 pairs of a drop, in the order they sold. */
export default async function RecordPage({ params }: PageProps<"/drops/[slug]/record">) {
  const { drop, order } = await getDrop((await params).slug);
  const orders = listOrders(drop.id);
  return (
    <main id="content" tabIndex={-1} className="first-screen flex flex-col gap-6 px-gutter pt-3 pb-gutter outline-none md:pt-4">
      <h1 className="font-display text-question-md font-bold text-balance">{`Every pair of ${drop.name}`}</h1>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div className="max-w-prose">
          <p className="text-lg font-semibold">{summary(drop, orders.map((o) => o.placedAt))}</p>
          <p className="text-muted">The large number is the pair, in the order they sold. Below it is the EU size. Lime is yours.</p>
        </div>
        <Link href={dropPath(drop.slug)} className="inline-flex min-h-tap items-center font-semibold underline underline-offset-4">
          {`Back to ${drop.name}`}
        </Link>
      </div>
      <ol className="grid grid-cols-5 gap-1 tabular-nums sm:grid-cols-10 sm:gap-1.5">
        {Array.from({ length: 100 }, (_, i) => (
          <Pair key={i} pair={i + 1} size={orders[i]?.size} mine={order?.pair === i + 1} />
        ))}
      </ol>
    </main>
  );
}

function Pair({ pair, size, mine }: { pair: number; size?: number; mine: boolean }) {
  const look = size === undefined ? "border border-rule text-muted" : mine ? "bg-lime text-ink" : "bg-text text-page";
  return (
    <li className={`flex min-h-16 flex-col justify-between p-2 ${look}`}>
      <span className="font-display text-title font-bold">{pair}</span>
      {size === undefined ? <span className="sr-only">not sold</span> : <span className="text-sm">{size}</span>}
    </li>
  );
}

function summary({ opens }: Drop, times: number[]) {
  const n = times.length;
  if (opens) return "This drop hasn't opened yet. All 100 pairs are waiting.";
  if (n === 0) return "Nobody has bought a pair yet. All 100 are waiting.";
  if (n === 1) return "1 sold, 99 left.";
  const took = timeSpan(times[n - 1]! - times[0]!);
  return n === 100 ? `All 100 sold in ${took}.` : `${n} sold, ${100 - n} left. The newest sold ${took} after the first.`;
}

function timeSpan(seconds: number) {
  if (seconds === 1) return "1 second";
  if (seconds < 120) return `${seconds} seconds`;
  return seconds < 7200 ? `${Math.floor(seconds / 60)} minutes` : `${Math.floor(seconds / 3600)} hours`;
}

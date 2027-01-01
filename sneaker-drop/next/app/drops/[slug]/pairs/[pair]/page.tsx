import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BACKDROP, Shoe } from "@/components/shoe";
import { parseNumber } from "@/lib/http";
import { dropPath, recordPath } from "@/lib/stock";
import { getDrop } from "@/lib/visit";

const LINE = "inline-flex min-h-tap items-center font-semibold underline underline-offset-4";

/** Only the browser that bought this pair can see it. */
async function getOrder(params: PageProps<"/drops/[slug]/pairs/[pair]">["params"]) {
  const { slug, pair } = await params;
  const { drop, order } = await getDrop(slug);
  if (!order || parseNumber(pair) !== order.pair) notFound();
  return { drop, order };
}

export async function generateMetadata({ params }: PageProps<"/drops/[slug]/pairs/[pair]">): Promise<Metadata> {
  return { title: `Pair ${(await getOrder(params)).order.pair}` };
}

export default async function PairPage({ params }: PageProps<"/drops/[slug]/pairs/[pair]">) {
  const { drop, order } = await getOrder(params);
  return (
    <main id="content" tabIndex={-1} className="first-screen grid grid-cols-1 outline-none sm:grid-cols-2">
      <div className={`flex items-center justify-center px-gutter py-6 ${BACKDROP[drop.slug]}`}>
        <Shoe drop={drop} className="w-full max-w-shoe sm:max-w-none" first />
      </div>
      <div className="flex flex-col justify-center gap-8 px-gutter py-8">
        <h1 className="font-display text-question-md font-bold text-balance">{`Pair ${order.pair} of 100 is yours`}</h1>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-6 bg-lime p-6 text-ink sm:p-8">
          <div className="col-span-2">
            <LabelCell name="Shoe" value={drop.name} />
          </div>
          <LabelCell name="EU size" value={String(order.size)} />
          <LabelCell name="Price" value={`$${drop.price}`} />
        </dl>
        <div>
          <p className="max-w-prose text-muted">This is a demo store: no payment was taken and nothing ships.</p>
          <p className="flex flex-wrap gap-x-8">
            <Link href={dropPath(drop.slug)} className={LINE}>
              Watch the rest sell
            </Link>
            <Link href={recordPath(drop.slug)} className={LINE}>
              See every pair
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

function LabelCell({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="font-medium">{name}</dt>
      <dd className="font-display text-question-sm font-bold tabular-nums">{value}</dd>
    </div>
  );
}

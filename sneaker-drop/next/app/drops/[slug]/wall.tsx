"use client";

import Link from "next/link";
import { useState } from "react";
import { dropPath, pairPath, pairsText, peopleText, recordPath, type Size } from "@/lib/stock";
import { countLeft, type Shelf, useStock } from "./use-stock";

type WallProps = {
  slug: string;
  price: number;
  open: boolean;
  /** This browser's pair number. */
  pair: number | null;
  /** The size that sold out before this browser's order arrived. */
  late: number | null;
  initial: Shelf;
};

/**
 * Pairs left, 100 boxes that are also the size picker, and the Buy button.
 * Buying is a plain form, so it works before this code runs. The code keeps the stock live.
 */
export function Wall({ slug, price, open, pair, late, initial }: WallProps) {
  const { sizes, here, offline, said } = useStock(slug, initial);
  const [picked, setPicked] = useState<number | null>(null);

  const total = countLeft(sizes);
  const mine = sizes.find((s) => s.size === picked)?.unsold ?? 0;
  const canBuy = open && pair === null && total > 0;
  const gone = canBuy && picked !== null && mine === 0;
  const tooLate = canBuy && late !== null && picked === null;

  return (
    <form
      method="post"
      action={`/api${dropPath(slug)}/buy`}
      className="flex min-w-0 flex-col justify-between gap-3 px-gutter pt-4 sm:gap-5 sm:pt-gutter sm:pb-gutter"
    >
      <div className="flex items-end justify-between gap-4">
        <p className="flex items-end gap-3 font-display font-bold">
          <span className="text-count tabular-nums">{total}</span>
          <span className="text-title">
            {total === 1 ? "pair" : "pairs"}
            <br />
            left
          </span>
        </p>
        <p className="text-right text-sm text-muted tabular-nums">{offline ? "Reconnecting. Stock may be out of date." : peopleText(here)}</p>
      </div>
      <fieldset className="min-w-0">
        <legend className="mb-2 flex w-full flex-wrap justify-between gap-x-4 sm:mb-3">
          <span className="font-semibold">EU size</span>
          {gone || tooLate ? (
            <span key="alert" role="alert" className="font-semibold">
              {tooLate ? `Too late for ${late}. Pick another.` : "Pick another size."}
            </span>
          ) : (
            canBuy && (
              <span key="hint" className="text-muted">
                {picked === null ? "Pick one. Each box is one pair." : `Size ${picked}: ${pairsText(mine)} left.`}
              </span>
            )
          )}
        </legend>
        <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
          {sizes.map((s) => (
            <SizeColumn key={s.size} {...s} disabled={s.unsold === 0 || !open || pair !== null} onPick={setPicked} />
          ))}
        </div>
      </fieldset>
      <div className="sticky bottom-0 -mx-gutter flex flex-col gap-2 bg-page px-gutter pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:p-0">
        {pair !== null ? (
          <Done text={`Pair ${pair} is yours.`} href={pairPath(slug, pair)} link="See your order" />
        ) : !open ? (
          <Done text="This drop hasn't opened yet." />
        ) : total === 0 ? (
          <Done text="All 100 are gone." href={recordPath(slug)} link="See every pair" />
        ) : (
          <button
            type="submit"
            disabled={gone}
            className="inline-flex min-h-14 w-full items-center justify-center rounded-control bg-lime px-6 text-lg font-bold text-ink hover:bg-lime-press disabled:bg-slab disabled:text-on-slab"
          >
            {gone ? `Size ${picked} just sold out` : picked === null ? `Buy for $${price}` : `Buy size ${picked} for $${price}`}
          </button>
        )}
        <p className="text-sm text-muted">One pair each. Demo: nothing is charged.</p>
      </div>
      <p role="status" className="sr-only">
        {said}
      </p>
    </form>
  );
}

/** One size: a radio button, and a stack with one box per pair. Boxes sell from the top. */
function SizeColumn({ size, made, unsold, disabled, onPick }: Size & { disabled: boolean; onPick: (size: number) => void }) {
  const empty = unsold === 0;
  return (
    <label className="size flex cursor-pointer flex-col justify-end gap-1 rounded-control">
      <input
        type="radio"
        name="size"
        value={size}
        required
        disabled={disabled}
        onChange={() => onPick(size)}
        aria-label={`Size ${size}, ${empty ? "sold out" : `${pairsText(unsold)} left`}`}
        className="sr-only"
      />
      <span className="stack" aria-hidden="true">
        {Array.from({ length: made }, (_, i) => (
          <span key={i} className="box" data-sold={i >= unsold ? "" : undefined} />
        ))}
      </span>
      <span
        aria-hidden="true"
        className={`flex min-h-9 items-center justify-center font-display text-lg font-bold tabular-nums ${empty ? "text-muted line-through" : ""}`}
      >
        {size}
      </span>
    </label>
  );
}

/** Takes the place of the Buy button when there is nothing to buy. */
function Done({ text, href, link }: { text: string; href?: string; link?: string }) {
  return (
    <p className="flex min-h-14 items-center justify-between gap-3 rounded-control border-2 border-text px-4 font-medium">
      <span>{text}</span>
      {href && (
        <Link href={href} className="inline-flex min-h-tap items-center font-bold underline underline-offset-4">
          {link}
        </Link>
      )}
    </p>
  );
}

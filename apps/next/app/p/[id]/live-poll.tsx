"use client";

import type { CSSProperties } from "react";
import { type Poll, countChars, percent, votesText } from "@/lib/tally";
import { useLivePoll } from "./use-live-poll";

function questionSize(question: string) {
  const length = countChars(question);
  if (length <= 40) return "text-question";
  return length <= 90 ? "text-question-md" : "text-question-sm";
}

function hint(poll: Poll, offline: boolean, total: number) {
  const mine = poll.options.find((o) => o.id === poll.mine)?.label;
  if (poll.closed) return mine ? `You voted for ${mine}.` : "Voting has ended.";
  if (offline) return "The connection dropped. Results will update when it returns.";
  if (mine) return `You voted for ${mine}. Tap another option to change it.`;
  return total === 0 ? "No votes yet. Tap an option to cast the first one." : "Tap an option to vote.";
}

export function LivePoll({ initial }: { initial: Poll }) {
  const { poll, picked, offline, error, said, vote } = useLivePoll(initial);
  const total = poll.options.reduce((sum, o) => sum + o.votes, 0);
  const top = Math.max(...poll.options.map((o) => o.votes));
  const tied = poll.options.filter((o) => o.votes === top).length > 1;
  const tag = tied ? "Tied" : poll.closed ? "Winner" : "Leading";
  const live = !poll.closed && !offline;

  return (
    <div className="mx-auto grid w-full max-w-page flex-1 grid-cols-1 grid-rows-[auto_1fr] gap-8 px-gutter pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:gap-12 md:pt-8 lg:grid-cols-12 lg:grid-rows-1 lg:gap-gutter lg:pb-gutter">
      <div className="flex flex-col gap-5 lg:col-span-5 lg:justify-between">
        <h1 className={`font-display font-bold text-balance wrap-break-word ${questionSize(poll.question)}`}>{poll.question}</h1>
        <div className="flex flex-col gap-1">
          <p className="flex items-center gap-3 text-lg font-semibold tabular-nums">
            <span className={`size-3 shrink-0 rounded-full border-2 border-text ${live ? "bg-text" : ""}`} />
            <span>{poll.closed ? "Closed" : offline ? "Reconnecting" : "Live"}</span>
            <span>{votesText(total)}</span>
          </p>
          <p className="max-w-prose text-muted">{hint(poll, offline, total)}</p>
          {error && (
            <p role="alert" className="mt-3 max-w-prose rounded-control border-2 border-text px-4 py-3 font-medium">
              {error}
            </p>
          )}
          <p role="status" className="sr-only">
            {said}
          </p>
        </div>
      </div>
      <div className="flex flex-col lg:col-span-7">
        <ul className="flex flex-1 flex-col gap-5 lg:gap-6">
          {poll.options.map((option) => (
            <OptionRow
              key={option.id}
              option={option}
              total={total}
              tag={total > 0 && option.votes === top ? tag : null}
              closed={poll.closed}
              mine={picked === option.id}
              onVote={vote}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}

type OptionRowProps = {
  option: Poll["options"][number];
  total: number;
  /** Set only on a leading option. */
  tag: string | null;
  closed: boolean;
  mine: boolean;
  onVote: (id: number) => void;
};

function OptionRow({ option, total, tag, closed, mine, onVote }: OptionRowProps) {
  const share = total === 0 ? 0 : option.votes / total;
  return (
    <li className="flex flex-1 flex-col lg:max-h-48">
      <button
        type="button"
        className="board-row group flex flex-1 flex-col gap-2 rounded-control text-left enabled:hover:bg-hover"
        disabled={closed}
        aria-pressed={mine}
        data-lead={tag ? "" : undefined}
        style={{ "--share": share.toFixed(4) } as CSSProperties}
        onClick={() => onVote(option.id)}
      >
        <span className="flex w-full items-center gap-3">
          {(!closed || mine) && (
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-muted group-aria-pressed:border-text group-aria-pressed:bg-text group-aria-pressed:text-page">
              {mine && (
                <svg className="size-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="m3 8.5 3.2 3.2L13 5" />
                </svg>
              )}
            </span>
          )}
          <span className="mr-auto min-w-0 text-lg font-semibold wrap-break-word">{option.label}</span>
          {tag && <span className="shrink-0 rounded-control bg-lime px-2 text-sm font-semibold text-ink">{tag}</span>}
          <span className="shrink-0 text-sm text-muted tabular-nums">{votesText(option.votes)}</span>
        </span>
        <span className="board-track w-full">
          <span className="board-slab" />
          <span className="board-fill" />
          <span className="board-figure">{`${percent(option.votes, total)}%`}</span>
        </span>
      </button>
    </li>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { type Poll, type Tally, percent, votesText } from "@/lib/tally";

const NOT_SAVED = "Your vote wasn't saved. Check your connection and tap the option again.";
const JUST_CLOSED = "This poll has just closed. Your vote wasn't saved.";

/** Takes a tally from the server unless we already show a newer one. */
function merge(poll: Poll, tally: Tally): Poll {
  if (tally.version < poll.version) return poll;
  const votes = new Map(tally.options.map((o) => [o.id, o.votes]));
  return {
    ...poll,
    version: tally.version,
    closed: tally.closed,
    options: poll.options.map((o) => ({ ...o, votes: votes.get(o.id) ?? o.votes })),
  };
}

/** "Error leads with 36%. 684 votes." */
function standing({ options }: Poll) {
  const total = options.reduce((sum, o) => sum + o.votes, 0);
  const top = Math.max(...options.map((o) => o.votes));
  const names = options.filter((o) => o.votes === top).map((o) => o.label);
  const verb = names.length === 1 ? "leads" : "are tied";
  return `${names.join(", ")} ${verb} with ${percent(top, total)}%. ${votesText(total)}.`;
}

/** Live results, this browser's vote, and what to announce. */
export function useLivePoll(initial: Poll) {
  const router = useRouter();
  const [poll, setPoll] = useState(initial);
  const [picked, setPicked] = useState(initial.mine);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState("");
  const [said, setSaid] = useState("");
  const [saidVersion, setSaidVersion] = useState(initial.version);
  const sending = useRef(false);
  const waiting = useRef<number | null>(null);

  const { id, closed } = poll;

  useEffect(() => {
    if (closed) return;
    let source: EventSource;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const connect = () => {
      source = new EventSource(`/api/polls/${id}/live`);
      source.onopen = () => setOffline(false);
      source.onerror = () => {
        setOffline(true);
        // The browser retries by itself, except after an error status.
        if (source.readyState === EventSource.CLOSED) retry = setTimeout(connect, 2000);
      };
      source.addEventListener("tally", (event) => {
        const tally = JSON.parse(event.data) as Tally;
        setPoll((poll) => merge(poll, tally));
      });
    };
    connect();
    return () => {
      clearTimeout(retry);
      source.close();
    };
  }, [id, closed]);

  // Announces the standing at most once every 10 seconds, and only after a change.
  const announce = useEffectEvent(() => {
    setSaid(standing(poll));
    setSaidVersion(poll.version);
  });
  const changed = poll.version !== saidVersion;
  useEffect(() => {
    if (!changed) return;
    const timer = setTimeout(announce, 10_000);
    return () => clearTimeout(timer);
  }, [changed]);

  /** Saves one vote. Returns true if the server took it. */
  async function save(option: number) {
    try {
      const response = await fetch(`/api/polls/${id}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ option }),
        signal: AbortSignal.timeout(10_000),
      });
      if (response.status === 409) {
        waiting.current = null;
        setPoll((poll) => ({ ...poll, closed: true }));
        setError(JUST_CLOSED);
        return false;
      }
      if (!response.ok) throw new Error(`status ${response.status}`);
      const tally = (await response.json()) as Tally;
      setPoll((poll) => ({ ...merge(poll, tally), mine: option }));
      setSaid(`You voted for ${poll.options.find((o) => o.id === option)?.label}.`);
      return true;
    } catch {
      if (waiting.current === null) setError(NOT_SAVED);
      return false;
    }
  }

  /** Handles a tap. A tap while a vote is being saved waits, and only the last one is sent. */
  async function vote(option: number) {
    setPicked(option);
    setError("");
    if (sending.current) {
      waiting.current = option;
      return;
    }
    sending.current = true;
    let mine = poll.mine;
    let next: number | null = option;
    while (next !== null) {
      if (await save(next)) mine = next;
      next = waiting.current === mine ? null : waiting.current;
      waiting.current = null;
    }
    sending.current = false;
    setPicked(mine);
    // Next.js keeps visited pages in memory. Without this, Back would show the page from before the vote.
    // Only after a saved vote: if the server is down, refresh() would replace this page with an error.
    if (mine !== poll.mine) router.refresh();
  }

  return { poll, picked, offline, error, said, vote };
}

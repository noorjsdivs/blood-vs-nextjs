"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { pairsText, type Size, type Stock } from "@/lib/stock";

export type Shelf = { version: number; sizes: Size[]; here: number };

export const countLeft = (sizes: Size[]) => sizes.reduce((sum, s) => sum + s.unsold, 0);

/** Takes the stock from the server unless we already show newer stock. */
function merge(shelf: Shelf, { version, unsold, here }: Stock): Shelf {
  if (version < shelf.version || unsold.length !== shelf.sizes.length) return { ...shelf, here };
  return { version, here, sizes: shelf.sizes.map((s, i) => ({ ...s, unsold: unsold[i] ?? s.unsold })) };
}

/** Live stock, whether the connection is down, and what to announce. */
export function useStock(slug: string, initial: Shelf) {
  const [shelf, setShelf] = useState(initial);
  const [offline, setOffline] = useState(false);
  const [said, setSaid] = useState("");
  const [saidVersion, setSaidVersion] = useState(initial.version);

  useEffect(() => {
    let source: EventSource;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const connect = () => {
      source = new EventSource(`/api/drops/${slug}/live`);
      source.onopen = () => setOffline(false);
      source.onerror = () => {
        setOffline(true);
        // The browser retries by itself, except after an error status.
        if (source.readyState === EventSource.CLOSED) retry = setTimeout(connect, 2000);
      };
      source.addEventListener("stock", (event) => {
        const stock = JSON.parse(event.data) as Stock;
        setShelf((shelf) => merge(shelf, stock));
      });
    };
    connect();
    return () => {
      clearTimeout(retry);
      source.close();
    };
  }, [slug]);

  // Announces the stock at most once every 10 seconds, and only after a change.
  const announce = useEffectEvent(() => {
    setSaid(`${pairsText(countLeft(shelf.sizes))} left.`);
    setSaidVersion(shelf.version);
  });
  const changed = shelf.version !== saidVersion;
  useEffect(() => {
    if (!changed) return;
    const timer = setTimeout(announce, 10_000);
    return () => clearTimeout(timer);
  }, [changed]);

  return { ...shelf, offline, said };
}

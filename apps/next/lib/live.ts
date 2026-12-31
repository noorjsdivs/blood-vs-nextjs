// Sends new results to every open window of a poll.
import type { Tally } from "./tally";

type Client = ReadableStreamDefaultController<Uint8Array>;

// Each route is bundled on its own, so the list of open windows has to live on globalThis.
const store = globalThis as typeof globalThis & { livevoteClients?: Map<number, Set<Client>> };
const clients = (store.livevoteClients ??= new Map());

const encoder = new TextEncoder();
const PING = encoder.encode(": ping\n\n");
const MAX_WAITING = 1000;

const frame = (t: Tally) => encoder.encode(`event: tally\nid: ${t.version}\ndata: ${JSON.stringify(t)}\n\n`);

export function publish(tally: Tally) {
  const bytes = frame(tally);
  for (const client of clients.get(tally.id) ?? []) {
    // A window that stopped reading is dropped. It reconnects and gets the current results.
    if ((client.desiredSize ?? 0) < -MAX_WAITING) client.error(new Error("client too slow"));
    else client.enqueue(bytes);
  }
}

/** A stream that starts with the current results. */
export function subscribe(tally: Tally, signal: AbortSignal) {
  let stop = () => {};
  return new ReadableStream<Uint8Array>({
    start(client) {
      const group = clients.get(tally.id) ?? new Set<Client>();
      clients.set(tally.id, group.add(client));
      const timer = setInterval(() => client.enqueue(PING), 15_000);
      stop = () => {
        clearInterval(timer);
        group.delete(client);
        if (group.size === 0 && clients.get(tally.id) === group) clients.delete(tally.id);
      };
      signal.addEventListener("abort", stop);
      client.enqueue(frame(tally));
    },
    cancel: () => stop(),
  });
}

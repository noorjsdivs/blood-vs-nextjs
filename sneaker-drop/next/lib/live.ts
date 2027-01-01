// Live stock. A sale only leaves a mark; every 50 ms the marks become one message for everybody.
import "server-only";
import { loadStock } from "./db";

type Client = ReadableStreamDefaultController<Uint8Array>;
type Room = { clients: Set<Client>; changed: boolean; told: number; beat: ReturnType<typeof setInterval> };

// Each route is bundled on its own, so the list of open windows has to live on globalThis.
const store = globalThis as typeof globalThis & { hundredRooms?: Map<number, Room> };
const rooms = (store.hundredRooms ??= new Map());

const BEAT_MS = 50;
const PING_MS = 15_000;
const MAX_WAITING = 1000;
const encoder = new TextEncoder();
const PING = encoder.encode(": ping\n\n");

const frame = (id: number, here: number) => encoder.encode(`event: stock\ndata: ${JSON.stringify({ ...loadStock(id), here })}\n\n`);

/** How many windows are watching this drop. */
export const countHere = (id: number) => rooms.get(id)?.clients.size ?? 0;

export function markChanged(id: number) {
  const room = rooms.get(id);
  if (room) room.changed = true;
}

function beat(id: number, room: Room) {
  const here = room.clients.size;
  if (!room.changed && here === room.told) return;
  const bytes = frame(id, here);
  room.changed = false;
  room.told = here;
  for (const client of room.clients) {
    // A window that stopped reading is dropped. It reconnects and gets the current stock.
    if ((client.desiredSize ?? 0) < -MAX_WAITING) client.error(new Error("client too slow"));
    else client.enqueue(bytes);
  }
}

function openRoom(id: number) {
  const room: Room = { clients: new Set(), changed: false, told: 0, beat: setInterval(() => beat(id, room), BEAT_MS) };
  rooms.set(id, room);
  return room;
}

/** A stream that starts with the current stock. */
export function watchStock(id: number, signal: AbortSignal) {
  let stop = () => {};
  return new ReadableStream<Uint8Array>({
    start(client) {
      const room = rooms.get(id) ?? openRoom(id);
      room.clients.add(client);
      const ping = setInterval(() => client.enqueue(PING), PING_MS);
      stop = () => {
        clearInterval(ping);
        room.clients.delete(client);
        if (room.clients.size === 0 && rooms.get(id) === room) {
          clearInterval(room.beat);
          rooms.delete(id);
        }
      };
      signal.addEventListener("abort", stop);
      client.enqueue(frame(id, room.clients.size));
    },
    cancel: () => stop(),
  });
}

// A slow connection in front of one store: 150 ms there and back, 1.6 Mbit/s down, 0.75 Mbit/s up, like "slow 4G" in Chrome's tools.
// It only delays bytes and never changes them. Every link has a new port, so the browser has nothing from it in its cache.
import { connect, createServer, type Server, type Socket } from "node:net";

const ROUND_TRIP = 150, DOWN = 1_600_000 / 8, UP = 750_000 / 8, PIECE = 1460;
const LIVE = "GET /api/drops/switchback/live ";

/** One direction of the link. All connections share its speed and take turns, one piece at a time. */
class Pipe {
  private queues: { pieces: (Buffer | null)[]; to: Socket }[] = [];
  private busy = false;
  private free = 0;
  private readonly speed: number;
  constructor(speed: number) { this.speed = speed; }

  add(from: Socket, to: Socket, onPiece?: (piece: Buffer) => void) {
    const queue = { pieces: [] as (Buffer | null)[], to };
    from.on("data", (data) => {
      for (let i = 0; i < data.length; i += PIECE) queue.pieces.push(data.subarray(i, i + PIECE) as Buffer);
      this.start(queue, onPiece);
    });
    from.resume().on("end", () => { queue.pieces.push(null); this.start(queue, onPiece); });
  }

  private start(queue: Pipe["queues"][number], onPiece?: (piece: Buffer) => void) {
    if (!this.queues.includes(queue)) this.queues.push(queue);
    if (!this.busy) { this.busy = true; this.free = Math.max(this.free, performance.now()); this.next(onPiece); }
  }

  private next(onPiece?: (piece: Buffer) => void) {
    const queue = this.queues.shift();
    if (!queue) { this.busy = false; return; }
    const piece = queue.pieces.shift()!;
    if (queue.pieces.length) this.queues.push(queue);
    this.free += ((piece?.length ?? 0) / this.speed) * 1000;
    setTimeout(() => {
      setTimeout(() => { if (queue.to.destroyed) return; if (piece) { onPiece?.(piece); queue.to.write(piece); } else queue.to.end(); }, ROUND_TRIP / 2);
      this.next(onPiece);
    }, Math.max(0, this.free - performance.now()));
  }
}

export class SlowLink {
  url = "";
  /** When the browser first connected, and when its request for live stock reached the store. */
  opened?: number;
  live?: number;
  private readonly server: Server;
  private readonly sockets = new Set<Socket>();

  constructor(target: string) {
    const down = new Pipe(DOWN), up = new Pipe(UP);
    this.server = createServer({ allowHalfOpen: true }, (browser) => {
      // Ends travel through the pipes like everything else, so nothing still on its way is lost.
      browser.on("error", () => {});
      this.opened ??= performance.now();
      browser.pause();
      // A new connection costs one round trip before the first byte can go out.
      setTimeout(() => {
        const store = connect({ port: Number(new URL(target).port), host: "127.0.0.1", allowHalfOpen: true });
        for (const [a, b] of [[browser, store], [store, browser]] as const) {
          this.sockets.add(a);
          a.setNoDelay(true).on("error", () => b.destroy()).on("close", () => this.sockets.delete(a));
        }
        up.add(browser, store, (piece) => { if (!this.live && piece.includes(LIVE)) this.live = performance.now(); });
        down.add(store, browser);
      }, ROUND_TRIP);
    });
  }

  async open() {
    await new Promise<void>((done) => this.server.listen(0, "127.0.0.1", done));
    this.url = `http://127.0.0.1:${(this.server.address() as { port: number }).port}`;
    return this;
  }

  close() {
    this.server.close();
    for (const s of this.sockets) s.destroy();
  }
}

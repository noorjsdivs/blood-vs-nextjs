// The shoppers of one store, in a process of their own. The stage starts one of these for Blood and one for Next.js.
// The crowd connects first. Nobody orders until the stage says when, so both crowds start at the same moment.
import { Agent, type ClientRequest, get, request } from "node:http";
import { crowd, shopper, type Stock } from "../tests/store.ts";

export type Orders = { type: "join"; shoppers: number } | { type: "go"; at: number } | { type: "leave" };
export type Report = {
  connected: number;
  /** Connections that failed or were cut off while the shoppers were still there. */
  broken: number;
  /** Shoppers who have their answer. */
  served: number;
  sold: number;
  oversold: number;
  /** Middle value of the last 50 sales, in ms. */
  delay: number | null;
  done: boolean;
};

const url = process.argv[2]!;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
type Window = { at: number; left: number }[];
type Sale = { sent: number; pair: number; window: Window };

class Crowd {
  readonly people;
  /** For each shopper, when their page first showed each new number of pairs left. */
  readonly windows: Window[];
  readonly streams: ClientRequest[] = [];
  readonly agent = new Agent({ keepAlive: true });
  /** Sales the next shopper's page hasn't shown yet. */
  waiting: Sale[] = [];
  delays: number[] = [];
  pairs: number[] = [];
  connected = 0;
  broken = 0;
  served = 0;
  gone = false;

  constructor(shoppers: number) {
    this.people = crowd(shoppers);
    this.windows = this.people.map(() => []);
    this.people.forEach((p, i) => setTimeout(() => this.gone || this.connect(i), p.joins));
  }

  connect(i: number) {
    let open = true;
    const lost = () => {
      if (open && !this.gone) this.broken++;
      open = false;
    };
    const stream = get(`${url}/api/drops/switchback/live`, { agent: false }, (res) => {
      if (res.statusCode !== 200) return stream.destroy();
      this.connected++;
      let text = "";
      res.setEncoding("utf8").on("data", (part) => {
        text += part;
        for (let end; (end = text.indexOf("\n\n")) >= 0; text = text.slice(end + 2)) {
          const data = text.slice(0, end).split("\n").find((l) => l.startsWith("data:"));
          if (!data) continue;
          const left = (JSON.parse(data.slice(5)) as Stock).unsold.reduce((a, b) => a + b, 0);
          if (this.windows[i]!.at(-1)?.left !== left) this.windows[i]!.push({ at: performance.now(), left });
        }
      });
      res.on("error", lost).on("close", lost);
    });
    stream.on("error", lost).on("close", lost);
    this.streams.push(stream);
  }

  async go(at: number) {
    const start = performance.now() + at - Date.now();
    await Promise.all(this.people.map(async (p, i) => {
      await sleep(start + p.at - performance.now());
      if (!this.gone && (await this.buy(i, p.size)) === "late") await this.buy(i, p.second);
      this.served++;
    }));
  }

  buy(i: number, size: number) {
    return new Promise<"late" | "bought" | "failed">((done) => {
      if (this.gone) return done("failed");
      const sent = performance.now();
      const headers = { "content-type": "application/x-www-form-urlencoded", origin: url, ...shopper(i + 1) };
      const req = request(`${url}/api/drops/switchback/buy`, { method: "POST", agent: this.agent, headers }, (res) => {
        res.resume().on("end", () => {
          const where = res.headers.location ?? "";
          const pair = Number(/\/pairs\/(\d+)$/.exec(where)?.[1]);
          if (!pair) return done(where.includes("?late=") ? "late" : "failed");
          this.pairs.push(pair);
          this.waiting.push({ sent, pair, window: this.windows[(i + 1) % this.windows.length]! });
          done("bought");
        });
      });
      req.on("error", () => { if (!this.gone) this.broken++; done("failed"); }).end(`size=${size}`);
    });
  }

  report(): Report {
    this.waiting = this.waiting.filter(({ sent, pair, window }) => {
      const shown = window.find((w) => w.at >= sent && w.left <= 100 - pair);
      if (shown) this.delays.push(shown.at - sent);
      return !shown;
    });
    const last = this.delays.slice(-50).sort((a, b) => a - b);
    const different = new Set(this.pairs.filter((p) => p <= 100)).size;
    return {
      connected: this.connected, broken: this.broken, served: this.served, sold: this.pairs.length,
      oversold: this.pairs.length - different, delay: last[Math.floor(last.length / 2)] ?? null, done: this.served === this.people.length,
    };
  }

  leave() {
    this.gone = true;
    for (const s of this.streams) s.destroy();
    this.agent.destroy();
  }
}

let now: Crowd | undefined;
process.on("message", (order: Orders) => {
  if (order.type === "go") return void now?.go(order.at);
  now?.leave();
  now = order.type === "join" ? new Crowd(order.shoppers) : undefined;
});
setInterval(() => now && process.send!(now.report()), 200);
process.on("disconnect", () => process.exit());

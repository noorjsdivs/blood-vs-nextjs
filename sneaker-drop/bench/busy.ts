// How much work one server can do: orders and product pages answered per second, and the processor time each costs.
// 96 connections from 6 processes ask again as soon as they have an answer. Each store warms up first, because Node.js gets faster while running.
// 100 orders get a pair and all others are told it's too late, as in a real drop.
import { fork } from "node:child_process";
import { connect } from "node:net";
import { shopper } from "../tests/store.ts";
import { type App, measure, usage, withApp } from "./lib.ts";

const WORKERS = Number(process.env.BENCH_WORKERS ?? 6), CONNECTIONS = 16, WARM = 3000, SECONDS = 4;
const END = Buffer.from("0\r\n\r\n");
let serial = 0; // Never the same shopper twice
type Job = { url: string; kind: "orders" | "pages"; worker: number; ms: number };

/** One connection that asks again as soon as it has an answer. Written on plain sockets, so this side costs as little as possible. */
function connection(port: number, ask: () => string, answer: (status: number) => boolean) {
  return new Promise<void>((done) => {
    let got: Buffer[] = [], size = 0, want = -1; // want: bytes of the whole answer, 0 when it comes in chunks
    const socket = connect({ port, host: "127.0.0.1", noDelay: true }, () => socket.write(ask()));
    socket.on("data", (part: Buffer) => {
      got.push(part);
      size += part.length;
      if (want < 0) {
        const all = Buffer.concat(got), end = all.indexOf("\r\n\r\n");
        if (end < 0) return;
        const head = all.subarray(0, end).toString("latin1").toLowerCase();
        want = /transfer-encoding: chunked/.test(head) ? 0 : end + 4 + Number(/content-length: (\d+)/.exec(head)?.[1] ?? 0);
      }
      if (want ? size < want : !Buffer.concat(got.slice(-2)).subarray(-5).equals(END)) return;
      const status = Number(got[0]!.subarray(9, 12).toString());
      got = []; size = 0; want = -1;
      if (answer(status)) socket.write(ask());
      else { socket.end(); done(); }
    });
    socket.on("error", () => { answer(0); done(); }).on("close", () => { if (size || want >= 0) answer(0); done(); });
  });
}

if (process.send) {
  process.on("message", async ({ url, kind, worker, ms }: Job) => {
    const end = performance.now() + ms, { port, host } = new URL(url), right = kind === "orders" ? 303 : 200;
    let answered = 0, wrong = 0, next = 0;
    const ask = () => {
      const i = (worker + 1) * 10_000_000 + (serial += 1), who = shopper(i).cookie, body = `size=${38 + (next++ % 10)}`;
      return kind === "orders"
        ? `POST /api/drops/switchback/buy HTTP/1.1\r\nHost: ${host}\r\nOrigin: ${url}\r\nCookie: ${who}\r\nContent-Type: application/x-www-form-urlencoded\r\nContent-Length: ${body.length}\r\n\r\n${body}`
        : `GET /drops/switchback HTTP/1.1\r\nHost: ${host}\r\nCookie: ${who}\r\nAccept-Encoding: gzip\r\n\r\n`;
    };
    const answer = (status: number) => { const on = performance.now() < end; if (on) status === right ? answered++ : wrong++; return on; };
    await Promise.all(Array.from({ length: CONNECTIONS }, async () => { while (performance.now() < end) await connection(Number(port), ask, answer); }));
    process.send!({ answered, wrong });
  });
} else {
  const workers = Array.from({ length: WORKERS }, () => fork(import.meta.filename));
  const push = async (app: App, kind: Job["kind"], ms: number) => {
    const before = usage(app).cpuMs;
    const answers = await Promise.all(workers.map((w, worker) => new Promise<{ answered: number; wrong: number }>((done) => {
      w.once("message", done);
      w.send({ url: app.url, kind, worker, ms } satisfies Job);
    })));
    const answered = answers.reduce((n, a) => n + a.answered, 0);
    return { perSecond: answered / (ms / 1000), wrong: answers.reduce((n, a) => n + a.wrong, 0), cpuMsPer1000: ((usage(app).cpuMs - before) / answered) * 1000 };
  };
  await measure("busy", `Answers per second with ${WORKERS * CONNECTIONS} connections that never pause, for ${SECONDS} s after a ${WARM / 1000} s warm-up, and server processor time in ms per 1,000 answers.`, (stack) =>
    withApp(stack, async (app) => {
      await push(app, "pages", WARM);
      const pages = await push(app, "pages", SECONDS * 1000);
      await push(app, "orders", WARM);
      if ((await app.restock()) !== 204) throw new Error("no restock");
      const orders = await push(app, "orders", SECONDS * 1000);
      const sold = app.sql<{ n: number; pairs: number }>("SELECT count(*) AS n, count(DISTINCT pair) AS pairs FROM orders WHERE drop_id = 1")[0]!;
      return { pages, orders, sold: sold.n, oversold: Math.max(0, sold.n - 100) + sold.n - sold.pairs };
    }),
  );
  for (const w of workers) w.disconnect();
}

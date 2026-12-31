// Opens many live connections, lets a crowd paint for 10 seconds, and checks that nobody missed a pixel.
//   node crowd.ts [connections] [strokes per second]
import { execFileSync } from "node:child_process";
import { Agent, type ClientRequest, get, request } from "node:http";

const host = "127.0.0.1", port = Number(process.env.PORT ?? 4300);
const people = Number(process.argv[2] ?? 1000), rate = Number(process.argv[3] ?? 200), SECONDS = Number(process.env.SECONDS ?? 10), CELLS = 20;
const pid = execFileSync("lsof", ["-nP", `-iTCP:${port}`, "-sTCP:LISTEN", "-t"], { encoding: "utf8" }).trim().split("\n")[0]!;
const ps = () => execFileSync("ps", ["-o", "rss=,time=", "-p", pid], { encoding: "utf8" }).trim().split(/\s+/) as [string, string];
const mb = () => (Number(ps()[0]) / 1024).toFixed(1);
const cpu = () => ps()[1].split(":").reduce((n, x) => n * 60 + Number(x), 0);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let dropped = 0, refused = 0;
const got: number[] = [], sentAt = new Map<number, number>(), delays: number[] = [];
const listen = (n: number) =>
  new Promise<ClientRequest | null>((done) => {
    got[n] = 0;
    const req = get({ host, port, path: "/api/live", agent: false }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => {
        text += d;
        for (let end; (end = text.indexOf("\n\n")) >= 0; text = text.slice(end + 2)) {
          const event = text.slice(0, end);
          if (event.includes("event: board")) { done(req); continue; }
          if (!event.includes("event: change")) continue;
          const { cells } = JSON.parse(event.slice(event.indexOf("data: ") + 6)) as { cells: number[] };
          got[n]! += cells.length;
          // Delay is measured on 20 of the windows, spread over the whole crowd
          if (n % Math.ceil(people / 20) === 0) for (const c of cells) if (sentAt.has(c)) delays.push(performance.now() - sentAt.get(c)!);
        }
      });
      res.on("close", () => { if (!closing) dropped++; });
    });
    req.on("error", () => { if (!closing) refused++; done(null); });
  });

let closing = false;
console.log(`server idle: ${mb()} MB`);
const open: (ClientRequest | null)[] = [];
while (open.length < people) open.push(...(await Promise.all(Array.from({ length: Math.min(50, people - open.length) }, (_, i) => listen(open.length + i)))));
await sleep(1000);
console.log(`${open.filter(Boolean).length} of ${people} live connections open: ${mb()} MB, refused ${refused}`);

const agent = new Agent({ keepAlive: true, maxSockets: 50 });
const paint = (cells: number[]) =>
  new Promise<number>((done) => {
    const body = JSON.stringify({ cells });
    const req = request({ host, port, path: "/api/paint", method: "POST", agent, headers: { "content-type": "application/json", origin: `http://${host}:${port}`, "content-length": body.length } }, (res) => { res.resume(); res.on("end", () => done(res.statusCode!)); });
    req.on("error", () => done(0));
    req.end(body);
  });

let sent = 0, next = 0, failed = 0;
const jobs: Promise<void>[] = [], cpu0 = cpu(), start = performance.now();
while (performance.now() - start < SECONDS * 1000) {
  const due = ((performance.now() - start) / 1000) * rate;
  while (jobs.length < due) {
    // Every cell and color is used once before any repeats, so each delay belongs to one stroke
    const cells = Array.from({ length: CELLS }, () => (next = (next + 7919) % 128000));
    const t = performance.now();
    for (const c of cells) sentAt.set(c, t);
    jobs.push(paint(cells).then((status) => { if (status === 204) sent += CELLS; else failed++; }));
  }
  await sleep(2);
}
await Promise.all(jobs);
const used = cpu() - cpu0, took = (performance.now() - start) / 1000;
await sleep(2000);
delays.sort((x, y) => x - y);
const p = (q: number) => delays[Math.floor(delays.length * q)]?.toFixed(0);
const complete = got.filter((g) => g === sent).length;
console.log(`painted ${sent} pixels in ${took.toFixed(1)} s, failed requests ${failed}`);
console.log(`windows that got every pixel: ${complete} of ${people}, dropped connections ${dropped}`);
console.log(`stroke to other windows: median ${p(0.5)} ms, 95% ${p(0.95)} ms, slowest ${p(0.9999)} ms`);
console.log(`server while painting: ${mb()} MB, ${((used / took) * 100).toFixed(0)}% of one core`);
closing = true;
for (const r of open) r?.destroy();
agent.destroy();
if (complete !== people || failed || dropped || refused) process.exitCode = 1;

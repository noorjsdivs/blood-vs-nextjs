// Where the differences come from. Not a contest: this only takes the numbers of size.ts and live.ts apart.
//   parts    what Next.js's JavaScript on the product page is made of. Needs a fresh size.ts, with the same build
//   node     memory of a plain Node.js server without Next.js, with 0 and 1,000 live connections. It sends the same kind of message, every 50 ms at most
//   threads  how many threads each store's server has
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { type ClientRequest, get } from "node:http";
import { join } from "node:path";
import { HERE, save, sh, sleep, withApp } from "./lib.ts";
import { data } from "./table.ts";

/** A file belongs to whoever's text is in it. The order matters: React's file also holds the first lines of Next.js. */
const SIGNS: [string, string][] = [["ours", "unsold"], ["react", "hydrateRoot"]];
const files = data.size!.rows.find((r) => r.app === "next")!.pages["/drops/switchback"].files.filter((f: any) => f.kind === "javascript") as { url: string; sent: number }[];
const parts: Record<string, number> = { ours: 0, react: 0, next: 0 };
for (const { url, sent } of files) {
  const file = join(HERE, "next/.next", url.replace("/_next/", "").split("?")[0]!);
  if (!existsSync(file)) throw new Error(`${file} is gone. Next.js was built again, so run bench/size.ts first`);
  const text = readFileSync(file, "utf8");
  parts[SIGNS.find(([, sign]) => text.includes(sign))?.[0] ?? "next"]! += sent;
}
if (!parts.ours || !parts.react) throw new Error("React or our own code was not found in any file");

const SERVER = `
  const all = new Set(), bytes = new TextEncoder();
  const message = () => bytes.encode("event: stock\\ndata: " + JSON.stringify({ version: 1, unsold: [4, 6, 9, 13, 16, 17, 14, 10, 7, 4], here: all.size }) + "\\n\\n");
  let told = 0;
  setInterval(() => { if (told === all.size) return; told = all.size; const m = message(); for (const c of all) c.enqueue(m); }, 50);
  const server = require("http").createServer(async (req, res) => {
    res.writeHead(200, { "content-type": "text/event-stream" });
    for await (const part of new ReadableStream({ start(c) { all.add(c); c.enqueue(message()); } })) res.write(part);
  });
  server.listen(0, "127.0.0.1", () => console.log(server.address().port));`;
const memory = (pid: number) => Number(/phys_footprint: (\d+) B/.exec(sh("footprint", ["-f", "bytes", "-p", String(pid)]))![1]) / 2 ** 20;

async function plainNode() {
  const child = spawn(process.execPath, ["-e", SERVER]);
  const port = Number(await new Promise((r) => child.stdout.once("data", r)));
  const open = () => new Promise<ClientRequest>((done, fail) => {
    const stream = get(`http://127.0.0.1:${port}`, { agent: false }, (res) => { res.on("error", () => {}).resume(); done(stream); });
    stream.on("error", fail);
  });
  await sleep(1500);
  const idle = memory(child.pid!), streams: ClientRequest[] = [];
  while (streams.length < 1000) streams.push(...(await Promise.all(Array.from({ length: 50 }, open))));
  await sleep(2000);
  const full = memory(child.pid!);
  for (const s of streams) s.destroy();
  child.kill();
  return { idle, "1000": full };
}

const node = [];
for (let i = 0; i < Number(process.env.BENCH_RUNS ?? 10); i++) { node.push(await plainNode()); console.log("plain Node", i + 1, node.at(-1)); }
const threads = { blood: 0, next: 0 };
for (const stack of ["blood", "next"] as const) threads[stack] = await withApp(stack, async (app) => { await sleep(1000); return sh("ps", ["-M", "-p", String(app.pid)]).split("\n").length - 1; });
console.log(parts, threads);
save("why", "What the differences are made of: bytes of Next.js's JavaScript on the product page by owner, memory (MB) of a plain Node.js server, and threads per server.", [{ parts, node, threads }]);
process.exit();

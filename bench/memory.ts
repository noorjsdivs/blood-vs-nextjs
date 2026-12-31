// Memory of the server and all its child processes: idle, and with 200 live connections.
import { type ClientRequest, get } from "node:http";
import type { App } from "../tests/app.ts";
import { alternate, save, sh, sleep, withApp } from "./lib.ts";

function measure(app: App) {
  const all = sh("ps", ["-axo", "pid=,ppid=,rss="]).split("\n").map((l) => l.trim().split(/\s+/).map(Number) as [number, number, number]);
  const tree = [app.pid!];
  for (const pid of tree) for (const [child, parent] of all) if (parent === pid) tree.push(child);
  const rssMB = all.filter(([pid]) => tree.includes(pid)).reduce((n, [, , kb]) => n + kb, 0) / 1024;
  return { processes: tree.length, rssMB };
}

const listen = (app: App) =>
  new Promise<ClientRequest>((done, fail) => {
    const req = get(`${app.url}/api/polls/1/live`, { agent: false }, (res) => res.once("data", () => done(req)).on("error", () => {}));
    req.on("error", fail);
  });

const rows = await alternate((stack) =>
  withApp(stack, async (app) => {
    await sleep(2000);
    const idle = measure(app);
    const open: ClientRequest[] = [];
    for (let i = 0; i < 4; i++) open.push(...(await Promise.all(Array.from({ length: 50 }, () => listen(app)))));
    await sleep(2000);
    const live = measure(app);
    for (const req of open) req.destroy();
    return { idle, live, connections: open.length };
  }),
);
save("memory", "Resident memory (ps rss) in MB, server and all child processes.", rows);

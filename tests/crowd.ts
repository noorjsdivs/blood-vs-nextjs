// Many voters, each with a connection of their own that is already open.
//
// Why open: macOS lets only 128 new connections wait (kern.ipc.somaxconn). 200 brand-new ones at once can be
// refused before the app sees a vote. That is measured on its own in bench/. Here only the voting is tested.
import { Agent, type ClientRequest, request } from "node:http";
import type { App } from "./app.ts";

type Reply = { status: number; body: string };

export async function openCrowd(app: App, size: number) {
  const agents = Array.from({ length: size }, () => new Agent({ keepAlive: true, maxSockets: 1 }));

  const send = (i: number, method: string, path: string, body = "", headers = {}) =>
    new Promise<Reply & { reused: boolean }>((done, fail) => {
      const req: ClientRequest = request(app.url + path, { method, agent: agents[i], headers }, (res) => {
        let text = "";
        res.setEncoding("utf8").on("data", (d) => (text += d));
        res.on("end", () => done({ status: res.statusCode!, body: text, reused: req.reusedSocket })).on("error", fail);
      });
      req.on("error", fail).end(body);
    });

  for (let i = 0; i < size; i += 50) {
    await Promise.all(agents.slice(i, i + 50).map((_, k) => send(i + k, "GET", "/about")));
  }

  return {
    /** Every voter votes at the same moment. No retries. */
    async voteAll(poll: number, option: (i: number) => number, cookie?: string): Promise<Reply[]> {
      const headers = { "content-type": "application/json", origin: app.url, ...(cookie && { cookie }) };
      const path = `/api/polls/${poll}/vote`;
      const replies = await Promise.all(agents.map((_, i) => send(i, "POST", path, JSON.stringify({ option: option(i) }), headers)));
      if (replies.some((r) => !r.reused)) throw new Error("a voter needed a new connection");
      return replies;
    },
    close: () => agents.forEach((a) => a.destroy()),
  };
}

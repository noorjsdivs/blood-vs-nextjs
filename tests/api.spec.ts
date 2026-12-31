import { expect, test } from "./app.ts";
import { openCrowd } from "./crowd.ts";

type Tally = { id: number; version: number; closed: boolean; total: number; options: { id: number; votes: number }[] };

/** Reads one live stream until `done` says stop, and returns every tally in order. */
async function listen(url: string, done: (all: Tally[]) => boolean) {
  const stop = new AbortController();
  const res = await fetch(url, { signal: stop.signal });
  const all: Tally[] = [];
  const finished = (async () => {
    let text = "";
    for await (const part of res.body!.pipeThrough(new TextDecoderStream())) {
      text += part;
      for (let end; (end = text.indexOf("\n\n")) >= 0; text = text.slice(end + 2)) {
        const data = text.slice(0, end).split("\n").find((l) => l.startsWith("data:"));
        if (data) all.push(JSON.parse(data.slice(5)));
      }
      if (done(all)) break;
    }
    stop.abort();
    return all;
  })();
  return { res, finished };
}

test("voting: tally, cookie, change and repeat", async ({ app }) => {
  const first = await app.vote(1, 1);
  expect(first.status).toBe(200);
  expect(first.headers.get("content-type")).toContain("application/json");
  expect(await first.json()).toEqual({
    id: 1, version: 1, closed: false, total: 685,
    options: [{ id: 1, votes: 119 }, { id: 2, votes: 207 }, { id: 3, votes: 243 }, { id: 4, votes: 116 }],
  });
  const set = first.headers.get("set-cookie")!;
  expect(set).toMatch(/^voter=[0-9a-f]{32}; /);
  const attributes = set.split("; ").slice(1).map((a) => a.toLowerCase()).filter((a) => !a.startsWith("expires=")).sort();
  expect(attributes).toEqual(["httponly", "max-age=31536000", "path=/", "samesite=lax"]);

  const cookie = { cookie: set.split(";")[0]! };
  const changed = await app.vote(1, 3, cookie);
  expect(changed.headers.get("set-cookie")).toBeNull();
  expect(await changed.json()).toMatchObject({ version: 2, total: 685, options: [{ votes: 118 }, {}, { votes: 244 }, {}] });
  const same = await app.vote(1, 3, cookie);
  expect(same.status).toBe(200);
  expect(await same.json()).toMatchObject({ version: 2, total: 685 });
});

test("a made-up voter cookie is replaced", async ({ app }) => {
  const res = await app.vote(1, 1, { cookie: "voter=admin" });
  expect(res.headers.get("set-cookie")).toMatch(/^voter=[0-9a-f]{32}; /);
});

test("voting: refused requests", async ({ app }) => {
  const answer = async (r: Response) => [r.status, await r.json()];
  expect(await answer(await app.post("/api/polls/1/vote", "{nope"))).toEqual([400, { error: "bad_request" }]);
  expect(await answer(await app.vote(1, "1"))).toEqual([400, { error: "bad_request" }]);
  expect(await answer(await app.vote(1, 1.5))).toEqual([400, { error: "bad_request" }]);
  expect(await answer(await app.vote(1, 1, { origin: "https://evil.example" }))).toEqual([403, { error: "forbidden" }]);
  expect(await answer(await app.vote(1, 1, { "sec-fetch-site": "cross-site" }))).toEqual([403, { error: "forbidden" }]);
  expect(await answer(await app.vote(99, 1))).toEqual([404, { error: "not_found" }]);
  expect(await answer(await app.post("/api/polls/abc/vote", { option: 1 }))).toEqual([404, { error: "not_found" }]);
  expect(await answer(await app.vote(4, 13))).toEqual([409, { error: "closed" }]);
  expect(await answer(await app.vote(1, 5))).toEqual([422, { error: "bad_option" }]);
  expect(app.sql("SELECT count(*) AS n FROM votes")).toMatchObject([{ n: 2000 }]);
});

test("creating: saves trimmed text and skips blank rows", async ({ app }) => {
  const res = await app.post("/api/polls", { question: "  Tea or coffee?\n", options: [" Tea ", "", "Coffee"] });
  expect(res.status).toBe(201);
  expect(await res.json()).toEqual({ id: 6 });
  expect(app.sql("SELECT question, closed, version FROM polls WHERE id = 6")).toMatchObject([{ question: "Tea or coffee?", closed: 0, version: 0 }]);
  expect(app.sql("SELECT label, position FROM options WHERE poll_id = 6 ORDER BY position")).toMatchObject([{ label: "Tea", position: 0 }, { label: "Coffee", position: 1 }]);
});

test("creating: every rule, checked on the server", async ({ app }) => {
  const errors = async (question: string, options: string[]) => {
    const res = await app.post("/api/polls", { question, options });
    expect(res.status).toBe(422);
    return (await res.json()).errors;
  };
  expect(await errors("  ", ["a"])).toEqual([
    { field: "question", message: "Write a question." },
    { field: "options", message: "Add at least 2 options." },
  ]);
  expect(await errors("é".repeat(141), ["a", "b"])).toEqual([{ field: "question", message: "Keep the question to 140 characters or fewer." }]);
  expect(await errors("Q", ["Red", "😀".repeat(61), " red "])).toEqual([
    { field: "options.1", message: "Keep this option to 60 characters or fewer." },
    { field: "options.2", message: "This option is already in the list." },
  ]);
  expect(await errors("Q", ["1", "2", "3", "4", "5", "6", "7"])).toEqual([{ field: "options", message: "Use 6 options or fewer." }]);
  expect((await app.post("/api/polls", { question: "é".repeat(140), options: ["😀".repeat(60), "b"] })).status).toBe(201);
  expect((await app.post("/api/polls", { question: 1 })).status).toBe(400);
  expect((await app.post("/api/polls", { question: "Q", options: ["a", "b"] }, { origin: "https://evil.example" })).status).toBe(403);
});

test("live stream: snapshot first, then one event per saved vote", async ({ app }) => {
  const { res, finished } = await listen(`${app.url}/api/polls/2/live`, (all) => all.length === 3);
  expect(res.headers.get("content-type")).toContain("text/event-stream");
  expect(res.headers.get("cache-control")).toContain("no-cache");
  expect(res.headers.get("content-encoding")).toBeNull();
  const cookie = { cookie: (await app.vote(2, 5)).headers.get("set-cookie")!.split(";")[0]! };
  await app.vote(2, 5, cookie); // same choice: no event
  await app.vote(1, 1); // other poll: no event here
  await app.vote(2, 6, cookie);
  expect((await finished).map((t) => [t.version, t.total, t.options.map((o) => o.votes)])).toEqual([
    [0, 512, [239, 273]],
    [1, 513, [240, 273]],
    [2, 513, [239, 274]],
  ]);
  expect((await fetch(`${app.url}/api/polls/99/live`)).status).toBe(404);
});

test("200 votes at the same moment: none is lost", async ({ app }) => {
  const crowd = await openCrowd(app, 200);
  const { finished } = await listen(`${app.url}/api/polls/1/live`, (all) => all.at(-1)?.version === 200);
  const replies = await crowd.voteAll(1, (i) => 1 + (i % 4));
  crowd.close();
  expect(replies.map((r) => r.status)).toEqual(Array(200).fill(200));
  const versions = replies.map((r) => (JSON.parse(r.body) as Tally).version);
  expect(new Set(versions).size).toBe(200); // every vote saw its own count
  const events = await finished;
  expect(events.map((t) => t.version)).toEqual(Array.from({ length: 201 }, (_, i) => i));
  expect(events.at(-1)).toMatchObject({ total: 884, options: [{ votes: 168 }, { votes: 257 }, { votes: 293 }, { votes: 166 }] });
  await app.stop();
  expect(app.sql("SELECT count(*) AS n FROM votes WHERE poll_id = 1")).toMatchObject([{ n: 884 }]);
  expect(app.sql("PRAGMA integrity_check")).toMatchObject([{ integrity_check: "ok" }]);
});

test("200 votes at once from one browser count once", async ({ app }) => {
  const crowd = await openCrowd(app, 200);
  const replies = await crowd.voteAll(1, (i) => 1 + (i % 4), `voter=${"ab".repeat(16)}`);
  crowd.close();
  expect(replies.map((r) => r.status)).toEqual(Array(200).fill(200));
  expect(app.sql("SELECT count(*) AS n FROM votes WHERE poll_id = 1")).toMatchObject([{ n: 685 }]);
});

test("pages arrive with real data in the HTML", async ({ app }) => {
  const html = async (path: string) => (await fetch(app.url + path)).text();
  const poll = await html("/p/1");
  for (const text of ["Which state do most apps get wrong?", "Loading", "36%", "243", "684"]) expect(poll).toContain(text);
  expect(await html("/")).toContain("Tabs or spaces?");
  const missing = await fetch(`${app.url}/p/99`);
  expect(missing.status).toBe(404);
  expect(await missing.text()).toContain("This page doesn");
  expect((await fetch(`${app.url}/nothing`)).status).toBe(404);
});

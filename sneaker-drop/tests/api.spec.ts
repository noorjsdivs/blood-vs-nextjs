import { App, expect, FULL, listen, rush, shopper, SIZES, test } from "./app.ts";

const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);
const stock = (app: App) => app.sql<{ unsold: number }>("SELECT unsold FROM stock WHERE drop_id = 1 ORDER BY size").map((r) => r.unsold);

test("buying saves the order and leads to your pair", async ({ app }) => {
  const first = await app.buy("switchback", "size=42");
  expect(first).toMatchObject({ status: 303, where: "/drops/switchback/pairs/1" });
  expect(first.cookie).toMatch(/^shopper=[0-9a-f]{32}; /);
  const attributes = first.cookie!.split("; ").slice(1).map((a) => a.toLowerCase()).filter((a) => !a.startsWith("expires=")).sort();
  expect(attributes).toEqual(["httponly", "max-age=31536000", "path=/", "samesite=lax"]);
  const id = first.cookie!.slice(8, 40);
  expect(app.sql("SELECT drop_id, pair, size, shopper FROM orders WHERE drop_id = 1")).toMatchObject([{ drop_id: 1, pair: 1, size: 42, shopper: id }]);
  expect(stock(app)).toEqual(FULL.map((n, i) => (SIZES[i] === 42 ? n - 1 : n)));
  expect(app.sql("SELECT version FROM drops WHERE id = 1")).toMatchObject([{ version: 1 }]);
});

test("one pair per shopper", async ({ app }) => {
  expect(await app.buy("switchback", "size=42", shopper(1))).toMatchObject({ where: "/drops/switchback/pairs/1", cookie: null });
  expect(await app.buy("switchback", "size=43", shopper(2))).toMatchObject({ where: "/drops/switchback/pairs/2" });
  expect(await app.buy("switchback", "size=44", shopper(1))).toMatchObject({ status: 303, where: "/drops/switchback/pairs/1" });
  expect(sum(stock(app))).toBe(98);
});

test("a made-up shopper cookie is replaced", async ({ app }) => {
  expect((await app.buy("switchback", "size=42", { cookie: "shopper=admin" })).cookie).toMatch(/^shopper=[0-9a-f]{32}; /);
});

test("refused orders change nothing", async ({ app }) => {
  for (const body of ["", "size=", "size=12", "size=42abc", "size=-42", "colour=42"]) expect((await app.buy("switchback", body)).status, body).toBe(400);
  expect((await app.buy("switchback", "size=42", { origin: "https://evil.example" })).status).toBe(403);
  expect((await app.buy("switchback", "size=42", { "sec-fetch-site": "cross-site" })).status).toBe(403);
  expect((await app.buy("nope", "size=42")).status).toBe(404);
  expect(await app.buy("nightbus", "size=42")).toMatchObject({ status: 303, where: "/drops/nightbus" });
  expect(await app.buy("paperboy", "size=42")).toMatchObject({ status: 303, where: "/drops/paperboy?late=42" });
  expect(app.sql("SELECT count(*) AS n FROM orders WHERE drop_id = 1")).toMatchObject([{ n: 0 }]);
  expect(sum(stock(app))).toBe(100);
});

test("two people order the last pair at the same moment", async ({ app }) => {
  for (let i = 1; i <= 3; i++) await app.buy("switchback", "size=47", shopper(i));
  const both = await Promise.all([app.buy("switchback", "size=47", shopper(8)), app.buy("switchback", "size=47", shopper(9))]);
  expect(both.map((r) => r.where).sort()).toEqual(["/drops/switchback/pairs/4", "/drops/switchback?late=47"]);
  expect(stock(app).at(-1)).toBe(0);
});

test("1,000 orders at the same moment sell exactly 100 pairs", async ({ app }) => {
  const replies = await rush(app, (i) => SIZES[i % 10]!, 1000);
  expect(new Set(replies.map((r) => r.status))).toEqual(new Set([303]));
  const pairs = replies.flatMap((r) => /\/pairs\/(\d+)$/.exec(r.where)?.[1] ?? []).map(Number).sort((a, b) => a - b);
  expect(pairs).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  expect(replies.filter((r) => r.where.includes("?late=")).length).toBe(900);
  expect(sum(stock(app))).toBe(0);
  expect(app.sql("SELECT count(*) AS orders, count(DISTINCT shopper) AS shoppers FROM orders WHERE drop_id = 1")).toMatchObject([{ orders: 100, shoppers: 100 }]);
  expect(app.sql("SELECT size, count(*) AS n FROM orders WHERE drop_id = 1 GROUP BY size ORDER BY size").map((r) => r.n)).toEqual(FULL);
});

test("live: stock first, then grouped changes in order", async ({ app }) => {
  const live = await listen(app);
  expect(live.res.headers.get("content-type")).toContain("text/event-stream");
  expect(live.res.headers.get("content-encoding")).toBeNull();
  await expect.poll(() => live.all[0]).toMatchObject({ version: 0, unsold: FULL, here: 1 });
  await rush(app, (i) => SIZES[i % 10]!, 200);
  const end = app.sql<{ version: number }>("SELECT version FROM drops WHERE id = 1")[0]!.version;
  await expect.poll(() => live.all.at(-1)?.version).toBe(end);
  live.close();
  expect(live.all.at(-1)!.unsold).toEqual(stock(app));
  const versions = live.all.map((e) => e.version);
  expect(versions).toEqual([...versions].sort((a, b) => a - b));
  // At most one message every 50 ms. The first comes straight after connecting, so it doesn't count.
  const span = live.all.at(-1)!.at - live.all[0]!.at;
  expect(live.all.length - 1).toBeLessThanOrEqual(span / 50 + 2);
});

test("live: counts the people here, and unknown drops are 404", async ({ app }) => {
  const one = await listen(app);
  const two = await listen(app);
  await expect.poll(() => one.all.at(-1)?.here).toBe(2);
  two.close();
  await expect.poll(() => one.all.at(-1)?.here).toBe(1);
  one.close();
  expect((await fetch(`${app.url}/api/drops/nope/live`)).status).toBe(404);
});

test("restocking needs the owner's key and puts every pair back", async ({ app }) => {
  await app.buy("switchback", "size=42", shopper(1));
  const live = await listen(app);
  expect(await app.restock("switchback", {})).toBe(401);
  expect(await app.restock("switchback", { authorization: "Bearer wrong" })).toBe(401);
  expect(await app.restock("nope")).toBe(404);
  expect(await app.restock()).toBe(204);
  await expect.poll(() => live.all.at(-1)).toMatchObject({ version: 2, unsold: FULL });
  live.close();
  expect(app.sql("SELECT count(*) AS n FROM orders WHERE drop_id = 1")).toMatchObject([{ n: 0 }]);
  expect((await app.buy("switchback", "size=42", shopper(1))).where).toBe("/drops/switchback/pairs/1");

  await app.stop();
  app.key = undefined;
  await app.start();
  expect(await app.restock("switchback", { authorization: "Bearer " })).toBe(404);
});

test("pages: status codes, and your pair is only yours", async ({ app }) => {
  await app.buy("switchback", "size=42", shopper(1));
  const status = (path: string, headers = {}) => fetch(app.url + path, { headers }).then((r) => r.status);
  expect(await status("/drops/switchback/pairs/1", shopper(1))).toBe(200);
  expect(await status("/drops/switchback/pairs/1", shopper(2))).toBe(404);
  expect(await status("/drops/switchback/pairs/1")).toBe(404);
  expect(await status("/drops/switchback/pairs/2", shopper(1))).toBe(404);
  expect(await status("/drops/nope")).toBe(404);
  expect(await status("/nope")).toBe(404);
});

test("the text page has no script of ours", async ({ app }) => {
  const html = await fetch(`${app.url}/about`).then((r) => r.text());
  expect(html).toContain("How a drop works");
  expect(html).not.toMatch(/wall\.wasm|EventSource/);
  const files = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]!);
  if (app.stack === "blood") expect(files).toEqual([]);
  for (const file of files) expect(await fetch(app.url + file).then((r) => r.text()), file).not.toContain("Each box is one pair");
  if (app.stack === "blood") expect(html).not.toContain("<script");
});

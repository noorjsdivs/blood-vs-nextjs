// Gives every test its own store, and the helpers the tests share.
import { rmSync } from "node:fs";
import { Agent, request } from "node:http";
import { type Page, test as base } from "./playwright.ts";
import { App, shopper, type Stack, type Stock } from "./store.ts";

export { type Browser, chromium, expect, type Page } from "./playwright.ts";
export * from "./store.ts";
export type Options = { stack: Stack };

/** Reads a live stream, noting when each message came. */
export async function listen(app: App, slug = "switchback") {
  const stop = new AbortController();
  const res = await fetch(`${app.url}/api/drops/${slug}/live`, { signal: stop.signal });
  const all: (Stock & { at: number })[] = [];
  void (async () => {
    let text = "";
    for await (const part of res.body!.pipeThrough(new TextDecoderStream())) {
      text += part;
      for (let end; (end = text.indexOf("\n\n")) >= 0; text = text.slice(end + 2)) {
        const data = text.slice(0, end).split("\n").find((l) => l.startsWith("data:"));
        if (data) all.push({ ...JSON.parse(data.slice(5)), at: performance.now() });
      }
    }
  })().catch(() => {});
  return { res, all, close: () => stop.abort() };
}

/**
 * Many shoppers, each with an open connection, who all order at the same moment.
 * Open first, because macOS lets only 128 new connections wait. Here only the selling is tested.
 */
export async function rush(app: App, size: (i: number) => number, shoppers: number) {
  const agents = Array.from({ length: shoppers }, () => new Agent({ keepAlive: true, maxSockets: 1 }));
  const send = (i: number, method: string, path: string, body = "", headers = {}) =>
    new Promise<{ status: number; where: string }>((done, fail) => {
      const req = request(app.url + path, { method, agent: agents[i], headers }, (res) => {
        res.resume().on("end", () => done({ status: res.statusCode!, where: (res.headers.location ?? "").replace(app.url, "") })).on("error", fail);
      });
      req.on("error", fail).end(body);
    });
  try {
    for (let i = 0; i < shoppers; i += 50) await Promise.all(agents.slice(i, i + 50).map((_, k) => send(i + k, "GET", "/about")));
    const headers = { "content-type": "application/x-www-form-urlencoded", origin: app.url };
    return await Promise.all(agents.map((_, i) => send(i, "POST", "/api/drops/switchback/buy", `size=${size(i)}`, { ...headers, ...shopper(i + 1) })));
  } finally {
    agents.forEach((a) => a.destroy());
  }
}

export const test = base.extend<Options & { app: App }>({
  stack: ["blood", { option: true }],
  app: async ({ stack }, use) => {
    const app = new App(stack);
    await app.start();
    await use(app);
    await app.stop();
    rmSync(app.dir, { recursive: true, force: true });
  },
  baseURL: async ({ app }, use) => use(app.url),
});

/** Opens a drop and waits until its live connection has answered. */
export async function openDrop(page: Page, slug = "switchback") {
  const stream = page.waitForResponse((r) => r.url().endsWith(`/api/drops/${slug}/live`));
  await page.goto(`/drops/${slug}`);
  await stream;
}

export const size = (page: Page, n: number) => page.locator("label.size", { has: page.locator(`input[value="${n}"]`) });
export const buyButton = (page: Page) => page.locator("main button[type=submit]");
export const left = (page: Page) => page.locator(".text-count");

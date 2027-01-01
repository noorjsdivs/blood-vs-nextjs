// Gives every test its own store: own server, port and freshly filled database.
import { type ChildProcess, spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { Agent, request } from "node:http";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { type Page, test as base } from "./playwright.ts";

export { type Browser, chromium, expect, type Page } from "./playwright.ts";
export type Stack = "blood" | "next";
export type Options = { stack: Stack };
export type Stock = { version: number; unsold: number[]; here: number };

export const SIZES = [38, 39, 40, 41, 42, 43, 44, 45, 46, 47];
export const FULL = [4, 6, 9, 13, 16, 17, 14, 10, 7, 4];

const root = resolve(import.meta.dirname, "..");
const commands: Record<Stack, { cwd: string; run: string[] }> = {
  blood: { cwd: join(root, "blood"), run: ["./dist/hundred"] },
  next: { cwd: join(root, "next/.next/standalone/sneaker-drop/next"), run: [process.execPath, "server.js"] },
};

const freePort = () =>
  new Promise<number>((done) => {
    const s = createServer().listen(0, "127.0.0.1", () => {
      const { port } = s.address() as { port: number };
      s.close(() => done(port));
    });
  });

export class App {
  url = "";
  log = "";
  key: string | undefined = "test-key";
  readonly stack: Stack;
  readonly dir = mkdtempSync(join(tmpdir(), "hundred-"));
  readonly db = join(this.dir, "test.db");
  private child?: ChildProcess;
  private port = 0;

  constructor(stack: Stack) {
    this.stack = stack;
  }

  get pid() {
    return this.child?.pid;
  }

  async start() {
    this.port ||= await freePort();
    this.url = `http://127.0.0.1:${this.port}`;
    const { cwd, run } = commands[this.stack];
    const { HUNDRED_KEY: _, ...env } = process.env;
    this.child = spawn(run[0]!, run.slice(1), {
      cwd,
      env: { ...env, NODE_ENV: "production", PORT: String(this.port), HOSTNAME: "127.0.0.1", HUNDRED_DB: this.db, ...(this.key && { HUNDRED_KEY: this.key }) },
    });
    this.child.stdout?.on("data", (d) => (this.log += d));
    this.child.stderr?.on("data", (d) => (this.log += d));
    for (let i = 0; i < 200; i++) {
      if (await fetch(this.url).then((r) => r.ok, () => false)) return;
      await new Promise((r) => setTimeout(r, 50));
    }
    throw new Error(`${this.stack} did not start:\n${this.log}`);
  }

  async stop() {
    const child = this.child;
    if (!child || child.exitCode !== null || child.signalCode !== null) return;
    const gone = new Promise((r) => child.once("exit", r));
    child.kill("SIGKILL");
    await gone;
  }

  /** Runs SQL on the store's database with the standard SQLite library. */
  sql<T = Record<string, unknown>>(text: string): T[] {
    const db = new DatabaseSync(this.db, { timeout: 5000 });
    try {
      return db.prepare(text).all() as T[];
    } finally {
      db.close();
    }
  }

  /** Orders like the page's form does. `where` is the address the browser would go to. */
  async buy(slug: string, body: string, headers: Record<string, string> = {}) {
    const res = await fetch(`${this.url}/api/drops/${slug}/buy`, {
      method: "POST",
      redirect: "manual",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: this.url, ...headers },
      body,
    });
    return { status: res.status, where: res.headers.get("location")?.replace(this.url, "") ?? null, cookie: res.headers.get("set-cookie") };
  }

  restock(slug = "switchback", headers: Record<string, string> = { authorization: `Bearer ${this.key}` }) {
    return fetch(`${this.url}/api/drops/${slug}/restock`, { method: "POST", headers }).then((r) => r.status);
  }
}

export const shopper = (i: number) => ({ cookie: `shopper=${i.toString(16).padStart(32, "0")}` });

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

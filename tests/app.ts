// Gives every test its own server, port and freshly seeded database.
import { type Page, test as base } from "@playwright/test";
import { type ChildProcess, spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

export type Stack = "blood" | "next";
export type Options = { stack: Stack };

const apps = resolve(import.meta.dirname, "../apps");
const commands: Record<Stack, { cwd: string; run: string[] }> = {
  blood: { cwd: join(apps, "blood"), run: ["./dist/livevote"] },
  next: { cwd: join(apps, "next/.next/standalone/apps/next"), run: [process.execPath, "server.js"] },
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
  readonly dir = mkdtempSync(join(tmpdir(), "livevote-"));
  readonly db = join(this.dir, "test.db");
  private child?: ChildProcess;
  private port = 0;

  readonly stack: Stack;

  constructor(stack: Stack) {
    this.stack = stack;
  }

  async start() {
    this.port ||= await freePort();
    this.url = `http://127.0.0.1:${this.port}`;
    const { cwd, run } = commands[this.stack];
    this.child = spawn(run[0]!, run.slice(1), {
      cwd,
      env: { ...process.env, NODE_ENV: "production", PORT: String(this.port), HOSTNAME: "127.0.0.1", LIVEVOTE_DB: this.db },
    });
    this.child.stdout?.on("data", (d) => (this.log += d));
    this.child.stderr?.on("data", (d) => (this.log += d));
    for (let i = 0; i < 200; i++) {
      if (await fetch(this.url).then((r) => r.ok, () => false)) return;
      await new Promise((r) => setTimeout(r, 50));
    }
    throw new Error(`${this.stack} did not start:\n${this.log}`);
  }

  get pid() {
    return this.child?.pid;
  }

  async stop() {
    const child = this.child;
    if (!child || child.exitCode !== null || child.signalCode !== null) return;
    const gone = new Promise((r) => child.once("exit", r));
    child.kill("SIGKILL");
    await gone;
  }

  /** Runs SQL on the stopped or running database with the standard SQLite library. */
  sql<T>(text: string): T[] {
    const db = new DatabaseSync(this.db, { timeout: 5000 });
    try {
      return db.prepare(text).all() as T[];
    } finally {
      db.close();
    }
  }

  vote(poll: number, option: unknown, headers: Record<string, string> = {}) {
    return this.post(`/api/polls/${poll}/vote`, { option }, headers);
  }

  post(path: string, body: unknown, headers: Record<string, string> = {}) {
    return fetch(this.url + path, {
      method: "POST",
      headers: { "content-type": "application/json", origin: this.url, ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    });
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

export { chromium, expect, type Browser, type Page } from "@playwright/test";

/** One option's button on the poll page. */
export const option = (page: Page, label: string) => page.getByRole("button", { name: new RegExp(`^${label}\\b`) });

/** Waits until the page answers to clicks and its live stream is open. */
export async function openPoll(page: Page, id: number) {
  const stream = page.waitForResponse((r) => r.url().endsWith(`/api/polls/${id}/live`));
  await page.goto(`/p/${id}`);
  await stream;
}

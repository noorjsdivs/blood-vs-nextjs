// One running store: own server, port and freshly filled database. Used by the tests and by the stage.
import { type ChildProcess, spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

export type Stack = "blood" | "next";
export type Stock = { version: number; unsold: number[]; here: number };

export const SIZES = [38, 39, 40, 41, 42, 43, 44, 45, 46, 47];
export const FULL = [4, 6, 9, 13, 16, 17, 14, 10, 7, 4];

/** The fixed crowd from SPEC.md: the same shoppers, sizes and timing every time. `at` and `joins` are in ms. */
export function crowd(shoppers: number) {
  let seed = 42;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const pickSize = () => { let n = random() * 100; return SIZES[FULL.findIndex((made) => (n -= made) < 0)]!; };
  return Array.from({ length: shoppers }, (_, i) => ({ at: 20_000 * Math.sqrt((i + 1) / shoppers), size: pickSize(), second: pickSize(), joins: random() * 3000 }));
}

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

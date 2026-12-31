// Time from saving a file to seeing the change, with both development servers running.
// Edits real source files with a new text every time, and always puts them back.
import { type ChildProcess, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type Page, chromium } from "../tests/app.ts";
import type { Stack } from "../tests/app.ts";
import { ROOT, alternate, save, sleep } from "./lib.ts";

const FILES = {
  blood: { client: "apps/blood/ui/poll.blood", page: "apps/blood/server/pages.blood", css: "apps/blood/styles.css" },
  next: { client: "apps/next/app/p/[id]/live-poll.tsx", page: "apps/next/app/about/page.tsx", css: "apps/next/app/globals.css" },
};
const PORT = { blood: 4311, next: 4312 };
const originals = new Map(Object.values(FILES).flatMap((f) => Object.values(f)).map((f) => [f, readFileSync(join(ROOT, f), "utf8")]));
const dir = mkdtempSync(join(tmpdir(), "livevote-dev-"));
const servers: Partial<Record<Stack, ChildProcess>> = {};
const logs = { blood: "", next: "" };

const restore = () => { for (const [f, text] of originals) writeFileSync(join(ROOT, f), text); };
function cleanUp() {
  restore();
  for (const s of Object.values(servers)) try { process.kill(-s.pid!, "SIGTERM"); } catch {}
}
process.on("exit", cleanUp);
for (const s of ["SIGINT", "SIGTERM"] as const) process.on(s, () => process.exit(1));

function start(stack: Stack, cmd: string, args: string[]) {
  const child = spawn(cmd, args, { cwd: join(ROOT, "apps", stack), detached: true, env: { ...process.env, PORT: String(PORT[stack]), LIVEVOTE_DB: join(dir, `${stack}.db`) } });
  for (const out of [child.stdout, child.stderr]) out.on("data", (d) => (logs[stack] += d));
  servers[stack] = child;
}

async function until(what: string, test: () => Promise<boolean> | boolean, every = 5) {
  const end = performance.now() + 120_000;
  while (!(await test())) {
    if (performance.now() > end) throw new Error(`gave up waiting for ${what}\n${logs.blood.slice(-1500)}\n${logs.next.slice(-1500)}`);
    await sleep(every);
  }
}

const url = (stack: Stack) => `http://127.0.0.1:${PORT[stack]}`;
const count = (text: string, part: string) => text.split(part).length;

start("blood", "./dev.sh", []);
await until("Blood", () => logs.blood.includes("watching"), 200);
start("next", "npm", ["run", "dev"]);
await until("Next.js", () => fetch(url("next")).then((r) => r.ok, () => false), 200);

const browser = await chromium.launch({ channel: "chrome" });
const pages = {} as Record<Stack, Page>;
for (const stack of ["blood", "next"] as const) {
  pages[stack] = await browser.newPage();
  await fetch(`${url(stack)}/about`);
  await pages[stack].goto(`${url(stack)}/p/1`);
}
await sleep(3000);

/** Saves a changed file and returns the ms until `seen` is true. */
async function edit(file: string, from: string, to: string, seen: () => Promise<boolean>) {
  const text = originals.get(file)!;
  if (!text.includes(from)) throw new Error(`${file} does not contain ${from}`);
  const t = performance.now();
  writeFileSync(join(ROOT, file), text.replace(from, to));
  await until(`${file}: ${to}`, seen);
  return performance.now() - t;
}

let n = 0;
const rows = await alternate(async (stack) => {
  const files = FILES[stack];
  const page = pages[stack];
  const mark = `edit ${++n}`;
  // Blood also rebuilds its server after each code edit. Wait for that before the next one.
  const settled = async (before: number) => {
    if (stack === "blood") await until("the server swap", () => count(logs.blood, "server swapped") > before, 50);
    await sleep(700);
  };

  let before = count(logs.blood, "server swapped");
  const clientMs = await edit(files.client, "Tap an option to vote.", `Tap an option to vote ${mark}.`, () => page.evaluate((m) => document.body.innerText.includes(m), mark));
  await settled(before);

  before = count(logs.blood, "server swapped");
  const pageMs = await edit(files.page, "LiveVote is a small voting app.", `LiveVote is a small voting app ${mark}.`, () => fetch(`${url(stack)}/about`).then(async (r) => (await r.text()).includes(mark), () => false));
  await settled(before);

  const last = originals.get(files.css)!.trimEnd().split("\n").at(-1)!;
  const cssMs = await edit(files.css, last, `${last}\n:root { --edit: "${mark}"; }`, () =>
    page.evaluate((m) => getComputedStyle(document.documentElement).getPropertyValue("--edit") === `"${m}"`, mark));
  await sleep(700);
  return { clientMs, pageMs, cssMs };
});
await browser.close();
restore();
rmSync(dir, { recursive: true });
save("reload", "ms from saving a file: client (poll page updates by itself), page (/about, seen on the next load), css (poll page updates by itself).", rows);
process.exit(0);

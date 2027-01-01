// Follows the video's build from an empty folder, step by step, and checks that the result is the real store.
//   node video/tools/follow.ts <empty folder> [blood|next]
// Ports 4131 and 4231 must be free.
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { after, files, REPO, STEPS } from "./steps.ts";

const [, , dir, only] = process.argv;
if (!dir) throw new Error("Give an empty folder");
mkdirSync(dir, { recursive: true });
if (readdirSync(dir).length) throw new Error(`${dir} is not empty`);

const binary = (f: string) => /\.woff2$/.test(f);
let failed = 0;
const say = (ok: boolean, text: string) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"}  ${text}`); };

/** Writes every file as it looks after this step, and only the ones that changed. */
function write(id: string) {
  let n = 0;
  for (const file of files(id)) {
    const to = join(dir!, file);
    mkdirSync(dirname(to), { recursive: true });
    if (binary(file)) { if (!existsSync(to)) { copyFileSync(join(REPO, file), to); n++; } continue; }
    const text = after(id, file)!;
    if (existsSync(to) && readFileSync(to, "utf8") === text) continue;
    writeFileSync(to, text, { mode: statSync(join(REPO, file)).mode });
    n++;
  }
  return n;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Buys a pair like a plain form does. With `live`, another window must hear about it. */
async function sells(port: number, live: boolean) {
  const url = `http://127.0.0.1:${port}`, stop = new AbortController();
  const heard: { unsold: number[] }[] = [];
  if (live) {
    const stream = await fetch(`${url}/api/drops/switchback/live`, { signal: stop.signal });
    void (async () => { for await (const part of stream.body!.pipeThrough(new TextDecoderStream())) for (const [, data] of part.matchAll(/^data: ?(.+)$/gm)) heard.push(JSON.parse(data!)); })().catch(() => {});
    for (let i = 0; i < 40 && !heard.length; i++) await wait(100);
  }
  const before = heard.at(-1)?.unsold[5];
  const answer = await fetch(`${url}/api/drops/switchback/buy`, { method: "POST", redirect: "manual", headers: { origin: url }, body: new URLSearchParams({ size: "43" }) });
  const to = answer.headers.get("location") ?? "", cookie = answer.headers.get("set-cookie")?.split(";")[0] ?? "";
  say(answer.status === 303 && /\/pairs\/\d+$/.test(to), `buying answers ${answer.status} and leads to ${to}`);
  const page = (c: string) => fetch(new URL(to, url), { headers: c ? { cookie: c } : {} });
  say((await (await page(cookie)).text()).includes("of 100 is yours") && (await page("")).status === 404, "the pair's page is there for the buyer, and for nobody else");
  if (live) {
    for (let i = 0; i < 40 && heard.at(-1)?.unsold[5] === before; i++) await wait(50);
    say(before !== undefined && heard.at(-1)!.unsold[5] === before - 1, `another window hears it: size 43 goes from ${before} to ${heard.at(-1)?.unsold[5]}`);
    const key = { method: "POST", headers: { authorization: "Bearer demo" } };
    say((await fetch(`${url}/api/drops/switchback/restock`, key)).status === 204, "restocking works with the key");
  }
  stop.abort();
}

/** Changes a word, waits for it in the page, and puts it back. */
async function reloads(port: number, file: string) {
  const text = readFileSync(file, "utf8"), started = Date.now();
  writeFileSync(file, text.replace('"EU size"', '"EU shoe size"'));
  let seen = false;
  while (!seen && Date.now() - started < 60_000) { await wait(250); seen = (await fetch(`http://127.0.0.1:${port}/drops/switchback`).then((r) => r.text(), () => "")).includes("EU shoe size"); }
  writeFileSync(file, text);
  say(seen, "a changed word shows up without starting anything again");
}

const env = { ...process.env, HUNDRED_KEY: "demo", TAILWIND: join(REPO, ".tools/tailwindcss") };

for (const step of STEPS) {
  const side = step.id.startsWith("b-") ? "blood" : step.id.startsWith("n-") ? "next" : "";
  if (only && side && side !== only) continue;
  const n = write(step.id), cwd = join(dir, "sneaker-drop", side);
  console.log(`\n${step.title}: ${n} files`);
  const port = side === "blood" ? 4131 : 4231, started = Date.now();
  let server: ChildProcess | undefined, log = "";
  try {
    for (const command of step.run ?? []) {
      // The last command is the server, if the step has something to look at.
      if (step.check && command === step.run!.at(-1)) {
        server = spawn("sh", ["-c", command], { cwd, env: { ...env, PORT: String(port), HUNDRED_DB: join(cwd, "follow.db"), PATH: `${process.env.HOME}/.blood/bin:${process.env.PATH}` }, detached: true });
        for (const out of [server.stdout!, server.stderr!]) out.on("data", (d) => (log += d));
      } else execFileSync("sh", ["-c", command], { cwd, env: { ...env, PATH: `${process.env.HOME}/.blood/bin:${process.env.PATH}` }, stdio: "pipe", maxBuffer: 1e9 });
    }
    // The dev server doesn't check types, so this does.
    if (side === "next" && step.check) execFileSync("npm", ["run", "typecheck"], { cwd, env, stdio: "pipe" });
    if (step.run) console.log(`      built in ${Math.round((Date.now() - started) / 1000)} s`);
    for (const { path, status = 200, has, not } of step.check ?? []) {
      let answer: Response | undefined;
      for (let i = 0; i < 240 && !answer && server!.exitCode === null; i++) { answer = await fetch(`http://127.0.0.1:${port}${path}`).catch(() => undefined); if (answer?.status === 503) answer = undefined; /* Blood's reload program is still building */ if (!answer) await wait(250); }
      if (!answer) { say(false, `${path} never answered\n${log.slice(-3000)}`); break; }
      const body = await answer.text();
      say(answer.status === status && (!has || body.includes(has)) && (!not || !body.includes(not)), `${path} answers ${answer.status}${has ? `, with "${has}"` : ""}${not ? `, without "${not}"` : ""}`);
    }
    if (!failed && /-(buy|live)$/.test(step.id)) await sells(port, step.id.endsWith("-live"));
    if (!failed && step.id === "b-reload") await reloads(port, join(cwd, "ui/wall.blood"));
  } catch (e) {
    const { stdout, stderr, message } = e as { stdout?: Buffer; stderr?: Buffer; message: string };
    say(false, `${message}\n${String(stdout ?? "").slice(-3000)}\n${String(stderr ?? "").slice(-5000)}`);
  } finally {
    if (server?.pid) { try { process.kill(-server.pid, "SIGTERM"); } catch {} await wait(500); }
  }
  if (failed) break;
}

// The end: every file the same as in the real stores, and none missing.
if (!failed) {
  const all = execFileSync("git", ["-C", REPO, "ls-files", "sneaker-drop/blood", "sneaker-drop/next"], { encoding: "utf8" }).trim().split("\n").filter((f) => !only || f.startsWith(`sneaker-drop/${only}/`));
  const same = all.filter((f) => existsSync(join(dir, f)) && readFileSync(join(dir, f)).equals(readFileSync(join(REPO, f))));
  say(same.length === all.length, `${same.length} of ${all.length} store files are exactly the real ones${same.length === all.length ? "" : `: not ${all.filter((f) => !same.includes(f)).join(", ")}`}`);
}
process.exit(failed ? 1 : 0);

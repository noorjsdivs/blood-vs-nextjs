// Records parts with Voice Studio on this Mac, and saves audio.mp3 beside each script. It costs nothing and sends nothing out.
// A part whose words are the ones that were recorded is skipped, so this can be stopped and started again.
//   node video/tools/voice.ts all list      what still has to be recorded
//   node video/tools/voice.ts 0             one part, here the intro
//   node video/tools/voice.ts all           everything, two parts at a time
import { execFile, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { type Part, pick, TITLE, VIDEO, VOICE } from "./lib.ts";

const AT_ONCE = 2; // more than two make each one slower, and the Mac hot
const run = promisify(execFile);
const tool = process.env.VSTOOL ?? join(VIDEO, "dist/tool/vstool"), kept = join(VIDEO, "dist/voice");
const [, , which, mode] = process.argv;
if (!which) throw new Error("Say which parts: 0, 3-8 or all");
mkdirSync(kept, { recursive: true });

const about = (part: Part) => {
  const text = /```text\n([\s\S]*?)```/.exec(readFileSync(join(part.dir, "audio.md"), "utf8"))![1]!;
  const mark = join(kept, `${part.id}.sha256`), hash = createHash("sha256").update(text).digest("hex");
  return { part, mark, hash, mp3: join(part.dir, "audio.mp3") };
};
const queue = pick(which).map(about).filter(({ mp3, mark, hash }) => !(existsSync(mp3) && existsSync(mark) && readFileSync(mark, "utf8") === hash));
console.log(`${queue.length} to record: ${queue.map((q) => q.part.id).join(" ")}`);

async function record({ part, mark, hash, mp3 }: ReturnType<typeof about>) {
  const started = Date.now(), title = `${TITLE}: ${part.id}`, wav = join(kept, `${part.id}.wav`);
  await run(tool, ["tts-project", join(part.dir, "audio.md"), VOICE.id, title, wav], { maxBuffer: 64 * 1024 ** 2 });
  await run("ffmpeg", ["-v", "error", "-y", "-i", wav, "-ac", "1", "-b:a", "256k", "-metadata", `title=${title}`, mp3]);
  rmSync(wav);
  writeFileSync(mark, hash);
  const { stdout } = await run("python3", [join(VIDEO, "tools/voice-check.py"), mp3], { env: { ...process.env, VSTOOL: tool } });
  appendFileSync(join(kept, "reports.txt"), stdout);
  console.log(`${part.id} in ${Math.round((Date.now() - started) / 60_000)} min. ${stdout.split("\n")[0]}`);
}

if (mode !== "list" && queue.length) {
  // Another project may be recording with the same voice. Both would only get slower.
  const busy = execFileSync("ps", ["-axo", "command"], { encoding: "utf8" }).split("\n").some((l) => /vstool tts-project /.test(l));
  if (busy) { console.log("Voice Studio is already recording something on this Mac. Nothing was started. Try again when it is done."); process.exit(1); }
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) await record(next).catch((e: Error) => { console.log(`${next!.part.id} FAILED: ${e.message.split("\n").slice(0, 3).join(" ")}`); process.exitCode = 1; });
  }));
}

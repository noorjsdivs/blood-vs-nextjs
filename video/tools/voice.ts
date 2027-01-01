// Records parts with Voice Studio on this Mac, and saves audio.mp3 beside each script. It costs nothing and sends nothing out.
// A part whose words are the ones that were recorded is skipped, so this can be stopped and started again.
//   node video/tools/voice.ts all list      what still has to be recorded
//   node video/tools/voice.ts 0             one part, here the intro
//   node video/tools/voice.ts all           everything, two parts at a time, or one while another project records
//   node video/tools/voice.ts all join      puts all parts together in video/audio.mp3
import { execFile, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { type Part, pick, TITLE, VIDEO, VOICE } from "./lib.ts";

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

if (mode === "join") {
  if (queue.length) { console.log("Record these first. Nothing was joined."); process.exit(1); }
  const all = pick().map((p) => join(p.dir, "audio.mp3")), out = join(VIDEO, "audio.mp3"), n = all.length;
  // A short rest between two parts, so a new part is heard as one.
  const pads = all.map((_, i) => `[${i}:a]apad=pad_dur=${i < n - 1 ? 0.8 : 0}[p${i}]`).join(";");
  await run("ffmpeg", ["-v", "error", "-y", ...all.flatMap((f) => ["-i", f]), "-filter_complex", `${pads};${all.map((_, i) => `[p${i}]`).join("")}concat=n=${n}:v=0:a=1[a]`, "-map", "[a]", "-ac", "1", "-b:a", "256k", "-metadata", `title=${TITLE}`, out]);
  console.log(`joined ${n} parts in video/audio.mp3`);
} else if (mode !== "list" && queue.length) {
  // Another project may be recording with the same voice. Then this one takes only one part at a time. More makes the Mac hot.
  const busy = execFileSync("ps", ["-axo", "command"], { encoding: "utf8" }).split("\n").some((l) => /vstool tts-project /.test(l));
  await Promise.all(Array.from({ length: busy ? 1 : 2 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) await record(next).catch((e: Error) => { console.log(`${next!.part.id} FAILED: ${e.message.split("\n").slice(0, 3).join(" ")}`); process.exitCode = 1; });
  }));
}

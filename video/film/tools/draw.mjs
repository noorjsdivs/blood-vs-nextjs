// Draws the film at 60 pictures a second, in pieces of ten seconds side by side, and joins them with the sound.
//   node video/film/tools/draw.mjs 00          one part, into out/00.mp4
//   node video/film/tools/draw.mjs film        all of it, into out/film.mp4
//   node video/film/tools/draw.mjs film 61 95  only the pieces around these seconds again
//   PAGES=3 node ...                           with less of the computer
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openStudio } from "./studio.mjs";

const FILM = join(import.meta.dirname, ".."), FPS = 60, SECONDS = 10, PAGES = Number(process.env.PAGES ?? 7), REST = 20;
const [what, ...asked] = process.argv.slice(2);
if (!what) throw new Error("Which part? For example 00, or film");
const plan = JSON.parse(readFileSync(join(FILM, "public/specs/film.json"), "utf8")), all = plan.chapters.map((c) => c.id), whole = what === "film";
const folder = join(FILM, "out", what), pieces = join(folder, "pieces");
mkdirSync(pieces, { recursive: true });
const studio = await openStudio({ part: whole ? "" : what, ids: whole ? all : [what], browsers: 2 });
const total = whole ? plan.total : plan.chapters.find((c) => c.id === what).total;
const frames = Math.round(total * FPS), size = SECONDS * FPS, count = Math.ceil(frames / size), file = (n) => join(pieces, `${String(n).padStart(3, "0")}.mp4`);
const wanted = new Set(asked.map((s) => Math.floor(Number(s) / SECONDS)));
const waiting = Array.from({ length: count }, (_, n) => n).filter((n) => !wanted.size || wanted.has(n)), many = waiting.length, began = Date.now();
let shot = 0, done = 0;

async function draw() {
  let page = await studio.page(), drawn = 0;
  for (let n = waiting.shift(); n !== undefined; n = waiting.shift()) {
    const film = spawn("ffmpeg", ["-v", "error", "-y", "-f", "mjpeg", "-framerate", String(FPS), "-i", "-",
      "-vf", "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p",
      "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-g", "120", "-threads", "2",
      "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", `${file(n)}.new.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
    const ended = once(film, "close");
    let picture = null;
    for (let f = n * size; f < Math.min((n + 1) * size, frames); f++) {
      const next = await page.shoot(f / FPS, picture === null);
      if (next) shot++;
      picture = next ?? picture;
      if (!film.stdin.write(picture)) await once(film.stdin, "drain");
    }
    film.stdin.end();
    const [code] = await ended;
    if (code !== 0) throw new Error(`FFmpeg could not make piece ${n}`);
    renameSync(`${file(n)}.new.mp4`, file(n));
    done++;
    if (++drawn % REST === 0 && waiting.length) { await page.close(); page = await studio.page(); }
    if (done % 10 === 0 || done === many) console.log(`${what}: ${done} of ${many} pieces, ${Math.round((Date.now() - began) / 1000)} s`);
  }
}
await Promise.all(Array.from({ length: Math.min(PAGES, many) }, draw));
await studio.close();
const list = Array.from({ length: count }, (_, n) => file(n)), missing = list.filter((f) => !existsSync(f));
if (missing.length) throw new Error(`Not joined yet. Still to draw: ${missing.length} pieces`);
writeFileSync(join(folder, "pieces.txt"), list.map((f) => `file '${f}'`).join("\n"));
execFileSync("python3", [join(FILM, "tools/sound.py"), what], { stdio: "inherit" });
const out = join(FILM, "out", `${what}.mp4`);
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(folder, "pieces.txt"), "-i", join(folder, "sound.flac"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac_at", "-b:a", "256k", "-t", String(total), "-movflags", "+faststart", `${out}.new.mp4`]);
renameSync(`${out}.new.mp4`, out);
console.log(`${out}: ${shot} pictures for ${frames} frames, ${Math.round((Date.now() - began) / 1000)} s`);

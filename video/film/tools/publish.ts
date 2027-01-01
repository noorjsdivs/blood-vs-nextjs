// What YouTube needs next to the film: the list of chapters, and the subtitles as a file.
//   node video/film/tools/publish.ts        writes out/chapters.txt and out/film.srt
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Line } from "./captions.ts";

const FILM = join(import.meta.dirname, ".."), read = (name: string) => JSON.parse(readFileSync(join(FILM, "public/specs", `${name}.json`), "utf8"));
const plan = read("film") as { total: number; chapters: { id: string; at: number; title: string }[] };
const two = (n: number) => String(Math.floor(n)).padStart(2, "0");
const clock = (s: number) => `${Math.floor(s / 60)}:${two(s % 60)}`;
const stamp = (s: number) => { const ms = Math.round(s * 1000); return `${two(ms / 3_600_000)}:${two((ms / 60_000) % 60)}:${two((ms / 1000) % 60)},${String(ms % 1000).padStart(3, "0")}`; };

const lines = plan.chapters.flatMap((c) => (read(c.id).captions as Line[]).map((l) => ({ from: c.at + l.at, to: c.at + l.to, text: l.t.map(([w]) => w).join(" ") })));
// A line stays a little longer than it is spoken, but never into the next one.
const srt = lines.map((l, k) => `${k + 1}\n${stamp(l.from)} --> ${stamp(Math.min(l.to + 0.3, lines[k + 1]?.from ?? plan.total))}\n${l.text}\n`).join("\n");
mkdirSync(join(FILM, "out"), { recursive: true });
writeFileSync(join(FILM, "out/chapters.txt"), plan.chapters.map((c) => `${clock(c.at)} ${c.title}`).join("\n") + "\n");
writeFileSync(join(FILM, "out/film.srt"), srt);
console.log(`${plan.chapters.length} chapters, ${lines.length} subtitles, ${clock(plan.total)}`);

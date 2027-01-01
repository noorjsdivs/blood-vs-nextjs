// Shared by the video tools: the parts, their drafts, and how long the voice needs.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type Part as Outline, PARTS } from "../plan/outline.ts";
import { after, files, REPO, STEPS } from "./steps.ts";

export const VIDEO = join(import.meta.dirname, "..");
export const VOICE = { name: "Noor – OrbitX natural", id: "B5771E42-5042-400D-8D62-02E5E40B98A8" };
export const TITLE = "Blood vs Next.js";

export type Part = Outline & { n: number; id: string; dir: string };
export const parts: Part[] = PARTS.map((p, n) => {
  const id = String(n).padStart(2, "0");
  return { ...p, n, id, dir: join(VIDEO, "parts", `${id}-${p.slug}`) };
});
/** "3", "3-8" or "all" */
export function pick(which = "all") {
  if (which === "all") return parts;
  const [a, b = a] = which.split("-").map(Number);
  const found = parts.filter((p) => p.n >= a! && p.n <= b!);
  if (!found.length) throw new Error(`No part ${which}. There are 0 to ${parts.length - 1}`);
  return found;
}

// Measured from four finished recordings of this voice (NoorPay 02, 08, 20 and 31): 201 to 212 words a minute while it speaks.
export const WPM = 205;
const PAUSE = 0.8, PARAGRAPH = 0.6;
export const words = (text: string) => text.replace(/\[[^\]]*\]/g, " ").split(/\s+/).filter(Boolean).length;
export const seconds = (text: string) =>
  (words(text) / WPM) * 60 + PARAGRAPH + [...text.matchAll(/\[pause(?: ([\d.]+)s)?\]/g)].reduce((sum, [, s]) => sum + Number(s ?? PAUSE), 0);
export const clock = (s: number) => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;

/** The files that are new or different after a build step, and how many lines that adds. Copied files don't count. */
export function changed(step: string) {
  const at = STEPS.findIndex((s) => s.id === step), before = STEPS[at - 1]?.id;
  const copied = new Set(STEPS.flatMap((s) => s.copy ?? []));
  return files(step).filter((f) => !copied.has(f)).flatMap((file) => {
    const now = after(step, file)!, old = before ? after(before, file) : null;
    if (now === old) return [];
    const had = new Map<string, number>();
    for (const l of old?.split("\n") ?? []) had.set(l, (had.get(l) ?? 0) + 1);
    const added = now.trimEnd().split("\n").filter((l) => { const n = had.get(l) ?? 0; if (n) had.set(l, n - 1); return !n; }).length;
    return [{ file: file.replace("sneaker-drop/", ""), isNew: old === null, added }];
  });
}

const tracked = new Set(execFileSync("git", ["ls-files", "sneaker-drop"], { cwd: REPO, encoding: "utf8" }).split("\n"));
export type Paragraph = { n: number; kind: string; scene: number | null; files: string[]; screen: string; text: string; presses: string[]; later?: string };
export type Draft = { head: Record<string, string>; paragraphs: Paragraph[]; facts: [string, string][]; problems: string[] };

/** The first words of what follows, to find the place again in the voice. */
const opening = (text: string) => text.replace(/\[[^\]]*\]/g, " ").trim().split(/\s+/).slice(0, 4).join(" ");

export function read(part: Part): Draft {
  const file = join(VIDEO, "plan/scripts", `${part.slug}.txt`), problems: string[] = [];
  if (!existsSync(file)) throw new Error(`No draft: plan/scripts/${part.slug}.txt`);
  const [body, facts = ""] = readFileSync(file, "utf8").trim().split(/^facts:\s*$/m);
  const [top, ...blocks] = body!.trim().split(/\n\s*\n/);
  const head = Object.fromEntries(top!.split("\n").map((l) => { const i = l.indexOf(": "); return [l.slice(0, i), l.slice(i + 2)]; }));
  for (const key of ["goal", "mention"]) if (!head[key]) problems.push(`the header has no ${key}`);
  const paragraphs = blocks.flatMap((block, i): Paragraph[] => {
    const [tag, ...rest] = block.split("\n");
    const [, kind, inside] = /^\[(STAGE|S|DOC|APP|CODE|CMD|RUN) (.*)\]$/.exec(tag!.trim()) ?? [];
    if (!kind) { problems.push(`paragraph ${i + 1}: starts with "${tag!.slice(0, 40)}" and not with a tag`); return []; }
    const later = rest.find((l) => l.startsWith("later: "))?.slice(7), raw = rest.filter((l) => !l.startsWith("later: ")).join(" ").trim();
    const cut = inside!.indexOf(" :: "), what = cut < 0 ? inside! : inside!.slice(0, cut), note = cut < 0 ? "" : inside!.slice(cut + 4);
    const names = kind === "CODE" ? what.split(";").map((f) => f.trim()) : [];
    for (const f of names) if (!tracked.has(`sneaker-drop/${f}`)) problems.push(`paragraph ${i + 1}: no such file: ${f}`);
    const screen = {
      STAGE: `**Scene ${what}** in \`/notes\`. ${note}`, S: inside!, DOC: `The page ${what}. ${note}`, APP: `${what}. ${note}`, CODE: `VS Code: ${names.map((f) => `\`${f}\``).join(", ")}. ${note}`,
      CMD: `Terminal: \`${what}\`. ${note}`, RUN: `**Checkpoint.** ${what}. ${note}`,
    }[kind]!;
    const presses = raw.split("[next]").slice(1).map((_, k, all) => opening(all.slice(k).join(" ")));
    return [{ n: i + 1, kind, scene: kind === "STAGE" ? Number(what) : null, files: names, screen, presses, text: raw.replace(/\[next\] ?/g, "").trim(), ...(later ? { later } : {}) }];
  });
  return {
    head, paragraphs, problems,
    facts: facts.trim().split("\n").filter(Boolean).map((l) => { const i = l.lastIndexOf(" | "); if (i < 0) problems.push(`a fact without a source: ${l.slice(0, 50)}`); return [l.slice(0, i), l.slice(i + 3)]; }),
  };
}

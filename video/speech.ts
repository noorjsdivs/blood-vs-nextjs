// Turns audio.md into text for a voice tool: only the spoken words, one file per section, plus one with everything.
// Run `node video/speech.ts`. A gap uses its "With the numbers" version only when no [PLACEHOLDER] is left in it.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const WITH = "- **With the numbers:**", WITHOUT = "- **Without them:**", WORDS_PER_MINUTE = 150;

export function readSpeech() {
  const text = readFileSync(`${import.meta.dirname}/audio.md`, "utf8");
  return [...text.matchAll(/^## (\d+)\. ([^\n]+)\n([\s\S]*?)(?=^##? )/gm)].map(([, n, title, body]) => {
    const lines = body!.split("\n"), filled = !lines.some((l) => l.startsWith(WITH) && /\[[A-Z]{2}/.test(l));
    const spoken = lines
      .filter((l) => !l.startsWith(">") && !l.startsWith("**Gap") && !l.startsWith(filled ? WITHOUT : WITH))
      .map((l) => l.replace(WITH, "").replace(WITHOUT, "").trim()).join("\n");
    const clean = spoken.replace(/\[next\] ?/g, "").replace(/\n{3,}/g, "\n\n").trim();
    const scene = /^> Open scene (\d+)/m.exec(body!)?.[1], step = /^> Build step: (\S+)/m.exec(body!)?.[1];
    return { n: Number(n), title: title!, scene: scene ? Number(scene) : null, step: step ?? null, presses: spoken.split("[next]").length - 1, text: clean, words: clean.split(/\s+/).length };
  });
}

if (import.meta.main) {
  const sections = readSpeech(), dir = `${import.meta.dirname}/speech`;
  mkdirSync(dir, { recursive: true });
  const time = (words: number) => { const s = Math.round((words / WORDS_PER_MINUTE) * 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  let before = 0;
  for (const s of sections) {
    writeFileSync(`${dir}/${String(s.n).padStart(2, "0")}.txt`, s.text + "\n");
    console.log(`${time(before).padStart(5)}  ${String(s.words).padStart(4)} words  ${String(s.text.length).padStart(5)} characters  ${s.n}. ${s.title}`);
    before += s.words;
  }
  writeFileSync(`${dir}/all.txt`, sections.map((s) => s.text).join("\n\n") + "\n");
  console.log(`${time(before).padStart(5)}  ${before} words in all, at ${WORDS_PER_MINUTE} words a minute, without the time for typing and demos`);
}

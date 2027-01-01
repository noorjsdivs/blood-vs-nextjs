// From the words as they are spoken to the line as it is read: "Next J S sixteen" becomes "Next.js 16".
type Said = [word: string, from: number, to: number];
export type Line = { at: number; to: number; t: [string, number][] };
const NAMES: [string, string][] = [
  ["zero point zero point twenty-eight", "0.0.28"], ["Next J S", "Next.js"], ["Java Script", "JavaScript"], ["Web Assembly", "WebAssembly"], ["Type Script", "TypeScript"],
  ["S Q Lite", "SQLite"], ["P H P", "PHP"], ["H T M L", "HTML"], ["C S S", "CSS"], ["S Q L", "SQL"], ["N P M", "npm"], ["J S X", "JSX"], ["React B D", "ReactBD"],
  ["Open Code", "OpenCode"], ["Git Hub", "GitHub"], ["A I", "AI"], ["U I", "UI"],
];
const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const bare = (w: string) => w.replace(/[.,?!:;"]+$/, "").replace(/^"/, ""), stop = (w: string) => /[.,?!:;]+"?$/.exec(w)?.[0] ?? "";
const small = (w: string): number => {
  const [a, b] = w.toLowerCase().split("-"), ten = TENS.indexOf(a!);
  if (ten >= 0) return !b ? (ten + 2) * 10 : ONES.indexOf(b) > 0 ? (ten + 2) * 10 + ONES.indexOf(b) : -1;
  return b ? -1 : ONES.indexOf(a!);
};
/** The number that starts here, and how many words it has. Small ones, and "a hundred", stay words. */
function number(words: Said[], i: number): [string, number] | null {
  // "two point nine" is 2.9
  const part = (k: number) => small(bare(words[k]?.[0] ?? "").toLowerCase());
  if (part(i) >= 0 && part(i) < 100 && words[i + 1]?.[0] === "point" && part(i + 2) >= 0) return [`${part(i)}.${part(i + 2)}`, 3];
  let sum = 0, group = 0, k = i, seen = false;
  for (; k < words.length; k++) {
    const w = bare(words[k]![0]).toLowerCase(), v = small(w);
    if (v >= 0) { if (seen && group % 100 !== 0) break; group += v; seen = true; }
    else if (seen && w === "hundred") group *= 100;
    else if (seen && w === "thousand") { sum += group * 1000; group = 0; }
    else if (seen && w === "and" && words[k + 1] && (small(bare(words[k + 1]![0])) >= 0) && group % 100 === 0) continue;
    else if (seen && w === "and" && bare(words[k + 1]?.[0] ?? "") === "a" && bare(words[k + 2]?.[0] ?? "") === "half") { sum += 0.5; k += 3; break; }
    else break;
    if (stop(words[k]![0])) { k++; break; }
  }
  const value = sum + group;
  return seen && (value > 12 || value % 1) ? [value.toLocaleString("en-US"), k - i] : null;
}
function shown(words: Said[]): Said[] {
  const out: Said[] = [];
  for (let i = 0; i < words.length;) {
    const name = NAMES.find(([said]) => { const s = said.split(" "); return s.every((w, k) => { const have = words[i + k]?.[0]; return have !== undefined && (k === s.length - 1 ? bare(have).replace(/'s$/, "") === w : have === w); }); });
    const count = name ? name[0].split(" ").length : 0, found = name ? null : number(words, i);
    const n = name ? count : found ? found[1] : 1, last = words[i + n - 1]!;
    const text = name ? name[1] + (bare(last[0]).endsWith("'s") ? "'s" : "") + stop(last[0]) : found ? found[0] + stop(last[0]) : words[i]![0];
    out.push([text, words[i]![1], last[2]]);
    i += n;
  }
  return out;
}
const MOST = 54, LEAST = 16;
/** One line at a time. It ends with the sentence, or at a comma, or where the voice takes a breath. */
export function captions(words: Said[]): Line[] {
  const all = shown(words), out: Said[][] = [];
  let sentence: Said[] = [];
  const size = (s: Said[]) => s.map(([w]) => w).join(" ").length;
  const split = (s: Said[]): Said[][] => {
    if (size(s) <= MOST) return [s];
    // The best place is a comma near the middle. Then before a small word that starts a new thought.
    let best = 1, score = -1e9;
    for (let k = 2; k < s.length - 1; k++) {
      const a = size(s.slice(0, k)), b = size(s.slice(k)), next = s[k]![0].toLowerCase();
      const good = (/[,;:]$/.test(s[k - 1]![0]) ? 40 : 0) + (/^(and|but|because|so|that|which|when|where|with|from|for|in|on|to|if|or)$/.test(next) ? 12 : 0) + (s[k]![1] - s[k - 1]![2] > 0.15 ? 10 : 0);
      const even = a > MOST && b > MOST ? 0 : Math.max(a, b) <= MOST ? 30 : 0;
      const v = good + even - Math.abs(a - b) * 0.55 - (Math.min(a, b) < LEAST ? 40 : 0);
      if (v > score) { score = v; best = k; }
    }
    return [...split(s.slice(0, best)), ...split(s.slice(best))];
  };
  for (const w of all) { sentence.push(w); if (/[.?!]"?$/.test(w[0])) { out.push(...split(sentence)); sentence = []; } }
  if (sentence.length) out.push(...split(sentence));
  // Two very short sentences share a line: "Not a small one. None."
  const lines: Said[][] = [];
  for (const s of out) { const last = lines.at(-1); if (last && size(last) + size(s) + 1 <= 40 && (size(last) < LEAST || size(s) < LEAST) && s[0]![1] - last.at(-1)![2] < 0.6) last.push(...s); else lines.push([...s]); }
  return lines.map((s) => ({ at: s[0]![1], to: s.at(-1)![2], t: s.map(([w, a]) => [w, a] as [string, number]) }));
}

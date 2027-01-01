/** The measured numbers and the real terminal output. tools/numbers.ts and record/ wrote both files. */
import results from './real/results.json';
import terminal from './real/terminal.json';
import type { Cmd } from './Bench';
import { color, type Side } from './theme';

type Two = [string, string];
type Split = { blood: [string, number][]; next: [string, number][] };
type Name = 'code' | 'text' | 'page' | 'textPage' | 'memory' | 'deploy' | 'lines' | 'visible' | 'live' | 'delay' | 'orders' | 'reload' | 'build';
const real = results as unknown as Record<Name, Two> & { better: Record<Name, Side | null>; values: Record<Name, [number, number]>; splits: Record<'code' | 'memory' | 'deploy', Split>; requests: Record<Side, Record<'home' | 'about' | 'drop', [string, string, number][]>>; steps: string[]; chapters: [Side | null, number, number][]; measure: number };
const said = terminal as Record<string, string[]>;

/** What the terminal showed. Lines that start with "$ " were typed. Each line comes a little after the one before it. */
export function lines(name: string, start = 0.6, wait = 0.55): Cmd[] {
  const all = said[name];
  if (!all) throw new Error(`No terminal output "${name}"`);
  let at = start;
  return all.map((l, k) => {
    if (l.startsWith('$ ')) { const c = { cmd: l.slice(2), at: k ? (at += wait) : at }; at += Math.min(1.5, l.length * 0.045) + 0.35; return c; }
    const o = { text: l, at, color: /^✓|^ok|passed|http:/.test(l) ? color.lime : undefined };
    at += 0.11;
    return o;
  });
}
const names = ['home', 'wall', 'buy', 'live', 'rest', 'reload', 'ci', 'dev', 'devkey', 'production', 'tests'] as const;
export const R = { ...real, cue: { memory: 'ten' }, follow: said.follow ?? [], get term() { return Object.fromEntries(names.map((n) => [n, lines(n)])) as Record<(typeof names)[number], Cmd[]>; } };

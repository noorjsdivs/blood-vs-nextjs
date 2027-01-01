/** The subtitles: one line under the picture. Every letter fades in softly when its word is spoken, and nothing moves. */
import { clamp, glide, useSeconds } from './motion';
import type { Caption } from './scene';
import { font } from './theme';

/** A letter needs this long to become clear. */
const SOFT = 0.42;
const ease = (x: number) => x * x * (3 - 2 * x);

/** The white of the letters leans a little to the ground: warm on blood, cool on the blue of Next.js. */
export function Captions({ lines, cool = false }: { lines: Caption[]; cool?: boolean }) {
  const now = useSeconds(), k = lines.findLastIndex((c) => now >= c.at - 0.1);
  if (k < 0) return null;
  return <>{[k - 1, k].map((i) => lines[i] && <Line key={i} line={lines[i]!} next={lines[i + 1]} now={now} tint={cool ? '#eaf5ff' : '#fff1ee'} glow={cool ? '40,130,210' : '255,60,48'} />)}</>;
}

function Line({ line, next, now, tint, glow }: { line: Caption; next?: Caption; now: number; tint: string; glow: string }) {
  const leaves = Math.min(line.to + 0.55, next ? next.at - 0.3 : 1e9), seen = 1 - glide(now, leaves, 0.22);
  if (seen <= 0) return null;
  const letters: { c: string; at: number }[] = [];
  line.t.forEach(([word, at], i) => {
    const after = line.t[i + 1]?.[1] ?? line.to, long = Math.min(Math.max(0.08, after - at), word.length * 0.055);
    [...word].forEach((c, j) => letters.push({ c, at: at - 0.08 + (long * j) / word.length }));
    if (i < line.t.length - 1) letters.push({ c: ' ', at: at - 0.08 + long });
  });
  const clear = letters.findIndex((l) => now < l.at + SOFT), first = clear < 0 ? letters.length : clear;
  const hidden = letters.findIndex((l) => now < l.at), last = hidden < 0 ? letters.length : hidden;
  return (
    <div data-caption style={{ position: 'absolute', left: 0, right: 0, top: 950, height: 84, lineHeight: '84px', textAlign: 'center', whiteSpace: 'pre', fontFamily: font.text, fontSize: 46, fontWeight: 600, letterSpacing: -0.4, fontKerning: 'none', color: tint, opacity: seen, textShadow: `0 2px 5px rgba(0,0,0,.9), 0 0 22px rgba(0,0,0,.75), 0 0 46px rgba(${glow},.5)` }}>
      <span>{letters.slice(0, first).map((l) => l.c).join('')}</span>
      {letters.slice(first, last).map((l, i) => <span key={first + i} style={{ opacity: ease(clamp((now - l.at) / SOFT)) }}>{l.c}</span>)}
      <span style={{ opacity: 0 }}>{letters.slice(last).map((l) => l.c).join('')}</span>
    </div>
  );
}

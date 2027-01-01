/** What the scenes are made of. Everything stands in the middle of its own room, above the subtitles. */
import { useContext, type CSSProperties, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { arrive, clamp, during, glide, mix, useSeconds } from './motion';
import { useScene, type Cue } from './scene';
import { Accent, accentOf, fill, FLOOR, Ground, Orbit, type GroundName } from './stage';
import { Badge } from './Lang';
import { color, font } from './theme';

/** A whole-screen scene: its ground, and its content in the middle of what the subtitles leave free. */
export function Room({ ground = 'ink', children, style }: { ground?: GroundName; children: ReactNode; style?: CSSProperties }) {
  return (
    <Accent.Provider value={accentOf(ground)}>
      <Ground name={ground} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: FLOOR, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', ...style }}>{children}</div>
    </Accent.Provider>
  );
}

/** Takes shape from light: it comes up from a little below, first blurred and bright, and then stays sharp. */
export function Rise({ at, until, far = 44, seconds = 0.9, side = 0, children, style }: { at: Cue; until?: Cue; far?: number; seconds?: number; side?: number; children: ReactNode; style?: CSSProperties }) {
  const now = useSeconds(), { said } = useScene();
  const up = arrive(now, said(at), seconds), stays = until === undefined ? 1 : 1 - glide(now, said(until), 0.45);
  const soft = (1 - up) * 14;
  return <div style={{ opacity: Math.min(1, up * 1.1) * stays, filter: soft > 0.15 ? `blur(${soft}px) brightness(${1 + (1 - up) * 1.1})` : undefined, transform: `translate(${(1 - up) * side}px, ${(1 - up) * far}px)`, ...style }}>{children}</div>;
}

/** Big words. Each one comes as it is said: `words` says at which cue each piece arrives. */
export function Big({ words, size = 130, until, style }: { words: (readonly [string, Cue, string?] | '\n')[]; size?: number; until?: Cue; style?: CSSProperties }) {
  const now = useSeconds(), { said } = useScene(), light = useContext(Accent);
  const gone = until === undefined ? 0 : glide(now, said(until), 0.4);
  const lines: (readonly [string, Cue, string?])[][] = [[]];
  for (const w of words) if (w === '\n') lines.push([]); else lines.at(-1)!.push(w);
  return (
    <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: size, lineHeight: 1.04, letterSpacing: size * -0.024, opacity: 1 - gone, whiteSpace: 'nowrap', textShadow: glow(light), ...style }}>
      {lines.map((l, k) => <div key={k}>{l.map(([text, at, tint], j) => <span key={j} style={{ display: 'inline-block', whiteSpace: 'pre', color: tint }}>{[...text].map((c, i) => { const up = arrive(now, said(at) + i * 0.022, 0.95), soft = (1 - up) * 20; return <span key={i} style={{ display: 'inline-block', opacity: up, filter: soft > 0.2 ? `blur(${soft}px)` : undefined, transform: `translateY(${(1 - up) * 0.2}em) scale(${1 + (1 - up) * 0.3})` }}>{c}</span>; })}{j < l.length - 1 ? ' ' : ''}</span>)}</div>)}
    </div>
  );
}

/** Large words stand out from a moving ground. */
export const glow = (light: string) => `0 4px 26px rgba(0,0,0,.6), 0 0 90px ${light}60`;
export const GLOW = glow('#ff362a');
/** Dark glass with a light that runs around its edge. `lit` 0 to 1 draws the eye to it. */
export function Plate({ children, style, lit = 0, tint = color.lime }: { children?: ReactNode; style?: CSSProperties; lit?: number; tint?: string }) {
  const now = useSeconds(), own = useContext(Accent), line = lit > 0.01 ? `color-mix(in srgb, ${tint} ${Math.round(lit * 100)}%, ${own})` : own, turn = (now * 46) % 360;
  return (
    <div style={{ position: 'relative', borderRadius: 24, boxSizing: 'border-box', background: own === color.next ? 'linear-gradient(155deg, rgba(16,32,50,.94), rgba(5,11,20,.95))' : 'linear-gradient(155deg, rgba(38,24,25,.94), rgba(13,8,9,.95))', boxShadow: `0 34px 80px rgba(0,0,0,.5), 0 0 ${30 + lit * 60}px color-mix(in srgb, ${line} ${Math.round(12 + lit * 34)}%, transparent)`, ...style }}>
      <Edge tint={line} turn={turn} strong={lit} radius={(style?.borderRadius as number) ?? 24} />
      {children}
    </div>
  );
}
/** The edge of a plate: a thin line, a light that runs along it, and a mark in each corner. */
export function Edge({ tint, turn = 0, strong = 0, radius = 24 }: { tint: string; turn?: number; strong?: number; radius?: number }) {
  const c = (n: number) => `color-mix(in srgb, ${tint} ${n}%, transparent)`, wide = 1.6 + strong * 2.2;
  return <div style={{ ...fill, borderRadius: radius, padding: wide, pointerEvents: 'none', background: `conic-gradient(from ${turn}deg, ${c(26 + strong * 74)}, ${c(100)} 16deg, ${c(26 + strong * 74)} 70deg, ${c(26 + strong * 74)} 180deg, ${c(85)} 196deg, ${c(26 + strong * 74)} 250deg)`, WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude' }} />;
}
export const center: CSSProperties = { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' };
export const row: CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center' };
export const display: CSSProperties = { fontFamily: font.display, fontWeight: 700, letterSpacing: '-.02em', lineHeight: 1.05 };

export function useLit(at: Cue, until?: Cue, seconds = 0.45) {
  const now = useSeconds(), { said, to } = useScene();
  return during(now, said(at), until === undefined ? to + 2 : said(until), seconds);
}

/* ---- The panel beside the editor ---- */

export type Tone = 'plain' | 'blood' | 'next' | 'lime' | 'amber' | 'pink';
const TONE: Record<Tone, string> = { plain: color.text, blood: color.blood, next: color.next, lime: color.lime, amber: color.amber, pink: color.pink };

export function Side({ title, children, gap = 18 }: { title: string; children?: ReactNode; gap?: number }) {
  const now = useSeconds(), { at } = useScene(), up = arrive(now, at + 0.25, 0.9);
  return (
    <div style={{ ...center, padding: '0 34px', gap: 32 }}>
      <div style={{ ...display, fontSize: 52, textWrap: 'balance', opacity: up, transform: `translateY(${(1 - up) * 24}px)` }}>{title}</div>
      {children && <div style={{ width: '100%', display: 'grid', justifyItems: 'center', gap }}>{children}</div>}
    </div>
  );
}

/** A line of the panel. It comes when it is named, and is framed while it is spoken about. */
export function Point({ at, until, icon: Picture, tone = 'plain', title, sub, mono }: { at: Cue; until?: Cue; icon: LucideIcon; tone?: Tone; title: string; sub?: ReactNode; mono?: boolean }) {
  const now = useSeconds(), { said, to } = useScene();
  const up = arrive(now, said(at), 0.8), lit = during(now, said(at) + 0.1, until === undefined ? to + 2 : said(until), 0.45), tint = TONE[tone];
  return (
    <div style={{ width: '100%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, padding: '17px 20px', borderRadius: 22, textAlign: 'left', background: 'rgba(0,0,0,.30)', boxShadow: `inset 0 0 0 ${1.5 + lit}px color-mix(in srgb, ${tint} ${Math.round(14 + lit * 66)}%, transparent)`, opacity: up, transform: `translateY(${(1 - up) * 24}px)` }}>
      <div style={{ width: 62, height: 62, flex: 'none', borderRadius: 18, display: 'grid', placeItems: 'center', background: `color-mix(in srgb, ${tint} 17%, transparent)`, color: tint }}><Picture size={33} strokeWidth={2.1} /></div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.5, lineHeight: 1.16 }}>{title}</div>
        {sub && <div style={{ marginTop: 5, fontSize: mono ? 20 : 22, lineHeight: 1.26, color: '#c9cdc0', fontFamily: mono ? font.mono : undefined, fontVariantLigatures: 'none' }}>{sub}</div>}
      </div>
    </div>
  );
}
export function Chip({ children, tone = 'lime', size = 28, style }: { children: ReactNode; tone?: Tone; size?: number; style?: CSSProperties }) {
  return <span style={{ display: 'inline-block', padding: '.38em .72em', borderRadius: size * 0.5, fontFamily: font.mono, fontVariantLigatures: 'none', fontSize: size, fontWeight: 700, lineHeight: 1.1, whiteSpace: 'nowrap', color: TONE[tone], background: `color-mix(in srgb, ${TONE[tone]} 15%, rgba(0,0,0,.3))`, boxShadow: `inset 0 0 0 1.5px color-mix(in srgb, ${TONE[tone]} 42%, transparent)`, ...style }}>{children}</span>;
}
/** The sentence to keep. */
export function Keep({ at, children }: { at: Cue; children: ReactNode }) {
  return <Rise at={at} far={24} style={{ width: '100%', boxSizing: 'border-box', padding: '22px 24px', borderRadius: 22, background: color.text, color: color.ink, fontSize: 28, fontWeight: 700, letterSpacing: -0.5, lineHeight: 1.24, textAlign: 'center', textWrap: 'balance' }}>{children}</Rise>;
}

/** What a scene opens with, before its first picture: a few of the spoken words, inside the turning rings. */
export function Opening({ words, from = 0, until, rings = 760, size = 124, y = 440 }: { words: (readonly [string, Cue, string?] | '\n')[]; from?: Cue; until: Cue; rings?: number; size?: number; y?: number }) {
  const now = useSeconds(), { said } = useScene(), shown = arrive(now, said(from), 1.1) * (1 - glide(now, said(until) - 0.4, 0.4));
  if (shown <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: shown }}>
      {rings > 0 && <Orbit size={rings} y={y} shown={shown * 0.5} />}
      <div style={{ position: 'absolute', left: 0, right: 0, top: y, transform: 'translateY(-50%)' }}><Big words={words} size={size} /></div>
    </div>
  );
}

/* ---- Pictures ---- */

export const SIZES = [4, 6, 9, 13, 16, 17, 14, 10, 7, 4];
/** The stock wall, as the stores draw it. `left(column, pair)` is 1 for a pair that is there and 0 for one that is sold. */
export function Wall({ width, left, lit, labels = true, box: high = 15 }: { width: number; left?: (column: number, pair: number) => number; lit?: (column: number) => number; labels?: boolean; box?: number }) {
  return (
    <div style={{ width, display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: width * 0.012, alignItems: 'end' }}>
      {SIZES.map((count, c) => {
        const on = lit?.(c) ?? 0;
        return (
          <div key={c}>
            <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: 3 }}>
              {Array.from({ length: count }, (_, p) => { const there = left?.(c, p) ?? 1; return <div key={p} style={{ height: high, position: 'relative', boxShadow: 'inset 0 0 0 1.5px #34382e' }}><div style={{ ...fill, opacity: there, transform: `translateY(${(1 - there) * -120}%)`, background: `linear-gradient(rgba(0,0,0,.22),rgba(0,0,0,.22)) top / 100% 34% no-repeat, color-mix(in srgb, ${color.lime} ${Math.round(on * 100)}%, ${color.bar})` }} /></div>; })}
            </div>
            {labels && <div style={{ ...display, marginTop: 10, fontSize: Math.max(16, width * 0.034), textAlign: 'center' }}>{38 + c}</div>}
          </div>
        );
      })}
    </div>
  );
}
export const Shoe = ({ name = 'switchback', width, style }: { name?: string; width: number; style?: CSSProperties }) => <img alt="" src={`/shoes/${name}.svg`} style={{ width, display: 'block', ...style }} />;

/** A number that grows to its value while it is said. */
export function Count({ from = 0, to, at, seconds = 1.1, digits = 0 }: { from?: number; to: number; at: Cue; seconds?: number; digits?: number }) {
  const now = useSeconds(), { said } = useScene(), v = mix(glide(now, said(at), seconds), from, to);
  return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}</span>;
}

/** A bar like an instrument: cut into small steps, with a light that runs along it. */
export function Beam({ width, grown, tint, bright = 0, height = 72 }: { width: number; grown: number; tint: string; bright?: number; height?: number }) {
  const now = useSeconds(), run = ((now * 0.42) % 1.6) * 100 - 30;
  return (
    <div style={{ width, height, flex: 'none', position: 'relative', clipPath: `inset(-60px ${(1 - grown) * 100}% -60px -60px)` }}>
      <div style={{ ...fill, borderRadius: 8, overflow: 'hidden', background: `linear-gradient(color-mix(in srgb, ${tint} 82%, #fff), ${tint} 42%, color-mix(in srgb, ${tint} 78%, #000))`, boxShadow: `0 0 ${26 + bright * 34}px color-mix(in srgb, ${tint} ${38 + bright * 30}%, transparent)` }}>
        <div style={{ ...fill, background: 'repeating-linear-gradient(90deg, transparent 0 15px, rgba(0,0,0,.2) 15px 18px)' }} />
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${run}%`, width: 190, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.42), transparent)' }} />
      </div>
    </div>
  );
}

/** Two bars, one under the other. The better one is lime at the end, and only when it is known. */
export function Bars({ rows, unit, width = 1300, most, win, winAt, digits = 0, name = 236 }: { rows: { name: string; value: number; at: Cue; tint: string }[]; unit: string; width?: number; most?: number; win?: number; winAt?: Cue; digits?: number; name?: number }) {
  const now = useSeconds(), { said } = useScene(), top = most ?? Math.max(...rows.map((r) => r.value)), won = winAt === undefined ? 0 : glide(now, said(winAt), 0.5);
  return (
    <div style={{ width, display: 'grid', gap: 22 }}>
      {rows.map((r, k) => {
        const g = glide(now, said(r.at), 1), room = width - name - 300;
        return (
          <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: 24, height: 84 }}>
            <div style={{ width: name, flex: 'none' }}>{['Blood', 'Next.js', 'Rust'].includes(r.name) ? <Badge kind={r.name === 'Blood' ? 'blood' : r.name === 'Rust' ? 'rust' : 'next'} width={name} height={76} size={42}>{r.name}</Badge> : <div style={{ ...display, fontSize: 46, textAlign: 'right', color: r.tint }}>{r.name}</div>}</div>
            <Beam width={Math.max(5, room * (r.value / top))} grown={g} tint={k === win ? `color-mix(in srgb, ${color.lime} ${Math.round(won * 100)}%, ${r.tint})` : r.tint} bright={k === win ? won : 0} />
            <div style={{ ...display, fontSize: 58, whiteSpace: 'nowrap', opacity: clamp(g * 2), transform: `translateX(${(g - 1) * room * (r.value / top)}px)` }}><Count to={r.value} at={r.at} digits={digits} /> <span style={{ fontSize: 34, color: color.muted }}>{unit}</span></div>
          </div>
        );
      })}
    </div>
  );
}

export function Tick({ size, stroke = color.ink, width = 3.2 }: { size: number; stroke?: string; width?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={width}><path d="M4.5 12.5l5 5 10-11" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
/** The channel's mark: three dark squares and a red one. */
export function ChannelMark({ size, dark = '#171717' }: { size: number; dark?: string }) {
  const q = (x: number, y: number, f: string) => <rect x={x} y={y} width={75} height={75} rx={7} fill={f} />;
  return <svg width={size} height={size} viewBox="0 0 160 160">{q(0, 0, dark)}{q(85, 0, dark)}{q(0, 85, dark)}{q(85, 85, '#df2127')}</svg>;
}
/** Simple Icons, in any color. */
export const Logo = ({ path, size, fill: tint }: { path: string; size: number; fill: string }) => <svg width={size} height={size} viewBox="0 0 24 24" fill={tint}><path d={path} /></svg>;
/** A large drop of real blood, with light in it. */
export const WetDrop = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ overflow: 'visible', filter: 'drop-shadow(0 18px 40px rgba(0,0,0,.55)) drop-shadow(0 0 46px rgba(255,40,30,.55))' }}>
    <defs><radialGradient id="wet" cx="38%" cy="72%" r="68%"><stop offset="0" stopColor="#ff5a4b" /><stop offset=".38" stopColor="#d3121a" /><stop offset=".8" stopColor="#7c0410" /><stop offset="1" stopColor="#4a0109" /></radialGradient><linearGradient id="wet-rim" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#ffd2ca" /><stop offset=".45" stopColor="#ff5a4b" stopOpacity=".3" /><stop offset="1" stopColor="#ff9a8c" /></linearGradient></defs>
    <path d="M12 1.8c3.6 4.9 7 8.7 7 12.9a7 7 0 0 1-14 0c0-4.2 3.4-8 7-12.9z" fill="url(#wet)" stroke="url(#wet-rim)" strokeWidth={0.22} />
    <path d="M7.1 14.300c.1-2 1.200-3.900 2.700-6" fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={0.75} strokeLinecap="round" /><ellipse cx={8} cy={16.900} rx={0.6} ry={0.9} fill="#fff" opacity={0.6} transform="rotate(-24 8 16.900)" />
  </svg>
);
/** A drop of blood: the mark this film gives to Blood, because the language has no logo here. */
export const Drop = ({ size, tint = color.blood }: { size: number; tint?: string }) => <svg width={size} height={size} viewBox="0 0 24 24" fill={tint}><path d="M12 1.8c3.6 4.9 7 8.7 7 12.9a7 7 0 0 1-14 0c0-4.200 3.400-8 7-12.900z" /></svg>;
export const Mouse = ({ x, y, press = 1, shown = 1 }: { x: number; y: number; press?: number; shown?: number }) => {
  const spread = 1 - (1 - press) ** 3, down = press < 1 ? Math.sin(Math.PI * Math.min(1, press * 2)) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: shown }}>
      {press < 1 && <div style={{ position: 'absolute', left: -60, top: -60, width: 120, height: 120, borderRadius: '50%', background: 'rgba(200,255,61,.28)', boxShadow: `inset 0 0 0 4px ${color.lime}`, transform: `scale(${mix(spread, 0.15, 1)})`, opacity: 1 - spread }} />}
      <svg width={42} height={50} viewBox="0 0 23 27" style={{ position: 'absolute', left: -4, top: -3, transformOrigin: '4px 3px', transform: `scale(${1 - down * 0.14})`, filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.5))' }}><path d="M2 1.600v19.200l4.900-4.400 3.100 7.300 3.700-1.600-3.100-7.100 6.600-.5z" fill="#0b0c0a" stroke="#fff" strokeWidth={1.7} strokeLinejoin="round" /></svg>
    </div>
  );
};

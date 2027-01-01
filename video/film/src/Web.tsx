/** Real web pages that fill the screen: a camera moves over them, and the words that matter come to the middle. */
import type { CSSProperties, ReactNode } from 'react';
import { arrive, clamp, during, glide, mix, useSeconds } from './motion';
import { useScene, type Cue } from './scene';
import { Accent, accentOf, fill, Ground, Turn, TURN, type Enter, type GroundName } from './stage';
import { color, font } from './theme';
import type { Box } from './takes';

type Place = { box: Box; lines: Box[]; card?: true | number };
/** What `tools/pages.mjs` photographed: pages of 1440 points, and where the words are in them. */
export const pages: Record<string, { url: string; height: number; dark?: boolean; boxes: Record<string, Place> }> = {};
/** Short films of a page, 30 pictures a second. */
export const films: Record<string, { url: string; frames: number }> = {};
/** What can be heard, and when. `tools/noises.mjs` collects it for the sound. */
export const noises: Record<string, ['air' | 'lift' | 'pen' | 'click', number]> = {};
export const noise = (kind: 'air' | 'lift' | 'pen' | 'click', at: number) => { noises[`${kind}${at.toFixed(2)}`] = [kind, at]; };

const page = (name: string) => { const p = pages[name]; if (!p) throw new Error(`No picture of the page "${name}"`); return p; };
const place = (name: string, key: string) => { const b = page(name).boxes[key]; if (!b) throw new Error(`The page "${name}" has no box "${key}": ${Object.keys(page(name).boxes)}`); return b; };
const short = (url: string) => url.replace(/^https:\/\/(www\.)?/, '').replace(/#.*$/, '').replace(/\/$/, '');

/** The line on top of a page, with its address. */
export function Address({ url, height = 64, size = 26 }: { url: string; height?: number; size?: number }) {
  const dot = height * 0.22;
  return (
    <div style={{ height, background: '#1b1d17', display: 'flex', alignItems: 'center', gap: dot * 0.7, padding: `0 ${height * 0.42}px`, position: 'relative' }}>
      {['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} style={{ width: dot, height: dot, borderRadius: dot, background: c }} />)}
      <span style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', height: height * 0.66, lineHeight: `${height * 0.64}px`, padding: `0 ${height * 0.6}px`, minWidth: '38%', textAlign: 'center', boxSizing: 'border-box', borderRadius: height, background: '#2d3027', color: color.text, fontFamily: font.text, fontSize: size, fontWeight: 600, whiteSpace: 'nowrap' }}>{short(url)}</span>
    </div>
  );
}

/** A soft color behind the words that matter. It fades in, and the words stay where they are. */
function Shine({ lines, at, dark, dx = 0, dy = 0 }: { lines: Box[]; at: number; dark?: boolean; dx?: number; dy?: number }) {
  const now = useSeconds(), g = glide(now, at, 0.7);
  return g <= 0 ? null : <>{lines.map(([x, y, w, h], k) => <div key={k} style={{ position: 'absolute', left: x - 4 - dx, top: y - 1 - dy, width: w + 8, height: h + 2, borderRadius: 5, background: dark ? 'rgba(255,62,50,.62)' : 'rgba(255,96,80,.5)', mixBlendMode: dark ? 'screen' : 'multiply', opacity: g }} />)}</>;
}

/** Where the camera goes: a place of the page that comes to the middle, and how close. Without `to`, the whole width. */
export type Look = { at: Cue; to?: string | readonly [number, number]; close?: number; seconds?: number };
/** A part of the page that is spoken about. It stays in its place: the camera goes to it, and the rest becomes dark.
 * `size` is how close the camera may go, `y` where its middle stands, and `pen` when its words get a color behind them. */
export type Lift = { from: Cue; to: Cue; box: string; size?: number; y?: number; pen?: Cue };
/** The window a page stands in. The subtitles have the ground under it for themselves. */
export const SHEET = { x: 60, y: 34, width: 1800, height: 884, bar: 54 } as const;
const STEP = 1.05;

export function Web({ name, looks = [], lifts = [], pens = [], back, ground = 'blood', children }: {
  name: string; looks?: Look[]; lifts?: Lift[]; pens?: { at: Cue; box: string }[]; /** From when the page itself steps back, for what stands over it. */ back?: Cue; ground?: GroundName; children?: ReactNode;
}) {
  const now = useSeconds(), { said } = useScene(), p = page(name), full = SHEET.width / 1440, high = SHEET.height - SHEET.bar;
  let s: number = full, x = 720, y = 0, mid = high / 2;
  looks.forEach((l, k) => {
    const b = typeof l.to === 'string' ? place(name, l.to).box : undefined, [tx, ty] = b ? [b[0] + b[2] / 2, b[1] + b[3] / 2] : (l.to as readonly [number, number]) ?? [720, 0], g = k || said(l.at) > 0.1 ? glide(now, said(l.at), l.seconds ?? 1.3) : 1;
    s = mix(g, s, full * (l.close ?? 1)); x = mix(g, x, tx); y = mix(g, y, ty);
  });
  for (const l of lifts) {
    const [bx, by, bw, bh] = place(name, l.box).box, g = during(now, said(l.from) - 0.25, said(l.to) + 9, 1.25);
    s = mix(g, s, Math.max(full, Math.min(l.size ?? 2.5, 2.5, 1600 / bw, 700 / bh))); x = mix(g, x, bx + bw / 2); y = mix(g, y, by + bh / 2); mid = mix(g, mid, (l.y ?? 450) - SHEET.y - SHEET.bar);
  }
  const half = SHEET.width / 2 / s, left = Math.min(1440 - half, Math.max(half, x)) - half, top = Math.min(Math.max(0, p.height - high / s), Math.max(0, y - mid / s));
  const away = back === undefined ? 0 : glide(now, said(back), STEP), dark = Math.max(away, ...lifts.map((l) => during(now, said(l.from), said(l.to), STEP)), 0);
  const scan = clamp((now - said(0) - 0.1) / 1.5);
  return (
    <Accent.Provider value={accentOf(ground)}>
      <Ground name={ground} />
      <div style={{ position: 'absolute', left: SHEET.x, top: SHEET.y, width: SHEET.width, height: SHEET.height, borderRadius: 22, overflow: 'hidden', background: p.dark ? '#0b0c0a' : '#fff', boxShadow: `0 0 0 1.5px ${accentOf(ground)}88, 0 0 70px ${accentOf(ground)}38, 0 40px 100px rgba(0,0,0,.6)` }}>
        <Address url={p.url} height={SHEET.bar} size={23} />
        <div style={{ position: 'relative', height: high, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', width: 1440, height: p.height, transformOrigin: '0 0', transform: `scale(${s}) translate(${-left}px, ${-top}px)` }}>
            <img alt="" src={`/pages/${name}.jpg`} style={{ width: 1440, height: p.height, display: 'block' }} />
            {pens.map((q) => <Shine key={q.box} lines={place(name, q.box).lines} at={said(q.at)} dark={p.dark} />)}
            {dark > 0 && <div style={{ ...fill, background: '#0d0204', opacity: dark * mix(away, 0.72, 0.84) }} />}
            {lifts.map((l) => {
              const from = said(l.from), up = during(now, from, said(l.to), STEP), { box: [bx, by, bw, bh], lines } = place(name, l.box);
              if (up <= 0) return null;
              noise('lift', from);
              const room = 6;
              return (
                <div key={l.box} style={{ position: 'absolute', left: bx - room, top: by - room, width: bw + room * 2, height: bh + room * 2, overflow: 'hidden', borderRadius: 9, opacity: clamp(up * 1.6) }}>
                  <img alt="" src={`/pages/${name}.jpg`} style={{ position: 'absolute', left: room - bx, top: room - by, width: 1440, height: p.height }} />
                  <img alt="" src={`/pages/${name}-${l.box}.jpg`} style={{ position: 'absolute', left: room, top: room, width: bw, height: bh }} />
                  {l.pen !== undefined && <Shine lines={lines} at={said(l.pen)} dark={p.dark} dx={bx - room} dy={by - room} />}
                </div>
              );
            })}
          </div>
          {scan < 1 && scan > 0 && <div style={{ position: 'absolute', left: 0, right: 0, height: 190, top: mix(scan, -190, high), background: `linear-gradient(transparent, ${accentOf(ground)}30)`, borderBottom: `2px solid ${accentOf(ground)}`, opacity: Math.sin(Math.PI * scan) * 0.8 }} />}
        </div>
      </div>
      {children}
    </Accent.Provider>
  );
}

/** A picture that slides in over the one before it, inside one scene. */
export function Over({ from, until, enter = 'up', leave, children }: { from?: Cue; until?: Cue; enter?: Enter; leave?: Enter; children: ReactNode }) {
  const { said, to } = useScene(), now = useSeconds(), a = from === undefined ? -9 : said(from) - 0.45, b = until === undefined ? to + 9 : said(until) - 0.45;
  if (from !== undefined && now > a && enter !== 'fade') noise('air', a);
  return <Turn from={a} to={b} enter={from === undefined ? 'none' : enter} leave={until === undefined ? 'none' : leave ?? enter}>{children}</Turn>;
}

export const SHADOW = '0 0 0 1.5px rgba(255,120,106,.5), 0 0 60px rgba(255,64,52,.24), 0 50px 120px rgba(0,0,0,.6)';
/** A page in a window of its own, to stand in a room with others. `y` is how far it is scrolled, `close` how near it is. */
export function Pane({ name, y = 0, x = 720, close = 1, width, height, style, children }: { name: string; y?: number; x?: number; close?: number; width: number; height: number; style?: CSSProperties; children?: ReactNode }) {
  const p = page(name), s = (width / 1440) * close, half = width / 2 / s, left = Math.min(1440 - half, Math.max(half, x)) - half, bar = Math.round(width * 0.04);
  return (
    <div style={{ width, height, borderRadius: 20, overflow: 'hidden', background: p.dark ? '#0b0c0a' : '#fff', boxShadow: SHADOW, ...style }}>
      <Address url={p.url} height={bar} size={bar * 0.44} />
      <div style={{ position: 'relative', height: height - bar, overflow: 'hidden' }}><img alt="" src={`/pages/${name}.jpg`} style={{ position: 'absolute', width: 1440, height: p.height, transformOrigin: '0 0', transform: `scale(${s}) translate(${-left}px, ${-y}px)` }} />{children}</div>
    </div>
  );
}
/** A film of a page in a window. `since` is the second of the film's first picture. */
export function Filmed({ name, since, width, height, style }: { name: string; since: number; width: number; height: number; style?: CSSProperties }) {
  const now = useSeconds(), f = films[name], bar = Math.round(width * 0.04);
  if (!f) throw new Error(`No film "${name}"`);
  const n = Math.min(f.frames, Math.max(1, Math.floor((now - since) * 30) + 1));
  return (
    <div style={{ width, height, borderRadius: 20, overflow: 'hidden', background: '#0b0c0a', boxShadow: SHADOW, ...style }}>
      <Address url={f.url} height={bar} size={bar * 0.44} />
      <img alt="" src={`/pages/${name}/${String(n).padStart(4, '0')}.jpg`} style={{ width, height: (width * 9) / 16, display: 'block' }} />
    </div>
  );
}
/** Windows on a ring: one stands in front, its neighbours look in from the sides. `turn` 0, 1, 2 … is the one in front. */
export function Ring({ turn, width, top, children }: { turn: number; width: number; top: number; children: ReactNode[] }) {
  return (
    <div style={{ ...fill, perspective: 2400, perspectiveOrigin: '50% 42%' }}>
      {children.map((c, k) => { const d = k - turn, a = Math.abs(d); return a > 1.9 ? null : <div key={k} style={{ position: 'absolute', left: 960 - width / 2, top, width, zIndex: a < 0.5 ? 2 : 1, opacity: clamp(2.2 - a), transform: `translateX(${d * width * 0.97}px) translateZ(${-a * 260}px) rotateY(${-d * 24}deg)` }}>{c}<div style={{ ...fill, borderRadius: 20, background: '#000', opacity: clamp(a) * 0.45 }} /></div>; })}
    </div>
  );
}
/** A window that comes up from below and stands a little turned. */
export function Stand({ at, lean = 0, left, top, children, lit = 1 }: { at: Cue; lean?: number; left: number; top: number; children: ReactNode; lit?: number }) {
  const now = useSeconds(), { said } = useScene(), up = arrive(now, said(at), 1.1);
  return <div style={{ position: 'absolute', left, top, opacity: clamp(up * 1.3) * mix(lit, 0.45, 1), transform: `translateY(${(1 - up) * 190}px) rotateY(${lean}deg) rotateX(${(1 - up) * 14}deg)` }}>{children}</div>;
}
export const SLIDE = TURN;

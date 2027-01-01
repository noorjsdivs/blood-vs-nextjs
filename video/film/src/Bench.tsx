/** The editor on the left with the real code, the terminal when something runs, and the meaning of both on the right. */
import { useLayoutEffect, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import { clamp, during, glide, mix, useSeconds } from './motion';
import { Docs } from './Docs';
import { MacTerm, Prompt } from './draw';
import { Edge } from './kit';
import { cue, SceneContext, useScene, type Cue, type Row, type SceneSpec, type Spec } from './scene';
import { Accent, accentOf, fill, Ground } from './stage';
import { Still } from './Take';
import { box as boxOf, take, type Box } from './takes';
import { color } from './theme';
import { Address } from './Web';

/** The window of VS Code, as `tools/code.ts` photographed it. Beside it: the browser, and what the code means. */
export const EDITOR = { x: 32, y: 32, width: 1200, height: 890 } as const;
export const PANEL = { x: 1256, y: 32, width: 632, height: 890 } as const;
const LINE = 30, LETTER = 10.837, GROUND = '#17141f', BROWSER = 396;
type Photo = { k: number; chunks: number; end: number; /** For each line of the file, where its rows stand and how wide they are. */ lines: [number, number][][]; area: [number, number, number, number]; text: number };
/** The photographs of each part's files. */
export const photos: Record<string, { chunk: number; files: Record<string, Photo> }> = {};
const photo = (spec: Spec, file: string) => { const p = photos[spec.id]?.files[file]; if (!p) throw new Error(`Part ${spec.id} has no photograph of ${file}: run tools/code.ts ${spec.id}`); return p; };

/** `from` is a piece of the first line that is shown. `to` only says which line must still be visible. */
export type Open = { file: string; from?: string; at?: Cue };
/** Lights the lines from the one with `a` to the one with `b`, or only the first. */
export type Lit = { a: string; b?: string; at: Cue; until?: Cue; file?: string };
export type Out = { text: string; at: Cue; lit?: Cue; color?: string };
export type Cmd = { cmd: string; at?: Cue } | Out;
/** The documentation takes the whole screen for a moment. */
export type Cut = { shot: string; at: Cue; until: Cue };
/** What stands in the browser beside the code: a moment of a real recording, later another one, and the places that are spoken about. */
export type Page = { name: string; frame: string; crop?: Box; then?: { frame: string; at: Cue; name?: string }; marks?: { box: string | Box; at: Cue; until?: Cue }[] };
type Both = { side: ComponentType; cut?: Cut; /** `null` when nothing can be seen in the browser yet. */ page?: Page | null };
export type Shot = ({ kind: 'code'; open: Open[]; lit?: Lit[] } | { kind: 'cmd'; where: string; lines: Cmd[] }) & Both;
/** What the browser shows in each part, when a scene doesn't say it itself. */
const SHOWS: Record<string, Page> = {
  '03': { name: 'home-blood', frame: 'home' }, '04': { name: 'wall-blood', frame: 'open' }, '05': { name: 'buy-blood', frame: 'pick' }, '06': { name: 'two-blood-left', frame: 'after', crop: [0, 0, 704, 396] }, '07': { name: 'record-blood', frame: 'top' }, '08': { name: 'reload-blood', frame: 'ready' },
  '10': { name: 'home-next', frame: 'home' }, '11': { name: 'wall-next', frame: 'open' }, '12': { name: 'buy-next', frame: 'pick' }, '13': { name: 'two-next-left', frame: 'after', crop: [0, 0, 704, 396] }, '14': { name: 'record-next', frame: 'top' },
};

export const find = (rows: Row[] | undefined, piece: string, file = '', from = 0) => {
  const k = rows?.findIndex((r, i) => i >= from && r.t.map(([t]) => t).join('').includes(piece)) ?? -1;
  if (k < 0) throw new Error(`${file} has no line with "${piece}"`);
  return k;
};

/** `top` is how far the code is scrolled, in points. `typed` holds lines of the file, counted from 0. */
type View = { file: string; at: number; top: number; typed: Map<number, [number, number]>; scene: number };
/** Where each file stands at each moment, and when its new lines are typed. A line is typed once in a chapter. */
export function layout(spec: Spec, shots: (Shot | null)[]) {
  const views: View[] = [], seen = new Map<string, Set<number>>();
  shots.forEach((shot, i) => {
    if (shot?.kind !== 'code') return;
    const scene = spec.scenes[i]!;
    // Every file that is opened, and every place that is spoken about: the editor scrolls there when it can't be seen.
    const stops: { file: string; at: number; top: number }[] = [];
    const wants = [
      ...shot.open.map((o, k) => ({ file: o.file, at: k === 0 && o.at === undefined ? scene.at : cue(scene, o.at ?? 0), from: o.from, a: '', b: undefined as string | undefined, lit: false })),
      ...(shot.lit ?? []).map((l) => ({ file: l.file ?? shot.open[0]!.file, at: cue(scene, l.at) - 0.45, from: undefined, a: l.a, b: l.b, lit: true })),
    ].sort((x, y) => x.at - y.at || Number(x.lit) - Number(y.lit));
    for (const w of wants) {
      const rows = spec.files[w.file];
      if (!rows) throw new Error(`Part ${spec.id} has no file ${w.file}`);
      const p = photo(spec, w.file), high = p.area[3] - 12, y = (n: number) => p.lines[n]![0]![0], fit = (v: number) => Math.max(0, Math.min(p.end - high, v));
      if (!w.lit) { stops.push({ file: w.file, at: w.at, top: fit(w.from ? y(rows[find(rows, w.from, w.file)]!.n - 1) - LINE : 0) }); continue; }
      const k = stops.findLastIndex((t) => t.file === w.file), now = stops[k];
      if (!now) continue;
      const first = find(rows, w.a, w.file), a = rows[first]!.n - 1, b = w.b ? rows[find(rows, w.b, w.file, first)]!.n - 1 : a, up = y(a), down = p.lines[b]!.at(-1)![0] + LINE;
      if (up >= now.top && down <= now.top + high) continue;
      const top = fit(down - up > high - 3 * LINE ? up - LINE : up >= now.top && down - now.top < high * 1.5 ? down - high + 2 * LINE : up - (high - (down - up)) / 3);
      if (k === stops.length - 1 && w.at - now.at < 0.95) now.top = top; else if (k === stops.length - 1) stops.push({ file: w.file, at: w.at, top });
    }
    stops.forEach(({ file, at, top }, k) => {
      const rows = spec.files[file]!, p = photo(spec, file), high = p.area[3] - 12, y = (n: number) => p.lines[n]![0]![0], end = stops[k + 1]?.at ?? scene.to;
      const done = seen.get(file) ?? new Set<number>();
      seen.set(file, done);
      const fresh = [...new Set(rows.flatMap((r) => (r.fresh ? [r.n - 1] : [])))].filter((n) => y(n) >= top - 1 && y(n) < top + high && !done.has(n));
      const long = Math.min(3.4, 0.16 * fresh.length, (end - at) * 0.42), typed = new Map<number, [number, number]>();
      fresh.forEach((n, j) => { const from = at + 0.55 + (long * j) / fresh.length; typed.set(n, [from, Math.max(0.16, (long / fresh.length) * 1.5)]); });
      p.lines.forEach((_, n) => { if (y(n) < top + high) done.add(n); });
      views.push({ file, at, top, typed, scene: i });
    });
  });
  return views;
}

export function Bench({ spec, shots, first, last, views }: { spec: Spec; shots: (Shot | null)[]; first: number; last: number; views: View[] }) {
  const now = useSeconds(), ground = spec.side ?? 'ink', accent = accentOf(ground);
  let i = first;
  while (i < last && now >= spec.scenes[i + 1]!.at) i++;
  const scene = spec.scenes[i]!, shot = shots[i]!, Beside = shot.side;
  const here = views.filter((v) => v.scene >= first && v.scene <= last), open = here.findLastIndex((v) => v.at <= now + 0.001);
  const view = here[open] ?? here[0], before = here[open - 1], fading = before && view && before.file !== view.file;
  const ending = i < last ? 1 - glide(now, scene.to - 0.36, 0.36) : 1, coming = scene.at <= spec.scenes[first]!.at ? 1 : glide(now, scene.at, 0.35);
  const pageOf = (k: number) => { const s = shots[k]; return s ? (s.page === undefined ? SHOWS[spec.id] ?? null : s.page) : null; };
  // The browser stays where it is while two scenes in a row have one.
  const has = pageOf(i) ? 1 : 0, had = i > first && pageOf(i - 1) ? 1 : 0, shown = i > first ? mix(glide(now, scene.at, 0.6), had, has) : has, top = (BROWSER + 20) * shown;
  const started = shots.findIndex((s) => s?.kind === 'cmd'), ready = started < 0 ? 0 : cue(spec.scenes[started]!, (shots[started] as Extract<Shot, { kind: 'cmd' }>).lines.at(-1)!.at ?? 0.9 + (shots[started] as Extract<Shot, { kind: 'cmd' }>).lines.length * 0.3);
  const shadow = `0 0 0 1.5px ${accent}66, 0 0 60px ${accent}26, 0 40px 90px rgba(0,0,0,.55)`;
  return (
    <Accent.Provider value={accent}>
      <Ground name={ground} />
      {view && <div style={{ position: 'absolute', left: EDITOR.x, top: EDITOR.y, width: EDITOR.width, height: EDITOR.height, borderRadius: 18, overflow: 'hidden', background: GROUND, boxShadow: shadow }}>
        {fading && now < view.at + 0.45 && <Code spec={spec} view={before} views={here} shot={shots[before.scene]!} scene={spec.scenes[before.scene]!} />}
        <div style={{ ...fill, opacity: fading ? glide(now, view.at, 0.4) : 1 }}><Code spec={spec} view={view} views={here} shot={shot.kind === 'code' ? shot : shots[view.scene]!} scene={shot.kind === 'code' ? scene : spec.scenes[view.scene]!} calm={shot.kind === 'cmd' ? glide(now, scene.at, 0.5) : 0} /></div>
        {['#ff5f57', '#febc2e', '#28c840'].map((c, k) => <span key={c} style={{ position: 'absolute', left: 16 + k * 21, top: 11, width: 13, height: 13, borderRadius: 7, background: c }} />)}
      </div>}
      {shots.slice(first, last + 1).map((s, k) => {
        const own = spec.scenes[first + k]!;
        if (s?.kind !== 'cmd' || now < own.at - 0.1 || now > own.to + 0.7) return null;
        return <SceneContext.Provider key={k} value={own}><Terminal shot={s} full={!view} leaves={first + k < last && shots[first + k + 1]?.kind === 'code' ? own.to : undefined} /></SceneContext.Provider>;
      })}
      {shown > 0 && <SceneContext.Provider value={has ? scene : spec.scenes[i - 1]!}><Shop page={(has ? pageOf(i) : pageOf(i - 1))!} side={spec.side ?? 'blood'} shown={shown} runs={has && shot.kind === 'cmd' ? cue(scene, shot.lines.at(-1)!.at ?? 0.9 + shot.lines.length * 0.3) : undefined} goal={now < ready} shadow={shadow} /></SceneContext.Provider>}
      <div style={{ position: 'absolute', left: PANEL.x, top: PANEL.y + top, width: PANEL.width, height: PANEL.height - top, borderRadius: 22, background: spec.side === 'next' ? 'linear-gradient(160deg, rgba(14,40,64,.94), rgba(4,14,26,.95))' : 'linear-gradient(160deg, rgba(62,12,18,.94), rgba(22,4,7,.95))', boxShadow: shadow }}>
        <Edge tint={accent} turn={(now * 46) % 360} radius={22} />
        <SceneContext.Provider value={scene}>
          <div key={i} style={{ ...fill, opacity: ending * coming }}><Fit width={PANEL.width} height={PANEL.height - (has ? BROWSER + 20 : 0)}><Beside /></Fit></div>
        </SceneContext.Provider>
      </div>
      {shots.slice(first, last + 1).map((s, k) => {
        const own = spec.scenes[first + k]!;
        if (!s?.cut) return null;
        const from = cue(own, s.cut.at), until = cue(own, s.cut.until), seen = during(now, from, until, 0.55);
        if (seen <= 0) return null;
        return <SceneContext.Provider key={k} value={{ ...own, at: from }}><div style={{ ...fill, opacity: seen }}><Docs steps={[{ shot: s.cut.shot }]} ground={ground} /></div></SceneContext.Provider>;
      })}
    </Accent.Provider>
  );
}
/** Makes what stands in it as large as the room allows, and never larger than the room. */
function Fit({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), [size, set] = useState(1), own = 542;
  useLayoutEffect(() => { const h = box.current!.offsetHeight, next = Math.min(width / own, (height - 36) / h); if (Math.abs(next - size) > 0.004) set(next); });
  return <div style={{ ...fill, display: 'grid', placeItems: 'center' }}><div ref={box} style={{ width: own, flex: 'none', transform: `scale(${size})`, margin: '-400px' }}>{children}</div></div>;
}

/** The store in a browser, beside its code. After a command it opens when the server runs. */
function Shop({ page, side, shown, runs, goal, shadow }: { page: Page; /** The server of this part hasn't started yet. */ goal: boolean; side: 'blood' | 'next'; shown: number; runs?: number; shadow: string }) {
  const now = useSeconds(), { said, to } = useScene(), w = PANEL.width, bar = 38, later = page.then ? glide(now, said(page.then.at), 0.5) : 0, open = runs === undefined ? 1 : glide(now, runs + 0.2, 0.6);
  const t = take(page.name), [cx, cy, cw] = page.crop ?? [0, 0, t.width, t.height], s = w / cw, marks = (page.marks ?? []).map((m) => ({ b: typeof m.box === 'string' ? boxOf(page.name, m.box) : m.box, on: during(now, said(m.at), m.until === undefined ? to + 1 : said(m.until), 0.45) }));
  return (
    <div style={{ position: 'absolute', left: PANEL.x, top: PANEL.y, width: w, height: BROWSER, borderRadius: 18, overflow: 'hidden', background: color.ink, boxShadow: shadow, opacity: shown, transform: `translateY(${(1 - shown) * -50}px)` }}>
      <Address url={goal ? 'What we are building' : `127.0.0.1:${side === 'blood' ? 4101 : 4201}`} height={bar} size={17} />
      <div style={{ position: 'relative', height: BROWSER - bar, overflow: 'hidden', opacity: mix(open, 0.22, 1) }}>
        <Still name={page.name} frame={page.frame} box={page.crop} width={w} style={{ borderRadius: 0, boxShadow: 'none' }} />
        {later > 0 && <div style={{ ...fill, opacity: later }}><Still name={page.then!.name ?? page.name} frame={page.then!.frame} box={page.crop} width={w} style={{ borderRadius: 0, boxShadow: 'none' }} /></div>}
        {marks.map(({ b: [x, y, bw, bh], on }, k) => on > 0 && <div key={k} style={{ position: 'absolute', left: (x - cx) * s, top: (y - cy) * s, width: bw * s, height: bh * s, borderRadius: 8, opacity: on, boxShadow: `0 0 0 2000px rgba(8,2,4,.66), inset 0 0 0 2.5px ${color[side]}, 0 0 26px ${color[side]}` }} />)}
      </div>
    </div>
  );
}

/** A file in the editor. New lines are typed, and while a place is spoken about, everything else steps back. */
function Code({ spec, view, views, shot, scene, calm = 0 }: { spec: Spec; view: View; views: View[]; shot: Shot; scene: SceneSpec; calm?: number }) {
  const now = useSeconds(), rows = spec.files[view.file]!, p = photo(spec, view.file), [ax, ay, aw, ah] = p.area, { chunk } = photos[spec.id]!, tint = spec.side === 'next' ? '52,120,190' : '190,32,40', edge = spec.side === 'next' ? color.next : color.blood;
  const same = views.filter((v) => v.file === view.file && v.at <= now + 0.001), past = same.at(-2);
  const top = past ? mix(glide(now, view.at, 0.85), past.top, view.top) : view.top;
  const typed = new Map(views.filter((v) => v.file === view.file).flatMap((v) => [...v.typed]));
  const lits = (shot.kind === 'code' ? shot.lit ?? [] : []).filter((l) => (l.file ?? (shot.kind === 'code' ? shot.open[0]!.file : '')) === view.file).map((l) => {
    const a = find(rows, l.a, view.file), b = l.b ? find(rows, l.b, view.file, a) : a;
    return { a: rows[a]!.n - 1, b: rows[b]!.n - 1, on: during(now, cue(scene, l.at), l.until === undefined ? scene.to + 0.1 : cue(scene, l.until), 0.4) };
  });
  const any = Math.max(0, ...lits.map((l) => { const up = p.lines[l.a]![0]![0], down = p.lines[l.b]!.at(-1)![0] + LINE; return down > top && up < top + ah ? l.on : 0; }));
  let caret: [number, number] | null = null;
  const over: ReactNode[] = [], box = (key: string, x: number, y: number, w: number, h: number, style: CSSProperties) => over.push(<div key={key} style={{ position: 'absolute', left: x, top: y - top, width: w, height: h, ...style }} />);
  p.lines.forEach((parts, n) => {
    const y = parts[0]![0], h = parts.length * LINE;
    if (y + h < top - LINE || y > top + ah + LINE) return;
    const when = typed.get(n), lit = Math.max(0, ...lits.map((l) => (n >= l.a && n <= l.b ? l.on : 0)));
    if (when && now < when[0] + when[1]) {
      if (now < when[0]) { box(`n${n}`, 0, y, aw, h, { background: GROUND }); return; }
      const lead = /^\s*/.exec(rows.find((r) => r.n === n + 1)!.t.map(([t]) => t).join(''))![0].length * LETTER, whole = parts.reduce((sum, [, w]) => sum + w, 0);
      let left = lead + clamp((now - when[0]) / when[1]) * (whole - lead), here = false;
      parts.forEach(([ry, w], k) => { const part = Math.min(w, Math.max(0, left)); left -= w; if (part < w || !here) { box(`t${n}.${k}`, p.text + part, ry, aw, LINE, { background: GROUND }); if (!here && part < w) { caret = [p.text + part, ry]; here = true; } } });
    }
    if (lit > 0) box(`l${n}`, 0, y, aw, h, { background: `rgba(${tint},${lit * 0.36})`, mixBlendMode: 'screen', boxShadow: `inset 5px 0 0 ${edge}` });
    const dark = any * (1 - lit) * 0.64;
    if (dark > 0) box(`d${n}`, 0, y, aw, h, { background: GROUND, opacity: dark });
  });
  return (
    <div style={fill}>
      <img alt="" src={`/code/${spec.id}/${p.k}-window.webp`} style={{ ...fill, width: EDITOR.width, height: EDITOR.height }} />
      <div style={{ position: 'absolute', left: ax, top: ay, width: aw, height: ah, overflow: 'hidden', background: GROUND }}>
        {Array.from({ length: p.chunks }, (_, c) => (c * chunk < top + ah && (c + 1) * chunk > top ? <img key={c} alt="" src={`/code/${spec.id}/${p.k}-${c}.webp`} style={{ position: 'absolute', left: 0, top: c * chunk - top, width: aw, height: Math.min(chunk, p.end - c * chunk) }} /> : null))}
        {over}
        {caret && <div style={{ position: 'absolute', left: caret[0] + 1, top: caret[1] - top + 3, width: 2.5, height: LINE - 6, background: '#fff' }} />}
      </div>
      {calm > 0 && <div style={{ ...fill, background: '#0a0709', opacity: calm * 0.5 }} />}
    </div>
  );
}

const T_ROW = 36;
/** The Mac's own terminal. It comes in front of the editor, or stands alone. */
export function Terminal({ shot, full, leaves }: { shot: Extract<Shot, { kind: 'cmd' }>; full: boolean; leaves?: number }) {
  const now = useSeconds(), { scene } = useScene();
  const height = full ? EDITOR.height : Math.min(760, Math.max(430, shot.lines.length * T_ROW + 100));
  const up = (full ? 1 : glide(now, scene.at, 0.8)) * (leaves === undefined ? 1 : 1 - glide(now, leaves, 0.6));
  const room = Math.floor((height - 46 - 36) / T_ROW);
  let shift = 0;
  const times = shot.lines.map((l, k) => cue(scene, l.at ?? 0.9 + k * 0.3));
  times.forEach((t, k) => { if (k >= room) shift += glide(now, t - 0.1, 0.3); });
  return (
    <MacTerm title={shot.where} width={full ? EDITOR.width : 1110} height={height} style={{ position: 'absolute', left: full ? EDITOR.x : EDITOR.x + 45, top: full ? EDITOR.y : EDITOR.y + EDITOR.height - height - 24, opacity: clamp(up * 2), transform: full ? undefined : `translateY(${(1 - up) * 260}px) scale(${mix(up, 0.94, 1)})` }}>
      <div style={{ position: 'absolute', left: 22, right: 8, top: 18, bottom: 10, overflow: 'hidden', fontSize: 22 }}>
        {shot.lines.map((l, k) => {
          const at = times[k]!, top = (k - shift) * T_ROW;
          if ('cmd' in l) {
            if (now < at - 0.7 && k > 0) return null;
            const long = Math.min(1.5, l.cmd.length * 0.045), typed = l.cmd.slice(0, Math.ceil(clamp((now - at) / long) * l.cmd.length)), newest = now < (times[k + 1] ?? 1e9);
            return <div key={k} style={{ position: 'absolute', top, height: T_ROW, lineHeight: `${T_ROW}px`, display: 'flex', alignItems: 'center', opacity: k ? glide(now, at - 0.7, 0.3) : 1 }}><span><Prompt where={shot.where} /></span><span>{typed}</span>{newest && <span style={{ width: 13, height: 27, marginLeft: 2, background: '#9d9d9d' }} />}</div>;
          }
          const lit = l.lit === undefined ? 0 : during(now, cue(scene, l.lit), scene.to, 0.4);
          return <div key={k} style={{ position: 'absolute', top, left: -12, right: 0, paddingLeft: 12, height: T_ROW, lineHeight: `${T_ROW}px`, color: l.color ?? '#e2e2e2', opacity: glide(now, at, 0.25), borderRadius: 6, background: lit > 0 ? `rgba(255,62,50,${lit * 0.4})` : undefined }}>{l.text}</div>;
        })}
      </div>
    </MacTerm>
  );
}

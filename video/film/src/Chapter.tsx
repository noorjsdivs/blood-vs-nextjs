/** One part of the film: its title, then every scene of its script, and the subtitles over all of it. */
import { useMemo, type ComponentType } from 'react';
import { Bench, layout, type Shot } from './Bench';
import { Captions } from './Captions';
import { arrive, clamp, glide, useSeconds } from './motion';
import { SceneContext, SpecContext, type Spec } from './scene';
import { fill, Ground, Orbit, Turn, type Enter } from './stage';
import { color, font } from './theme';
import { glow, Logo, WetDrop } from './kit';
import { noise } from './Web';
import { siNextdotjs } from 'simple-icons';

/** A whole-screen picture, or something in the editor. One for each paragraph of the script, in the same order. */
export type Scene = ComponentType | Shot;
export const code = (shot: Omit<Extract<Shot, { kind: 'code' }>, 'kind'>): Shot => ({ kind: 'code', ...shot });
export const cmd = (shot: Omit<Extract<Shot, { kind: 'cmd' }>, 'kind'>): Shot => ({ kind: 'cmd', ...shot });
const isShot = (s: Scene): s is Shot => typeof s === 'object' && 'kind' in s;

type Block = { bench: boolean; first: number; last: number };
export function Chapter({ spec, scenes, all }: { spec: Spec; scenes: Scene[]; all: { id: string; title: string; module: string }[] }) {
  if (scenes.length !== spec.scenes.length) throw new Error(`Part ${spec.id} has ${spec.scenes.length} scenes, and ${scenes.length} pictures`);
  const shots = useMemo(() => scenes.map((s) => (isShot(s) ? s : null)), [scenes]);
  const views = useMemo(() => layout(spec, shots), [spec, shots]);
  const blocks: Block[] = [];
  scenes.forEach((s, i) => { const last = blocks.at(-1); if (isShot(s) && last?.bench) last.last = i; else if (last && !last.bench && scenes[i - 1] === s) last.last = i; else blocks.push({ bench: isShot(s), first: i, last: i }); });
  // One picture for several paragraphs hears the words of all of them.
  const heard = (b: Block) => { const own = spec.scenes.slice(b.first, b.last + 1), last = own.at(-1)!; return own.length === 1 ? last : { ...own[0]!, end: last.end, to: last.to, words: own.flatMap((s) => s.words) }; };
  const titled = spec.id !== '00', start = spec.scenes[0]!.at - 0.45, enter = (b: Block): Enter => (b.bench ? 'up' : (scenes[b.first] as { enter?: Enter }).enter ?? 'fade');
  return (
    <SpecContext.Provider value={spec}>
      <div style={{ ...fill, background: color.ink }}>
        {titled && <Turn from={0} to={start} enter="none" leave={enter(blocks[0]!)}><Title spec={spec} all={all} /></Turn>}
        {blocks.map((b, k) => {
          const next = blocks[k + 1], from = k ? spec.scenes[b.first]!.at - 0.1 : titled ? start : 0;
          if (k && ['left', 'up'].includes(enter(b))) noise('air', from);
          return (
            <Turn key={b.first} from={from} to={next ? spec.scenes[next.first]!.at - 0.1 : spec.total + 9} enter={k || titled ? enter(b) : 'none'} leave={next ? enter(next) : 'none'}>
              {b.bench ? <Bench spec={spec} shots={shots} first={b.first} last={b.last} views={views} /> : <SceneContext.Provider value={heard(b)}><Whole view={scenes[b.first] as ComponentType} /></SceneContext.Provider>}
            </Turn>
          );
        })}
        <Captions lines={spec.captions} cool={spec.side === 'next'} />
      </div>
    </SpecContext.Provider>
  );
}
const Whole = ({ view: View }: { view: ComponentType }) => <View />;

/** The title, and a row of boxes: one for each part of this half, with the finished ones full. */
function Title({ spec, all }: { spec: Spec; all: { id: string; title: string; module: string }[] }) {
  const now = useSeconds(), own = all.filter((p) => p.module === spec.module), here = own.findIndex((p) => p.id === spec.id), tint = spec.side ? color[spec.side] : color.amber;
  const mark = arrive(now, 0.15, 0.9);
  return (
    <>
      <Ground name={spec.side === 'next' ? 'next' : 'vein'} />
      <Orbit size={930} y={470} tint={spec.side === 'next' ? color.next : '#ff8a7d'} shown={glide(now, 0.1, 1.2) * 0.55} />
      <div style={{ ...fill, height: 1000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div style={{ height: 112, marginBottom: 34, opacity: mark, transform: `translateY(${(1 - mark) * 30}px)` }}>
          {spec.side === 'blood' ? <WetDrop size={124} /> : spec.side === 'next' ? <Logo path={siNextdotjs.path} size={108} fill={color.text} /> : <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 104 }}>{[0.45, 0.72, 1].map((h, k) => <div key={k} style={{ width: 30, height: 104 * h * glide(now, 0.2 + k * 0.12, 0.7), background: k === 2 ? color.lime : color.bar, borderRadius: 4 }} />)}</div>}
        </div>
        <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: spec.title.length > 34 ? 112 : 138, lineHeight: 1.02, letterSpacing: '-.025em', maxWidth: 1560, textWrap: 'balance', textShadow: glow(tint) }}>
          {spec.title.split(' ').map((w, k, a) => { const up = arrive(now, 0.35 + k * 0.08, 0.85); return <span key={k} style={{ display: 'inline-block', whiteSpace: 'pre', opacity: up, filter: up < 0.99 ? `blur(${(1 - up) * 18}px)` : undefined, transform: `translateY(${(1 - up) * 30}px) scale(${1 + (1 - up) * 0.22})` }}>{k < a.length - 1 ? `${w} ` : w}</span>; })}
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 70 }}>
          {own.map((p, k) => { const up = arrive(now, 0.6 + k * 0.04, 0.7), on = k < here ? 1 : k === here ? glide(now, 1.0, 0.7) : 0; return <div key={p.id} style={{ width: 92, height: 22, boxShadow: 'inset 0 0 0 2px rgba(244,245,240,.28)', opacity: clamp(up), position: 'relative' }}><div style={{ ...fill, background: tint, opacity: k < here ? 0.45 : 1, transformOrigin: 'left', transform: `scaleX(${on})` }} /></div>; })}
        </div>
      </div>
    </>
  );
}

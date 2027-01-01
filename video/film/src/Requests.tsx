/** What the browser really got for a page, as the Network tab lists it. The sizes come from bench/results. */
import { arrive, glide, useSeconds } from './motion';
import { useScene, type Cue } from './scene';
import { R } from './results';
import { color, font, type Side } from './theme';
import { display } from './kit';

export function Requests({ at, side, page, note, until }: { at: Cue; side: Side; page: 'home' | 'about' | 'drop'; note?: Cue; until?: Cue }) {
  const now = useSeconds(), { said } = useScene(), up = glide(now, said(at), 0.8) * (until === undefined ? 1 : 1 - glide(now, said(until), 0.6)), rows = R.requests[side][page], js = rows.filter(([k]) => k === 'JavaScript').reduce((n, [, , kb]) => n + kb, 0);
  const sum = arrive(now, said(at) + 0.9 + rows.length * 0.09, 0.8), hot = note === undefined ? 0 : glide(now, said(note), 0.4);
  return (
    <div style={{ position: 'absolute', left: 160, width: 1600, top: 924 - 500, height: 500, borderRadius: '0 0 20px 20px', overflow: 'hidden', background: '#14160f', boxShadow: `0 -2px 0 ${color.rule}, 0 -30px 70px rgba(0,0,0,.45)`, clipPath: `inset(${(1 - up) * 100}% 0 0 0)`, fontSize: 25, textAlign: 'left' }}>
      <div style={{ height: 50, display: 'flex', alignItems: 'center', gap: 34, padding: '0 28px', background: color.slab, color: color.muted, fontSize: 21 }}><span>Elements</span><span>Console</span><span style={{ color: color.text, lineHeight: '47px', borderBottom: `3px solid ${color.lime}` }}>Network</span></div>
      <div style={{ padding: '8px 0' }}>
        {rows.slice(0, 7).map(([kind, name, kb], k) => {
          const on = arrive(now, said(at) + 0.5 + k * 0.09, 0.6), isJs = kind === 'JavaScript';
          return <div key={name} style={{ height: 43, display: 'flex', alignItems: 'center', padding: '0 28px', opacity: on, background: isJs ? 'rgba(255,179,71,.13)' : k % 2 ? 'rgba(244,245,240,.03)' : undefined }}><span style={{ width: 860, fontFamily: font.mono, fontSize: 22 }}>{name}</span><span style={{ width: 360, color: isJs ? color.amber : color.muted }}>{kind}</span><span style={{ flex: 1, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{kb.toFixed(1)} kB</span></div>;
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, background: color.slab, opacity: sum }}><span style={{ ...display, fontSize: 52, color: color.muted }}>JavaScript</span><span style={{ ...display, fontSize: 66, padding: '4px 20px', borderRadius: 12, color: hot > 0.5 && side === 'blood' ? color.ink : color.text, background: side === 'blood' ? `rgba(200,255,61,${hot})` : undefined }}>{js ? js.toFixed(1) : 0} kB</span></div>
    </div>
  );
}

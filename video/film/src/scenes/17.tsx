import { type Scene } from '../Chapter';
import { Name } from '../draw';
import { center, display, Opening, Plate, Rise, Room, row } from '../kit';
import { Two } from '../Measure';
import { arrive, clamp, glide, mix, useSeconds } from '../motion';
import { R } from '../results';
import { useScene, type Cue } from '../scene';
import { color, type Side } from '../theme';

const Text = () => <Room ground="win"><Opening words={[['The numbers,', 'numbers,'], '\n', ['with the reasons', 'reasons.', color.blood]]} until="only" /><div style={{ display: 'grid', gap: 60 }}><Two name="text" title="JavaScript on a page with only text" at="only" next={['one', 1]} blood="zero." win="zero." unit="kB" /><Two name="textPage" title="The whole page, with fonts and styles" at="fonts" next={['two', 1]} blood="sixty-six." win="sixty-six." unit="kB" /></div></Room>;
const Product = () => <Room ground="win"><div style={{ display: 'grid', gap: 60 }}><Two name="code" title="Code on the product page" at="product" blood="eighty-five" next="forty-two" win="forty-two" unit="kB" digits={1} /><Two name="page" title="The whole page" at="whole" blood="fifty-two" next="sixteen." win="sixteen." unit="kB" /></div></Room>;

/** What the code is made of. A kilobyte is as long in the upper row as in the lower one. */
function Apart() {
  const now = useSeconds(), { said } = useScene(), px = 1560 / 142.5;
  const rowOf = (side: Side, pieces: { name: string; sub?: string; kb: number; at: Cue; tint: string }[]) => (
    <div style={{ textAlign: 'left' }}>
      <Rise at={pieces[0]!.at}><Name side={side} size={56} /></Rise>
      <div style={{ display: 'flex', gap: 4, marginTop: 20 }}>
        {pieces.map((p) => { const g = glide(now, said(p.at) - 0.1, 0.9), w = p.kb * px, small = w < 120; return (
          <div key={p.name} style={{ width: w, position: 'relative' }}>
            <div style={{ height: 170, borderRadius: 10, background: p.tint, transformOrigin: 'left', transform: `scaleX(${g})` }} />
            <div style={{ position: 'absolute', top: 0, height: 170, ...row, ...display, fontSize: 66, color: small ? color.amber : color.ink, opacity: clamp(g * 2 - 1), ...(small ? { left: w + 16 } : { left: 0, right: 0 }) }}>{Math.round(p.kb)}<span style={{ fontSize: 32, marginLeft: 10 }}>kB</span></div>
            <div style={{ marginTop: 16, opacity: arrive(now, said(p.at) + 0.2, 0.8), whiteSpace: 'nowrap', ...(small ? { position: 'absolute', right: 0, textAlign: 'right' } : {}) }}><div style={{ ...display, fontSize: 40 }}>{p.name}</div>{p.sub && <div style={{ fontSize: 26, color: color.muted, marginTop: 4 }}>{p.sub}</div>}</div>
          </div>); })}
      </div>
    </div>
  );
  const b = R.splits.code.blood, n = R.splits.code.next;
  return <Room ground="win"><Opening words={[['What’s in there?', 'there?']]} until="seventy" rings={0} /><div style={{ width: 1660, display: 'grid', gap: 84 }}>
    {rowOf('blood', [{ name: 'WebAssembly', sub: 'Our wall and the framework', kb: b[0]![1] / 1000, at: 'seventy', tint: color.blood }, { name: 'JavaScript', sub: 'To start it', kb: b[1]![1] / 1000, at: 'fifteen', tint: color.amber }])}
    {rowOf('next', [{ name: 'React', kb: n[0]![1] / 1000, at: 'seventy-two.', tint: color.next }, { name: 'Next.js', sub: 'With our theme button', kb: n[1]![1] / 1000, at: 'sixty-eight.', tint: '#5fabec' }, { name: 'Our wall', kb: n[2]![1] / 1000, at: 'two.', tint: color.amber }])}
  </div></Room>;
}
/** Next.js pays once. Blood brings a file for each interactive part. */
function Fair() {
  const now = useSeconds(), { said } = useScene(), big = arrive(now, said('big'), 0.9);
  const page = (k: number, side: Side) => { const t = side === 'next' ? said(k ? 'share' : 'once,') + k * 0.25 : said('every') + k * 0.35, g = arrive(now, t, 0.8); return (
    <div key={k} style={{ width: 210, opacity: g, transform: `translateY(${(1 - g) * 30}px)` }}>
      <div style={{ height: 300, borderRadius: 16, background: color.raised, boxShadow: 'inset 0 0 0 2px rgba(244,245,240,.2)', display: 'flex', flexDirection: 'column-reverse', padding: 14, gap: 8 }}>
        <div style={{ height: side === 'next' ? (k ? 16 : 205) : 120, borderRadius: 8, background: color[side], opacity: 0.95 }} />
        {side === 'next' && k > 0 && <div style={{ height: 181, borderRadius: 8, border: `3px dashed ${color.next}`, boxSizing: 'border-box', opacity: 0.55, ...row, fontSize: 25, fontWeight: 600, color: color.next }}>shared</div>}
      </div><div style={{ marginTop: 14, fontSize: 28, color: color.muted, fontWeight: 600 }}>Page {k + 1}</div>
    </div>); };
  return <Room ground="win"><Opening words={[['But let’s', 'But'], ['be fair', 'fair', color.blood]]} until="In" /><div style={{ ...row, gap: 50 }}>{(['next', 'blood'] as const).map((side) => <Rise key={side} at={side === 'next' ? 'In' : 'Blood,'}><Plate style={{ ...center, width: 800, height: 560, gap: 34 }}><Name side={side} size={60} /><div style={{ display: 'flex', gap: 30 }}>{[0, 1, 2].map((k) => page(k, side))}</div></Plate></Rise>)}</div><div style={{ ...display, fontSize: 66, marginTop: 50, opacity: big, transform: `translateY(${mix(big, 30, 0)}px)` }}>In a big app, this can look different</div></Room>;
}
export const scenes: Scene[] = [Text, Product, Apart, Apart, Fair];

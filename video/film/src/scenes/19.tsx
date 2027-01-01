import { Cpu, Gem, Hammer, Recycle } from 'lucide-react';
import { type Scene } from '../Chapter';
import { Name, Tile } from '../draw';
import { Bars, center, Count, display, Opening, Plate, Rise, Room, row } from '../kit';
import { number, Two } from '../Measure';
import { arrive, clamp, glide, useSeconds } from '../motion';
import { R } from '../results';
import { useScene } from '../scene';
import { Play } from '../Take';
import { color } from '../theme';
const Rush = () => <Play name="rush-named" beats={[[0, 'hidden'], ['answer.', 'names'], ['arrive', 'send'], ['buy.', 'first'], ['line', 'half'], ['heartbeat', 'gone'], ['Here', 'pairs']]}>
  <Rise at="nothing" style={{ position: 'absolute', left: 0, right: 0, top: 690, ...center }}><Plate style={{ ...row, gap: 34, padding: '26px 54px', background: color.lime, color: color.ink }}><span style={{ ...display, fontSize: 110 }}>0</span><span style={{ ...display, fontSize: 60 }}>pairs sold twice</span></Plate></Rise>
</Play>;
/** A thousand windows, one square for each, and what they cost. */
function Memory() {
  const now = useSeconds(), { said } = useScene(), from = said('thousand') - 0.2;
  return <Room ground="win"><Opening words={[['What did it', 'did'], ['cost?', 'cost?', color.blood]]} until="thousand" /><div style={{ display: 'grid', gridTemplateColumns: 'repeat(50, 1fr)', gap: 7, width: 1560, marginBottom: 20 }}>{Array.from({ length: 1000 }, (_, k) => { const g = clamp((now - from - (k % 50) * 0.012 - Math.floor(k / 50) * 0.02) / 0.3); return <div key={k} style={{ height: 11, borderRadius: 2, background: color.muted, opacity: g * 0.8 }} />; })}</div><Rise at="windows," style={{ fontSize: 34, color: color.muted, fontWeight: 600, marginBottom: 54 }}>1,000 open windows</Rise><Two name="memory" title="Memory of the server" at="uses" blood="ten" next={['two', 1]} win={['two', 1]} unit="MB" digits={1} /></Room>;
}
const Speed = () => <Room ground="win"><div style={{ display: 'grid', gap: 54 }}><Two name="delay" title="Until other people see a sale" at="Until" blood="thirty-five" next="thirty-nine" close="close" unit="ms" /><Two name="orders" title="Orders answered in one second" at="second," blood="twenty-seven" next="seven" win="times" unit="" /></div><Rise at="half" style={{ ...display, fontSize: 60, marginTop: 34 }}>{(number('orders', 0) / number('orders', 1)).toFixed(1)} times as many</Rise></Room>;
const Why = () => <Room ground="blood"><Opening words={[['Why so', 'Why'], ['different?', 'different?', color.blood]]} until="compiled" /><div style={{ ...row, gap: 34 }}><Tile at="compiled" until="garbage" icon={Gem} title="One compiled program" tint={color.blood} width={520} height={430} size={150} /><Tile at="garbage" until="settles" icon={Recycle} title="No garbage collector" sub="No helper that looks for old memory" tint={color.muted} width={520} height={430} size={150} /><Tile at="settles" until="everything" icon={Hammer} title="Settled early" sub="While it compiles" tint={color.amber} width={520} height={430} size={150} /></div><Rise at="everything" style={{ ...row, gap: 40, marginTop: 50 }}><span style={{ ...display, fontSize: 68 }}>Everything you see:</span><span style={{ ...display, fontSize: 96, background: color.lime, color: color.ink, borderRadius: 16, padding: '4px 28px' }}>about 10 MB</span></Rise></Room>;
/** The memory of Next.js, taken apart. */
function Node() {
  const now = useSeconds(), { said } = useScene(), [plain, rest] = R.splits.memory.next.map(([, v]) => v) as [number, number], px = 1560 / (plain + rest), a = glide(now, said('fifty-four.') - 0.2, 0.9), b = glide(now, said('rest') - 0.1, 0.9);
  const piece = (v: number, g: number, label: string, tint: string) => <div style={{ width: v * px }}><div style={{ height: 210, borderRadius: 12, background: tint, transformOrigin: 'left', transform: `scaleX(${g})` }} /><div style={{ position: 'relative', marginTop: -210, height: 210, ...row, ...display, fontSize: 84, color: color.ink, opacity: clamp(g * 2 - 1) }}>{Math.round(v)}<span style={{ fontSize: 40, marginLeft: 12 }}>MB</span></div><div style={{ ...display, fontSize: 42, marginTop: 20, opacity: clamp(g * 2 - 1) }}>{label}</div></div>;
  return <Room ground="next"><Opening words={[['It runs', 'runs'], ['inside Node', 'inside', color.next]]} from="runs" until="plain" rings={0} size={96} /><Opening words={[['Node alone,', 'plain'], ['without Next.js', 'without', color.next]]} from="plain" until="fifty-four." rings={0} size={96} /><Rise at={0} style={{ marginBottom: 54 }}><Name side="next" size={80} /></Rise><div style={{ display: 'flex', gap: 5 }}>{piece(plain, a, 'Plain Node server', color.amber)}{piece(rest, b, 'Next.js and our store', color.next)}</div><Rise at="price" style={{ ...row, gap: 30, marginTop: 70 }}><Cpu size={76} color={color.amber} strokeWidth={1.8} /><span style={{ ...display, fontSize: 60 }}>The price of a whole JavaScript engine</span></Rise></Room>;
}
void [Bars, Count, arrive];
export const scenes: Scene[] = [Rush, Rush, Rush, Memory, Speed, Why, Node];

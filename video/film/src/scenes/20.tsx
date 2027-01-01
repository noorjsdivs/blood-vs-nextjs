import { BookOpen, Flame, Hash, ListOrdered, Search } from 'lucide-react';
import { type Scene } from '../Chapter';
import { Name, Person, Tile } from '../draw';
import { center, display, Opening, Rise, Room, row } from '../kit';
import { Two } from '../Measure';
import { arrive, useSeconds } from '../motion';
import { useScene } from '../scene';
import { color } from '../theme';
const Lines = () => <Room ground="win"><Opening words={[['We live with', 0.3], '\n', ['this code too', 'code.', color.blood]]} until="Here," /><Two name="lines" title="Lines of code" at="Here," next="nine" blood="against" win="against" unit="" /><div style={{ ...row, gap: 30, marginTop: 64 }}>
  <Tile at="numbers" until="list" icon={Hash} title="Numbers for addresses" tint={color.blood} width={480} height={300} size={100} /><Tile at="list" until="seventy-one" icon={ListOrdered} title="The list of them" tint={color.blood} width={480} height={300} size={100} /><Tile at="seventy-one" icon={Flame} title="71 for hot reload" tint={color.blood} width={480} height={300} size={100} /></div></Room>;
const Day = () => <Room ground="win"><div style={{ display: 'grid', gap: 64 }}><Two name="reload" title="From saving a file to seeing it" at="save" blood="eight" next="four" win="four" unit="s" digits={2} /><Two name="build" title="A clean build" at="clean" blood="eleven" next="two" win="two" unit="s" digits={1} /></div></Room>;
/** One stands in front of a full library, the other in front of a single open book. */
function Help() {
  const now = useSeconds(), { said } = useScene(), tints = [color.next, '#5fabec', color.muted, color.amber, '#c9e7ff', color.bar, color.pink];
  const found = arrive(now, said('find'), 0.6);
  return <Room><Opening words={[['One part doesn’t', 1.0], '\n', ['fit in a table', 'fit', color.amber]]} until="stuck" /><div style={{ ...row, gap: 90, alignItems: 'flex-end' }}>
    <div style={{ width: 760 }}><Rise at={['Next', 1]} style={{ marginBottom: 34 }}><Name side="next" size={60} /></Rise>
      <div style={{ position: 'relative', height: 560 }}>{[0, 1, 2, 3].map((r) => <div key={r} style={{ position: 'absolute', left: 0, right: 0, top: r * 140, height: 132, borderBottom: `8px solid ${color.slab}`, opacity: arrive(now, said(['Next', 1]) - 0.5, 0.8), display: 'flex', alignItems: 'flex-end', gap: 5, padding: '0 8px' }}>{Array.from({ length: 23 }, (_, k) => { const g = arrive(now, said(['Next', 1]) + 0.2 + (r * 23 + k) * 0.014, 0.6), hit = r === 1 && k === 15; return <div key={k} style={{ width: 27, height: 78 + ((k * 37 + r * 53) % 40), borderRadius: 4, background: hit && found > 0.1 ? color.lime : tints[(k * 5 + r * 3) % 7], opacity: g, transform: `translateY(${(1 - g) * -30 - (hit ? found * 16 : 0)}px)` }} />; })}</div>)}
        <Rise at="somebody" style={{ position: 'absolute', left: -40, bottom: -26 }}><Person size={210} tint={color.text} /></Rise><Rise at="search," style={{ position: 'absolute', left: 462, top: 120 }}><Search size={150} strokeWidth={2.4} color={color.text} /></Rise></div></div>
    <div style={{ width: 760 }}><Rise at={['stuck', 2]} style={{ marginBottom: 34 }}><Name side="blood" size={60} /></Rise>
      <Rise at={['stuck', 2]}><div style={{ ...center, height: 560, gap: 30 }}><BookOpen size={330} strokeWidth={1.1} color={color.blood} /><Rise at="source" style={{ ...display, fontSize: 52 }}>The source code of Blood</Rise></div></Rise></div>
  </div></Room>;
}
export const scenes: Scene[] = [Lines, Day, Help];

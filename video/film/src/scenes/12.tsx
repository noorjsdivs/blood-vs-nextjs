import { Ban, Check, Database, FileCode2, ListChecks, Lock, MessageCircleQuestion, ShieldCheck, TriangleAlert, Undo2 } from 'lucide-react';
import { code, type Scene } from '../Chapter';
import { CodeCard } from '../CodeCard';
import { Arrow, Mark, Name, Tile } from '../draw';
import { center, Chip, display, Keep, Opening, Plate, Point, Rise, Room, row, Side } from '../kit';
import { arrive, glide, mix, useSeconds } from '../motion';
import { useScene } from '../scene';
import { fill } from '../stage';
import { Play } from '../Take';
import { color } from '../theme';
import { Off } from './05';

const Both = () => <Room ground="next"><div style={{ ...row, gap: 32 }}>
  <CodeCard side="blood" file="blood/server/db.blood" pick={[['sql.tx_write', 1], ['let taken', 2], ['sum(made) - sum', 2], ['.Sold(pair)', 1]]} lit={[['let taken', 'little']]} />
  <CodeCard side="next" file="next/lib/db.ts" pick={[['transaction("IMMEDIATE", (): Bought', 1], ['sql().take.run', 3], ['return { id: drop.id, pair, isNew: true }', 1]]} lit={[['sql().take.run', 'little']]} />
</div></Room>;
const Begin = () => <Side title="BEGIN IMMEDIATE"><Point at="write," until="same" icon={Lock} tone="amber" title="“I’m going to write”" sub="Let me in first" /><Point at="same" until="questions," icon={Check} tone="lime" title="Like sql.tx_write in Blood" /><Point at="questions," icon={MessageCircleQuestion} tone="next" title="The same questions" sub="In the same order" /></Side>;
const Line = () => <Side title="The same line"><Chip size={33}>{'unsold = unsold - 1'}</Chip><Chip size={33}>{'AND unsold > 0'}</Chip><Point at="nothing" icon={Ban} tone="next" title="Nothing changed?" sub="Then you are too late" /></Side>;
/** One door, and both stores stand in front of it. */
function Door() {
  const now = useSeconds(), { said } = useScene(), up = arrive(now, said('database,'), 0.9), safe = arrive(now, said('safe'), 0.8);
  return (
    <Room>
      <Opening words={[['Who protects', 0.5], '\n', ['the last pair?', 'last', color.amber]]} until="Blood," />
      <div style={{ ...row, gap: 90 }}>
        <Rise at="Blood,"><Plate style={{ ...center, width: 380, height: 380, gap: 26 }}><Mark side="blood" size={150} /><div style={{ ...display, fontSize: 56 }}>Blood</div></Plate></Rise>
        <div style={{ ...center, opacity: up, transform: `scale(${mix(up, 0.8, 1)})` }}><div style={{ position: 'relative', width: 420, height: 560, borderRadius: '30px 30px 8px 8px', ...center, gap: 24, background: `linear-gradient(160deg, ${color.amber}, #d97a18)`, color: color.ink }}><Database size={170} strokeWidth={1.7} /><div style={{ ...display, fontSize: 68 }}>Database</div><div style={{ position: 'absolute', right: 30, top: 300, width: 26, height: 26, borderRadius: 13, background: color.ink }} /></div></div>
        <Rise at="Next"><Plate style={{ ...center, width: 380, height: 380, gap: 26 }}><Mark side="next" size={150} /><div style={{ ...display, fontSize: 56 }}>Next.js</div></Plate></Rise>
      </div>
      <div style={{ ...display, fontSize: 76, marginTop: 44, opacity: safe, transform: `translateY(${(1 - safe) * 30}px)` }}>Both stores are equally safe here</div>
    </Room>
  );
}
const Route = () => <Side title="api/…/buy/route.ts"><Point at="file" until="reads" icon={FileCode2} tone="next" title="The folder is the address" /><Point at="reads" until="sends" icon={ListChecks} tone="amber" title="Read, check, buy" /><Point at="sends" icon={Undo2} tone="lime" title="On to your pair page" /></Side>;
const Ways = () => <Room ground="next"><Opening words={[['Why not a', 'why'], '\n', ['server action?', 'server', color.next]]} until="fine." /><div style={{ ...row, gap: 60 }}><Tile at="fine." until="plain" icon={FileCode2} title="A server action" sub="Would be fine, too" width={470} height={430} size={150} tint={color.muted} /><Tile at="plain" icon={ListChecks} title="A plain form" sub="The same in both stores, with and without JavaScript" width={560} height={430} size={150} tint={color.lime} /></div><Rise at="nobody" style={{ ...display, fontSize: 76, marginTop: 60 }}>Nobody gets an advantage</Rise></Room>;
const Forget = () => <Side title="One difference"><Point at="knows" until="forget" icon={Check} tone="next" title="TypeScript knows every answer" /><Point at="forget" until="Blood," icon={TriangleAlert} tone="amber" title="But I can forget one" /><Point at="Blood," icon={ShieldCheck} tone="blood" title="Blood made me write them all" /></Side>;
/** Two purchases. The second one without JavaScript. */
function Buy() {
  const now = useSeconds(), { said } = useScene(), g = glide(now, said('Then') - 0.1, 0.7);
  return <>
    <Play name="buy-next" ground="next" beats={[[0, 'ready'], ['Size', 'pick'], ['buy.', 'buy'], ['Pair', 'mine']]} looks={[{ at: 'Pair', to: 'number', close: 1.3 }]} />
    {g > 0 && <div style={{ ...fill, opacity: g }}><Play name="noscript-next" ground="next" beats={[['Then', 'ready'], ['window,', 'pick'], ['again.', 'buy'], [['Pair', 2], 'mine']]} looks={[{ at: [ 'Pair', 2 ], to: 'number', close: 1.3 }]}><Off at="Then" /></Play></div>}
  </>;
}
void [Arrow, Name];
export const scenes: Scene[] = [
  Both,
  code({ open: [{ file: 'next/lib/db.ts', from: 'function transaction' }, { file: 'next/lib/db.ts', from: '/** Takes a pair', at: 'questions,' }], lit: [{ a: 'db.exec(`BEGIN', at: 'immediate', until: 'questions,' }, { a: 'const drop = findDrop(slug);', b: 'if (order) return', at: 'questions,' }], side: Begin }),
  code({ open: [{ file: 'next/lib/db.ts', from: 'take: db.prepare' }, { file: 'next/lib/db.ts', from: '/** Takes a pair', at: 'nothing' }], lit: [{ a: 'take: db.prepare', at: 'line.', until: 'nothing' }, { a: 'sql().take.run', at: 'nothing' }], side: Line }),
  Door,
  code({ open: [{ file: 'next/app/api/drops/[slug]/buy/route.ts' }, { file: 'next/app/drops/[slug]/pairs/[pair]/page.tsx', at: 'sends' }], lit: [{ a: 'request.formData()', at: 'reads', until: 'calls' }, { a: 'buyPair(slug', at: 'calls', until: 'sends' }, { file: 'next/app/drops/[slug]/pairs/[pair]/page.tsx', a: 'export default async function PairPage', at: 'pair' }], side: Route }),
  Ways,
  code({ open: [{ file: 'next/app/api/drops/[slug]/buy/route.ts' }], lit: [{ a: 'if ("pair" in result) next', b: 'else return problem(404', at: 'answer' }], side: Forget }),
  Buy,
];

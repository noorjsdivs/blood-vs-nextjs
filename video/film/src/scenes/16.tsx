import { type Scene } from '../Chapter';
import { CodeCard } from '../CodeCard';
import { display, Rise, Room, row } from '../kit';
import { arrive, glide, useSeconds } from '../motion';
import { useScene } from '../scene';
import { Name } from '../draw';
import { color } from '../theme';
const Head = ({ children, at = 0 }: { children: string; at?: string | number }) => <Rise at={at} style={{ ...display, fontSize: 62, marginBottom: 28 }}>{children}</Rise>;
const Sell = () => <Room ground="win"><Head at="First,">Selling a pair</Head><div style={{ ...row, gap: 32 }}>
  <CodeCard side="blood" file="blood/server/db.blood" height={700} pick={[['sql.tx_write', 1], ['let had', 4], ['sum(made) - sum', 2], ['.Sold(pair)', 1]]} lit={[['sql.tx_write', 'bright'], ['let taken', 'bright'], ['.TooLate', 'bright']]} />
  <CodeCard side="next" file="next/lib/db.ts" height={700} pick={[['take: db.prepare', 1], ['transaction("IMMEDIATE", (): Bought', 1], ['const order = findOrder(drop.id', 6]]} lit={[['take: db.prepare', 'bright'], ['transaction("IMMEDIATE"', 'bright'], ['sql().take.run', 'bright']]} />
</div></Room>;
const Browser = () => <Room ground="win"><Head>Live, in the browser</Head><div style={{ ...row, gap: 32 }}>
  <CodeCard side="blood" file="blood/ui/wall.blood" height={700} pick={[['.Live(ev) =>', 8], ['pub fn listen', 2]]} lit={[['.Live(ev) =>', 'case'], ['.Event {', 'case'], ['sub.events(', 'case']]} />
  <CodeCard side="next" file="next/app/drops/[slug]/use-stock.ts" height={700} pick={[['useState(initial);', 1], ['useEffect(() => {', 4], ['source.addEventListener', 4]]} lit={[['useEffect(', 'effect,', 'In'], ['useState(initial);', 'state.', 'case']]} />
</div></Room>;
const Server = () => <Room ground="win"><Head>Live, on the server</Head><div style={{ ...row, gap: 32 }}>
  <CodeCard side="blood" file="blood/server/pulse.blood" height={700} pick={[['pub layer Beat', 8], ['SseHub.publish', 1]]} lit={[['http.Ticker', 'ticker'], ['SseHub.publish', 'hub']]} />
  <CodeCard side="next" file="next/lib/live.ts" height={700} pick={[['type Room', 1], ['function beat', 6], ['else client.enqueue', 1], ['function openRoom', 2]]} lit={[['type Room', 'room'], ['function beat', 'heartbeat'], ['client.enqueue(bytes)', 'heartbeat']]} />
</div></Room>;
/** Two scales. Each word that is said lands on one of them. */
function Scales() {
  const now = useSeconds(), { said } = useScene();
  const stack = (side: 'blood' | 'next', items: [string, string][]) => <div style={{ width: 720 }}><div style={{ height: 470, display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', gap: 14 }}>{items.map(([w, at]) => { const g = arrive(now, said(at), 0.8); return <div key={w} style={{ width: 520, height: 104, ...row, ...display, fontSize: 54, borderRadius: 18, background: color[side], color: color.ink, opacity: g, transform: `translateY(${(1 - g) * -160}px)` }}>{w}</div>; })}</div><div style={{ height: 14, borderRadius: 7, background: color.text, marginTop: 14, transformOrigin: 'left', transform: `scaleX(${glide(now, said(side === 'blood' ? 0 : 0.2), 0.8)})` }} /><div style={{ marginTop: 34 }}><Name side={side} size={70} /></div></div>;
  return <Room ground="win"><div style={{ ...row, gap: 110 }}>{stack('blood', [['Live updates', 'live']])}{stack('next', [['Addresses', 'addresses,'], ['Hot reload', 'hot'], ['The build', 'build.']])}</div></Room>;
}
export const scenes: Scene[] = [Sell, Browser, Server, Scales];

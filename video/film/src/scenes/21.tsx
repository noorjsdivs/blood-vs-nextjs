import { Check, Database, Flame, FlaskConical, History, MousePointerClick, TriangleAlert, Undo2, Vote } from 'lucide-react';
import { type Scene } from '../Chapter';
import { Name, Tile } from '../draw';
import { center, Chip, display, Opening, Plate, Rise, Room, row } from '../kit';
import { arrive, clamp, glide, mix, useSeconds } from '../motion';
import { useScene } from '../scene';
import { Still } from '../Take';
import { color, font } from '../theme';
const Nr = ({ n, at, side }: { n: number; at: string; side?: 'blood' | 'next' }) => <Rise at={at} style={{ position: 'absolute', left: 100, top: 36, ...row, gap: 24 }}><span style={{ ...display, fontSize: 108, lineHeight: 0.9, color: color.text }}>{n}</span>{side && <Name side={side} size={44} />}</Rise>;
/** The button, and the same button once the price is right. */
function Price() {
  const now = useSeconds(), { said } = useScene(), fixed = glide(now, said('found') + 0.1, 0.5);
  return <Room ground="blood"><Opening words={[['Four moments', 0.9], '\n', ['from my diary', 'from', color.blood]]} until="One." /><Nr n={1} at="One." side="blood" />
    <Rise at="button" style={{ marginTop: 60 }}><div style={{ position: 'relative', width: 1180, height: 190, borderRadius: 24, background: color.lime, color: color.ink, ...display, fontSize: 88 }}><div style={{ position: 'absolute', inset: 0, ...row, opacity: 1 - fixed }}>{'Buy for ${s.drop.price}'}</div><div style={{ position: 'absolute', inset: 0, ...row, opacity: fixed }}>Buy for $140</div></div></Rise>
    <div style={{ ...row, gap: 34, marginTop: 80 }}><Rise at="signs"><Chip size={76} tone="amber">{'$$'}</Chip></Rise><Rise at="mean" style={{ ...display, fontSize: 80, color: color.muted }}>=</Rise><Rise at="mean"><Chip size={76} tone="lime">{'$'}</Chip></Rise></div>
    <div style={{ ...row, gap: 34, marginTop: 70 }}><Rise at="compiler"><Plate style={{ ...row, gap: 22, padding: '24px 40px', fontSize: 38, fontWeight: 650 }}><TriangleAlert size={46} color={color.amber} />The compiler said nothing</Plate></Rise><Rise at="browser"><Plate style={{ ...row, gap: 22, padding: '24px 40px', fontSize: 38, fontWeight: 650 }}><FlaskConical size={46} color={color.lime} />The browser tests found it</Plate></Rise></div>
  </Room>;
}
function Still2() {
  return <Room ground="blood"><Nr n={2} at="Two," side="blood" /><div style={{ ...row, gap: 70, marginTop: 60 }}><Rise at="hot"><Still name="reload-blood" frame="ready" width={940} /></Rise><div style={{ display: 'grid', gap: 26 }}>{([['compiled,', Check, 'It compiled', color.lime], ['error,', Check, 'There was no error', color.lime], ["didn't", Flame, 'The page didn’t move', color.amber], ['six', History, 'About six minutes', color.text]] as const).map(([at, Icon, t, tint]) => <Rise key={t} at={at} far={24}><Plate style={{ display: 'flex', alignItems: 'center', gap: 26, width: 600, height: 120, padding: '0 34px', fontSize: 40, fontWeight: 650 }}><Icon size={52} color={tint} />{t}</Plate></Rise>)}</div></div></Room>;
}
function Back() {
  const now = useSeconds(), { said } = useScene(), gone = glide(now, said('gone.'), 0.5);
  return <Room ground="next"><Nr n={3} at="Three" side="next" /><Rise at="small" style={{ marginTop: 130 }}><div style={{ width: 1300, height: 448, borderRadius: 18, overflow: 'hidden', boxShadow: '0 0 0 1.5px rgba(244,245,240,.2), 0 40px 90px rgba(0,0,0,.5)' }}><img alt="" src="/votes.png" style={{ width: '100%', display: 'block' }} /></div></Rise>
    <div style={{ ...row, gap: 28, marginTop: 46 }}><Tile at="voted," until="back." icon={Vote} title="I voted" width={300} height={230} size={90} tint={color.lime} /><Tile at="back." until="gone." icon={Undo2} title="I pressed Back" width={300} height={230} size={90} tint={color.amber} /><Rise at="gone."><Plate lit={gone} tint={color.amber} style={{ ...center, width: 300, height: 230, gap: 20 }}><MousePointerClick size={90} strokeWidth={1.7} color={color.muted} /><div style={{ ...display, fontSize: 42 }}>No vote</div></Plate></Rise><Tile at="safe" icon={Database} title="Safe in the database" width={380} height={230} size={90} tint={color.next} /></div></Room>;
}
/** The same store, twice. The second bar is almost five times as long. */
function Twice() {
  const now = useSeconds(), { said } = useScene(), a = glide(now, said('same'), 0.7), b = glide(now, said('five'), 1.4), dots = ['Editor', 'Video render', 'Browser', 'Music'];
  const bar = (g: number, w: number, label: string, tint: string) => <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}><div style={{ ...display, width: 260, textAlign: 'right', fontSize: 46 }}>{label}</div><div style={{ width: w, height: 120, borderRadius: 12, background: tint, transformOrigin: 'left', transform: `scaleX(${g})` }} /></div>;
  void [dots, mix, clamp, arrive, font];
  return <Room><Nr n={4} at="four" /><div style={{ display: 'grid', gap: 40, width: 1560, justifyItems: 'start' }}>{bar(a, 255, 'One try', color.muted)}{bar(b, 1220, 'The next', color.amber)}</div><Rise at="five" style={{ ...display, fontSize: 76, marginTop: 66 }}>The same store, almost 5 times slower</Rise><Rise at={['running', 2]} style={{ ...row, gap: 24, marginTop: 44 }}><TriangleAlert size={60} color={color.amber} /><span style={{ fontSize: 44, fontWeight: 650 }}>Always ask what else was running</span></Rise></Room>;
}
export const scenes: Scene[] = [Price, Still2, Back, Twice];

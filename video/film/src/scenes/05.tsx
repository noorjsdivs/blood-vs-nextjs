import { Ban, Calculator, Check, CircleHelp, Cookie, DoorClosed, Hammer, KeyRound, ListChecks, Lock, MinusSquare, ReceiptText, Save, ShieldCheck, Undo2, Users } from 'lucide-react';
import { cmd, code, type Scene } from '../Chapter';
import { Person } from '../draw';
import { Chip, display, Keep, Opening, Plate, Point, Rise, Room, row, Side } from '../kit';
import { arrive, clamp, glide, mix, useSeconds } from '../motion';
import { R } from '../results';
import { useScene } from '../scene';
import { Play } from '../Take';
import { color } from '../theme';

/** A thousand people around one last pair. */
function Crowd() {
  const now = useSeconds(), { said } = useScene(), start = said('thousand'), one = arrive(now, said('left') - 0.5, 0.9);
  return (
    <Room ground="blood">
      <Opening words={[['The most important', 'most'], '\n', ['function', 'function', color.blood]]} until="thousand" />
      <div style={{ position: 'relative', width: 1760, height: 760 }}>
        {Array.from({ length: 150 }, (_, k) => { const a = k * 2.39996, r = 235 + 29 * Math.sqrt(k), up = arrive(now, start + k * 0.008, 0.9); return <div key={k} style={{ position: 'absolute', left: 880 + Math.cos(a) * r * 1.62 - 20, top: 370 + Math.sin(a) * r * 0.68 - 20, opacity: up * 0.9, transform: `scale(${mix(up, 0.4, 1)})` }}><Person size={38} tint={k % 7 ? color.muted : color.text} /></div>; })}
        <div style={{ position: 'absolute', left: 880 - 200, top: 370 - 130, width: 400, height: 260, ...row, flexDirection: 'column', gap: 20, opacity: one, transform: `scale(${mix(one, 0.7, 1)})` }}><div style={{ width: 250, height: 92, background: `linear-gradient(rgba(0,0,0,.2),rgba(0,0,0,.2)) top/100% 34% no-repeat, ${color.lime}` }} /><div style={{ ...display, fontSize: 66 }}>1 pair left</div></div>
      </div>
      <Rise at="Who" style={{ ...display, fontSize: 84, marginTop: 6 }}>Who gets it?</Rise>
    </Room>
  );
}
const Tx = () => <Side title="sql.tx_write"><Point at="everything" until="lets" icon={Lock} tone="blood" title="All steps count as one" /><Point at="lets" icon={DoorClosed} tone="amber" title="One at a time" sub="Everybody else waits at the door" /></Side>;
const Ask = () => <Side title="Simple questions first"><Point at="shoe" until="do" icon={CircleHelp} tone="amber" title="Shoe, size, open?" /><Point at={['have', 1]} until="pressing" icon={ReceiptText} tone="blood" title="Do you have a pair?" sub="Then you get your old number" /><Keep at="pressing">Pressing twice doesn’t hurt.</Keep></Side>;
const Line = () => <Side title="The line that matters"><Chip size={33}>{'unsold = unsold - 1'}</Chip><Chip size={33}>{'AND unsold > 0'}</Chip><Point at="pair," until="isn't" icon={Check} tone="lime" title="There is one: it is yours" /><Point at="isn't" icon={Ban} tone="blood" title="There is none: too late" /></Side>;
/** The classic mistake, step by step: both read 1, both write 0, one pair is sold twice. */
function Mistake() {
  const now = useSeconds(), { said } = useScene(), read = glide(now, said('read', ) + 0, 0.01), r = glide(now, said(['read', 2]), 0.6), w = glide(now, said(['write', 2]), 0.6), bad = arrive(now, said('twice') - 0.5, 0.8);
  void read;
  return (
    <Room ground="blood">
      <div style={{ position: 'relative', width: 1560, height: 600 }}>
        <div style={{ position: 'absolute', left: 620, top: 130, width: 320 }}><Plate style={{ height: 320, ...row, flexDirection: 'column', gap: 6 }}><div style={{ fontSize: 34, color: color.muted, fontWeight: 600 }}>unsold</div><div style={{ ...display, fontSize: 190 }}>{w > 0.5 ? 0 : 1}</div></Plate></div>
        {[0, 1].map((k) => { const x = k ? 1120 : 60; return <div key={k}><Rise at="Two" style={{ position: 'absolute', left: x, top: 100, width: 380, ...row, flexDirection: 'column', gap: 14 }}><Person size={200} tint={k ? color.next : color.amber} /><div style={{ ...display, fontSize: 52, height: 60 }}>{w > 0.3 ? 'I write 0' : r > 0.3 ? 'I see 1' : ''}</div></Rise>
          <svg width={200} height={40} style={{ position: 'absolute', left: k ? 950 : 420, top: 270 }}><path d={k ? `M190 20H${190 - 180 * Math.max(r * (1 - w), w)}` : `M10 20H${10 + 180 * Math.max(r * (1 - w), w)}`} stroke={w > 0.1 ? color.blood : color.muted} strokeWidth={6} strokeLinecap="round" opacity={clamp(r * 4)} /></svg></div>; })}
      </div>
      <div style={{ ...display, fontSize: 88, opacity: bad, transform: `translateY(${(1 - bad) * 30}px)` }}>The same shoe, sold twice</div>
    </Room>
  );
}
const Number_ = () => <Side title="Your pair number"><Point at="count" until="save" icon={Calculator} tone="amber" title="Count what is sold" sub="That is your number" /><Point at="save" until="Either" icon={Save} tone="blood" title="Save the order" /><Keep at="Either">All of it happened, or none of it.</Keep></Side>;
const Ends = () => <Side title="Every possible end"><Point at="list" until="server" icon={ListChecks} tone="amber" title="Bought" sub="Sold, Already, TooLate, NotOpen" /><Point at="server" until="forget" icon={Check} tone="blood" title="match: each one" /><Keep at="forget">Forget one, and it doesn’t compile.</Keep></Side>;
const CookieSide = () => <Side title="Who are you?"><Point at="random" until="Scripts" icon={Cookie} tone="amber" title="A random shopper number" /><Point at="Scripts" until="check" icon={KeyRound} tone="blood" title="HttpOnly" sub="Scripts can’t read it" /><Point at="check" icon={ShieldCheck} tone="lime" title="check_csrf" sub="Only from our own page" /></Side>;
const Mine = () => <Side title="Only for you"><Point at="pair" until="somebody" icon={ReceiptText} tone="lime" title="Your pair page" /><Point at="somebody" icon={Ban} tone="blood" title="Somebody else" sub="Sees “not found”" /></Side>;
const BuildSide = () => <Side title="Build again"><Point at="build" until="now" icon={Hammer} tone="blood" title="The same command" /><Point at="somebody" icon={Users} tone="lime" title="Now somebody answers" /></Side>;
const Buy = () => <Play name="buy-blood" ground="blood" beats={[[0, 'ready'], ['forty-three,', 'pick'], ['buy.', 'buy'], ['Pair', 'mine']]} looks={[{ at: 'Size', to: 'wall', close: 1.4 }, { at: 'buy.', seconds: 1 }, { at: 'yours.', to: 'number', close: 1.35 }]} />;
const NoScript = () => <Play name="noscript-blood" ground="blood" beats={[[0, 'ready'], ['pick', 'pick'], [['buy.', 1], 'buy'], ['Pair', 'mine']]} looks={[{ at: 'Pair', to: 'number', close: 1.3 }, { at: "It's", seconds: 1 }]}><Off at="switch" /></Play>;
function Off({ at }: { at: string }) {
  const now = useSeconds(), { said } = useScene(), up = arrive(now, said(at), 0.8), off = glide(now, said(at) + 0.5, 0.45);
  return <div style={{ position: 'absolute', right: 190, top: 44, ...row, gap: 22, height: 84, padding: '0 30px', borderRadius: 42, background: color.ink, boxShadow: '0 0 0 2px rgba(244,245,240,.3), 0 20px 50px rgba(0,0,0,.5)', opacity: up, transform: `translateY(${(1 - up) * -40}px)`, fontSize: 32, fontWeight: 700 }}>JavaScript {off > 0.5 ? 'off' : 'on'}<span style={{ width: 84, height: 46, borderRadius: 23, background: `color-mix(in srgb, ${color.lime} ${100 - off * 100}%, ${color.rule})`, position: 'relative' }}><span style={{ position: 'absolute', left: mix(off, 42, 5), top: 5, width: 36, height: 36, borderRadius: 18, background: color.text }} /></span></div>;
}
void MinusSquare; void Undo2;
export { Off };
export const scenes: Scene[] = [
  Crowd,
  code({ open: [{ file: 'blood/server/db.blood', from: '/// Takes a pair' }], lit: [{ a: 'sql.tx_write', at: 'write' }], side: Tx }),
  code({ open: [{ file: 'blood/server/db.blood', from: '/// Takes a pair' }], lit: [{ a: 'let opens', b: '.NotOpen', at: 'Does', until: 'do' }, { a: 'let had', b: '.Already(pair)', at: 'do' }], side: Ask }),
  code({ open: [{ file: 'blood/server/db.blood', from: '/// Takes a pair' }], lit: [{ a: 'let taken', b: 'unsold > 0', at: 'line', until: "isn't" }, { a: 'taken is .None', at: "isn't" }], side: Line }),
  Mistake,
  code({ open: [{ file: 'blood/server/db.blood', from: '/// Takes a pair' }], lit: [{ a: 'sum(made) - sum', at: 'count', until: 'save' }, { a: 'INSERT INTO orders', at: 'save', until: 'Either' }, { a: 'sql.tx_write', b: '}?', at: 'Either' }], side: Number_ }),
  code({ open: [{ file: 'blood/server/db.blood', from: 'pub enum Bought' }, { file: 'blood/server/main.blood', from: 'let result = buy(', at: 'server' }], lit: [{ a: 'pub enum Bought', b: '}', at: 'Sold,', until: 'server' }, { file: 'blood/server/main.blood', a: 'let next = match', b: '.NoDrop', at: 'handle', until: 'forget' }, { file: 'blood/server/main.blood', a: '.TooLate', at: 'forget' }], side: Ends }),
  code({ open: [{ file: 'blood/server/main.blood', from: '/// A normal form post' }], lit: [{ a: 'let bytes', b: 'shopper = std.enc', at: 'random', until: 'Scripts' }, { a: 'HttpOnly', at: 'Scripts', until: 'check' }, { a: 'check_csrf', at: 'check' }], side: CookieSide }),
  code({ open: [{ file: 'blood/server/pages.blood', from: 'pub fn pair_page' }], lit: [{ a: 'pub fn pair_page', at: 'pair' }], side: Mine }),
  cmd({ where: 'blood', side: BuildSide, lines: R.term.buy }),
  Buy, NoScript,
];

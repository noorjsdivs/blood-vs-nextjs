import { Bell, Clock, Ear, Hammer, HeartPulse, KeyRound, Lock, Plug, Radio, RefreshCw, Router, Send, ShieldCheck, Timer, Volume2, WifiOff } from 'lucide-react';
import { cmd, code, type Scene } from '../Chapter';
import { center, Chip, Count, display, Keep, Opening, Plate, Point, Rise, Room, row, Side } from '../kit';
import { arrive, clamp, glide, mix, useSeconds } from '../motion';
import { Pair } from '../Pair';
import { R } from '../results';
import { useScene } from '../scene';
import { color } from '../theme';

const Silent = () => <Pair name="two-silent" ground="blood" beats={[[0, 'ready'], [['buy', 1], 'buy'], ['nothing', 'after']]} look="wrong," />;
function Flood() {
  const now = useSeconds(), { said } = useScene(), grow = glide(now, said('times'), 1.5);
  const part = (at: string, n: string, text: string) => <Rise at={at}><Plate style={{ ...center, width: 400, height: 300, gap: 8 }}><div style={{ ...display, fontSize: 130 }}>{n}</div><div style={{ fontSize: 36, color: color.muted, fontWeight: 600 }}>{text}</div></Plate></Rise>;
  return (
    <Room ground="blood">
      <Opening words={[['Every window,', 'window'], '\n', ['about every sale?', 'sale.', color.blood]]} until="hundred" />
      <div style={{ ...row, gap: 44 }}>{part('hundred', '100', 'sales')}<Rise at="times" style={{ ...display, fontSize: 130 }}>×</Rise>{part('windows.', '1,000', 'windows')}</div>
      <Rise at={['hundred', 2]} style={{ ...display, fontSize: 200, marginTop: 50 }}><Count to={100000} at={['hundred', 2]} /></Rise>
      <Rise at="messages," far={16} style={{ fontSize: 46, color: color.muted, fontWeight: 600 }}>messages, and most of them are already old</Rise>
      <div style={{ opacity: grow * 0 }} />
    </Room>
  );
}
const Mark = () => <Side title="Marks and a heartbeat"><Point at="mark." until="every" icon={Bell} tone="amber" title="A sale leaves a mark" /><Point at="every" until="reads" icon={HeartPulse} tone="blood" title="Every 50 ms" sub="Is there a mark?" /><Point at="reads" icon={Send} tone="lime" title="One read, one message" sub="For everybody" /></Side>;
/** Ten sales fall into one beat, and one message leaves. */
function Beat() {
  const now = useSeconds(), { said } = useScene(), start = said('ten'), one = glide(now, said('one'), 0.7), send = glide(now, said('message.'), 0.8);
  return (
    <Room ground="blood">
      <div style={{ position: 'relative', width: 1640, height: 560 }}>
        {Array.from({ length: 10 }, (_, k) => { const up = arrive(now, start + k * 0.06, 0.7), x = mix(one, 90 + (k % 5) * 92, 690), y = mix(one, 170 + Math.floor(k / 5) * 110, 240); return <div key={k} style={{ position: 'absolute', left: x, top: y, width: 74, height: 42, background: color.bar, opacity: up * (1 - clamp(one * 3 - 2)), transform: `translateY(${(1 - up) * -60}px)` }} />; })}
        <div style={{ position: 'absolute', left: 560, top: 100, width: 320, height: 320, borderRadius: 160, ...center, background: color.slab, boxShadow: `0 0 0 ${6 + 10 * Math.max(0, Math.sin(now * 9)) ** 8}px ${color.blood}` }}><HeartPulse size={100} color={color.blood} /><div style={{ ...display, fontSize: 60 }}>50 ms</div></div>
        <div style={{ position: 'absolute', left: mix(send, 800, 980), top: 222, opacity: clamp(send * 3), ...center, width: 130, height: 84, borderRadius: 14, background: color.lime, color: color.ink }}><Send size={46} /></div>
        {Array.from({ length: 15 }, (_, k) => { const lit = glide(now, said('message.') + 0.55 + (k % 5) * 0.03, 0.3); return <div key={k} style={{ position: 'absolute', left: 1180 + (k % 5) * 92, top: 130 + Math.floor(k / 5) * 96, width: 76, height: 62, borderRadius: 8, background: `color-mix(in srgb, ${color.lime} ${lit * 70}%, ${color.slab})`, boxShadow: `inset 0 0 0 2px ${color.bar}` }} />; })}
      </div>
      <Rise at="nobody" style={{ ...display, fontSize: 78 }}>50 ms at most. Nobody can see that.</Rise>
    </Room>
  );
}
const Hub = () => <Side title="Ready in the framework"><Point at="hub" until="ticker" icon={Radio} tone="blood" title="http.SseHub" sub="Knows every open connection" /><Point at="ticker" until="lock" icon={Timer} tone="amber" title="http.Ticker" sub="Calls us again and again" /><Point at="lock" icon={Lock} tone="plain" title="Mutex" sub="One at a time at the marks" /></Side>;
const LiveAddress = () => <Side title="The live address"><Point at="connects," until="lost" icon={Plug} tone="blood" title="First, the current stock" sub="Sent at once" /><Point at="lost" icon={RefreshCw} tone="lime" title="Back after a break" sub="Up to date in one message" /></Side>;
const LiveMsg = () => <Side title="Msg.Live"><Point at="open," until="new" icon={Plug} tone="lime" title="Open" /><Point at="new" until="lost." icon={Radio} tone="amber" title="Event: new stock" /><Point at="lost." until="store" icon={WifiOff} tone="blood" title="Retrying" sub="“Stock may be out of date.”" /><Keep at="store">A store shouldn’t lie.</Keep></Side>;
const OneLine = () => <Side title="The whole live connection"><Chip size={36} tone="blood">sub.events</Chip><Point at="address," until="Connecting" icon={Router} tone="amber" title="This address" sub="For the event “stock”" /><Point at="Connecting" icon={RefreshCw} tone="lime" title="Connecting again" sub="The framework does it" /></Side>;
const Say = () => <Side title="Msg.Say"><Point at="screen" until="most" icon={Ear} tone="amber" title="For screen readers" /><Point at="most" until="Nobody" icon={Clock} tone="blood" title="At most every 10 seconds" /><Point at="Nobody" icon={Volume2} tone="plain" title="Not every single sale" /></Side>;
const Restock = () => <Side title="Restock"><Point at="secret" until="puts" icon={KeyRound} tone="amber" title="A secret key" sub="Only for the owner" /><Point at="puts" icon={RefreshCw} tone="lime" title="All 100 pairs are back" /></Side>;
const WithKey = () => <Side title="Start it with a key"><Chip size={34} tone="amber">HUNDRED_KEY=demo</Chip><Point at="Open" icon={Hammer} tone="blood" title="Two windows again" /></Side>;
const Live = () => <Pair name="two-blood" ground="blood" beats={[[0, 'ready'], ['buy', 'buy'], ['falls', 'after']]} look="right." />;
void ShieldCheck;
export const scenes: Scene[] = [
  Silent, Flood,
  code({ open: [{ file: 'blood/server/pulse.blood' }, { file: 'blood/server/pulse.blood', from: 'pub layer Beat', at: 'every' }], lit: [{ a: 'fn changed(id: i64)', at: 'mark.', until: 'every' }, { a: 'fn on_tick', b: '.Continue', at: 'heartbeat', until: 'reads' }, { a: 'let stock = load_stock', at: 'reads', until: 'sends' }, { a: 'SseHub.publish', at: 'sends' }], side: Mark }),
  Beat,
  code({ open: [{ file: 'blood/server/pulse.blood', from: 'pub layer Beat' }, { file: 'blood/server/pulse.blood', from: 'pub layer Pulse.Memory', at: 'And' }], lit: [{ a: 'SseHub.publish', at: 'hub', until: 'ticker' }, { a: 'pub layer Beat: http.Ticker', at: 'ticker', until: 'And' }, { a: 'std.sync.Mutex.new', at: 'lock' }], side: Hub }),
  code({ open: [{ file: 'blood/server/main.blood', from: '/// Opens a live stream' }, { file: 'blood/server/db.blood', from: 'pub fn load_stock', at: 'So' }], lit: [{ a: 'sse_subscribe', at: 'address.', until: 'current' }, { a: 'push_to', at: 'current', until: 'So' }], side: LiveAddress }),
  code({ open: [{ file: 'blood/ui/wall.blood', from: 'pub fn on(' }], lit: [{ a: '.Open =>', at: 'open,', until: 'new' }, { a: '.Event {', b: '},', at: 'new', until: 'lost.' }, { a: '.Retrying(_)', at: 'lost.' }], side: LiveMsg }),
  code({ open: [{ file: 'blood/ui/wall.blood', from: 'pub fn listen' }], lit: [{ a: 'sub.events("live"', b: '.Live(move ev)', at: 'line' }], side: OneLine, cut: { shot: 'mdn-sse', at: 'Connecting', until: 'job.' } }),
  code({ open: [{ file: 'blood/ui/wall.blood', from: 'pub fn listen' }], lit: [{ a: 'sub.after("say"', at: 'most' }], side: Say }),
  code({ open: [{ file: 'blood/server/main.blood', from: 'priv fn refill' }, { file: 'blood/server/db.blood', from: 'pub fn restock', at: 'puts' }], lit: [{ a: 'req.bearer()', at: 'secret', until: 'puts' }, { file: 'blood/server/db.blood', a: 'UPDATE stock SET unsold = made', at: 'puts' }], side: Restock }),
  cmd({ where: 'blood', side: WithKey, lines: R.term.live }),
  Live,
];

import { Bell, DoorOpen, Ear, Globe, HeartPulse, History, KeyRound, LogOut, Megaphone, MonitorX, Plug, RefreshCw, Scissors, Shrink, Users } from 'lucide-react';
import { cmd, code, type Scene } from '../Chapter';
import { center, Chip, display, Keep, Opening, Plate, Point, Rise, Room, row, Side } from '../kit';
import { arrive, glide, mix, useSeconds } from '../motion';
import { Pair } from '../Pair';
import { R } from '../results';
import { useScene } from '../scene';
import { color } from '../theme';

const Nothing = () => <Room ground="next"><Rise at="connection." style={{ ...display, fontSize: 110, marginBottom: 60 }}>The live connection</Rise><div style={{ ...row, gap: 50 }}>{[['A hub', 'nothing'], ['A ticker', 'nothing']].map(([t, at], k) => <Rise key={t} at={k ? 'ready' : at!}><div style={{ ...center, width: 460, height: 260, borderRadius: 28, border: `4px dashed ${color.bar}`, ...display, fontSize: 64, color: color.muted }}>{t}<div style={{ fontSize: 32, fontWeight: 600, letterSpacing: 0, marginTop: 10 }}>Not here</div></div></Rise>)}</div><Rise at="sixty" style={{ ...display, fontSize: 76, marginTop: 60 }}>So we write it: about 60 lines</Rise></Room>;
const Rooms = () => <Side title="Rooms and a heartbeat"><Point at="mark," until="room," icon={Bell} tone="amber" title="A sale leaves a mark" /><Point at="room," until="connects," icon={Users} tone="next" title="A room for each shoe" sub="A set of open windows" /><Point at="connects," until="empty," icon={DoorOpen} tone="lime" title="Join, and leave" /><Point at="empty," icon={HeartPulse} tone="plain" title="Empty? Stop the heartbeat" /></Side>;
/** Two bundles with a list each. The sale never reaches the windows. */
function Bundles() {
  const now = useSeconds(), { said } = useScene(), apart = glide(now, said('two') - 0.2, 0.9);
  const box = (at: string, title: string, k: number) => <Rise at={at} style={{ transform: undefined }}><Plate tint={color.next} lit={apart * 0.6} style={{ ...center, width: 620, height: 430, gap: 34, transform: `translateX(${(k ? 1 : -1) * mix(apart, -20, 34)}px)` }}><div style={{ ...display, fontSize: 52 }}>{title}</div><div style={{ ...center, width: 380, height: 170, borderRadius: 18, border: `3px dashed ${color.bar}`, fontSize: 32, color: color.muted, fontWeight: 600 }}>Its own list<span style={{ marginTop: 12 }}><Chip size={28} tone="amber">{k ? '3 windows' : '0 windows'}</Chip></span></div></Plate></Rise>;
  return <Room ground="next"><Opening words={[['Each route', 'each'], ['on its own', 'own.', color.next]]} from="bundles" until="sells" /><Rise at="global." style={{ marginBottom: 54 }}><Chip size={60} tone="next">globalThis</Chip></Rise><div style={{ ...row }}>{box('sells', 'Sells a pair', 0)}{box('holds', 'Holds the windows', 1)}</div><Rise at="different" style={{ ...display, fontSize: 70, marginTop: 50 }}>Two different bundles</Rise></Room>;
}
const Shared = () => <Side title="One list for both"><Point at="normal" until="share" icon={MonitorX} tone="amber" title="A normal variable" sub="You sell, and nobody hears" /><Point at="both" icon={Globe} tone="lime" title="globalThis" sub="A place that both share" /></Side>;
const Slow = () => <Side title="A window that sleeps"><Point at="stopped" until="pile" icon={MonitorX} tone="plain" title="It doesn’t read anymore" /><Point at="pile" until="drop" icon={History} tone="amber" title="Messages pile up" /><Point at="drop" icon={LogOut} tone="lime" title="So we drop it" sub="It comes back, with the current stock" /></Side>;
const Header = () => <Side title="One small header"><Chip size={36} tone="lime">no-transform</Chip><Point at="compresses" until="lumps." icon={Shrink} tone="next" title="Without it: compressed" sub="And held back for that" /><Keep at="lumps.">Your live page would arrive in lumps.</Keep></Side>;
const Hook = () => <Side title="useStock"><Point at="effect" until="message" icon={Plug} tone="next" title="Open, and close again" /><Point at="message" until="ignore" icon={Bell} tone="amber" title="Take the new stock" /><Point at="ignore" icon={Scissors} tone="lime" title="Ignore what is older" /></Side>;
const Again = () => <Side title="The rest of the hook"><Point at="again" until="announcement" icon={RefreshCw} tone="next" title="Connect again" sub="After an error, that is our job" /><Point at="announcement" icon={Ear} tone="amber" title="For screen readers" sub="At most every 10 seconds" /></Side>;
const Restock = () => <Side title="Restock, and the mark"><Point at="restocking," until="line" icon={KeyRound} tone="amber" title="The same secret key" /><Point at="line" icon={Megaphone} tone="lime" title="markChanged" sub="One new line after a sale" /></Side>;
const Start = () => <Side title="Start it with the key"><Chip size={34} tone="amber">HUNDRED_KEY=demo</Chip></Side>;
const Live = () => <Pair name="two-next" ground="next" beats={[[0, 'ready'], ['buy', 'buy'], ['falls', 'after']]} look="right." />;
void arrive;
export const scenes: Scene[] = [
  Nothing,
  code({ open: [{ file: 'next/lib/live.ts' }, { file: 'next/lib/live.ts', from: 'function openRoom', at: 'connects,' }], lit: [{ a: 'room.changed = true', at: 'mark,', until: 'fifty' }, { a: 'function beat', b: 'else client.enqueue', at: 'fifty', until: 'room,' }, { a: 'type Room', at: 'room,', until: 'connects,' }, { a: 'room.clients.add(client)', at: 'connects,', until: 'leave,' }, { a: 'room.clients.delete(client)', at: 'leave,', until: 'empty,' }, { a: 'if (room.clients.size === 0', b: 'rooms.delete', at: 'empty,' }], side: Rooms }),
  Bundles,
  code({ open: [{ file: 'next/lib/live.ts' }], lit: [{ a: 'const store = globalThis', b: 'const rooms', at: 'list' }], side: Shared }),
  code({ open: [{ file: 'next/lib/live.ts', from: 'function beat' }], lit: [{ a: '// A window that stopped', b: 'client.error(new Error("client to', at: 'stopped' }], side: Slow }),
  code({ open: [{ file: 'next/app/api/drops/[slug]/live/route.ts' }], lit: [{ a: 'headers: { "Content-Type"', at: 'header.' }], side: Header }),
  code({ open: [{ file: 'next/app/drops/[slug]/use-stock.ts' }], lit: [{ a: 'new EventSource(', at: 'opens', until: 'closes' }, { a: 'source.close();', at: 'closes', until: 'message' }, { a: 'addEventListener("stock"', b: 'setShelf(', at: 'message', until: 'ignore' }, { a: 'if (version < shelf.version', at: 'ignore' }], side: Hook }),
  code({ open: [{ file: 'next/app/drops/[slug]/use-stock.ts' }, { file: 'next/app/drops/[slug]/use-stock.ts', from: '// Announces the stock', at: 'announcement' }], lit: [{ a: 'source.onerror', b: 'setTimeout(connect', at: 'again', until: 'announcement' }, { a: 'const announce', b: 'return () => clearTimeout(timer)', at: 'announcement' }], side: Again }),
  code({ open: [{ file: 'next/app/api/drops/[slug]/restock/route.ts' }, { file: 'next/app/api/drops/[slug]/buy/route.ts', at: 'sells' }], lit: [{ a: 'authorization', at: 'key.', until: 'sells' }, { file: 'next/app/api/drops/[slug]/buy/route.ts', a: 'markChanged(result.id)', at: 'line' }], side: Restock }),
  cmd({ where: 'next', side: Start, lines: R.term.devkey }),
  Live,
];

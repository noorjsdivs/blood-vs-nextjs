import { Check, Cpu, Database, Link2, Palette, ShieldCheck, Table2, Type, Users } from 'lucide-react';
import { siNodedotjs, siTailwindcss } from 'simple-icons';
import { cmd, code, type Scene } from '../Chapter';
import { Arrow, Folder, Mark, Name, Tile } from '../draw';
import { Chip, display, Drop, Keep, Logo, Plate, Point, Rise, Room, row, Shoe, Side, Wall } from '../kit';
import { arrive, glide, mix, useSeconds } from '../motion';
import { useScene } from '../scene';
import { color } from '../theme';

const Tools = () => (
  <Room>
    <Rise at="Mac" style={{ ...row, gap: 24, ...display, fontSize: 84, marginBottom: 64 }}><Cpu size={84} /> A Mac with an Apple chip</Rise>
    <div style={{ ...row, gap: 34 }}>
      <Tile at="Blood" until="Then" art={<Drop size={110} />} title="Blood" sub="0.0.28" tint={color.blood} />
      <Tile at="Node" until="Tailwind" art={<Logo path={siNodedotjs.path} size={110} fill="#8cc84b" />} title="Node" sub="Version 26" tint="#8cc84b" />
      <Tile at="Tailwind" until="last" art={<Logo path={siTailwindcss.path} size={110} fill="#38bdf8" />} title="Tailwind" sub="One file, no npm" tint="#38bdf8" />
      <Tile at="linker" icon={Link2} title="A linker" sub="It comes with Rust" tint={color.amber} />
    </div>
  </Room>
);
const Exact = () => <Side title="Exactly this version"><Chip size={54} tone="blood">0.0.28</Chip><Keep at="language">Blood changes fast. Newer versions may not build this code.</Keep></Side>;
function Same() {
  const now = useSeconds(), { said } = useScene(), open = glide(now, said('make'), 0.9);
  const half = (at: string, title: string, kids: React.ReactNode) => <Rise at={at} far={70}><Plate style={{ width: 600, height: 470, padding: 36, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between' }}><div style={{ ...display, fontSize: 56 }}>{title}</div>{kids}</Plate></Rise>;
  return (
    <Room>
      <div style={{ opacity: arrive(now, said('Now'), 0.9), marginBottom: 20 }}><Folder size={250} open={open} /></div>
      <div style={{ ...row, gap: 50 }}>
        {half('design', 'The design', <><div style={{ ...row, gap: 18 }}>{[color.ink, color.text, color.bar, color.lime, '#8ecbff', '#ff6a57'].map((c, k) => { const up = arrive(now, said('colors') + k * 0.08, 0.7); return <div key={c} style={{ width: 62, height: 62, borderRadius: 31, background: c, boxShadow: '0 0 0 2px rgba(244,245,240,.3)', transform: `scale(${up})` }} />; })}<Rise at="fonts" far={16} style={{ ...display, fontSize: 84 }}>Aa</Rise></div><Rise at="boxes" far={20}><Wall width={430} box={8} labels={false} /></Rise></>)}
        {half('data', 'The data', <><Rise at="tables" far={20} style={{ ...row, gap: 20 }}>{['drops', 'stock', 'orders'].map((t) => <Chip key={t} tone="amber" size={30}>{t}</Chip>)}</Rise><div style={{ ...row, gap: 12 }}>{['switchback', 'paperboy', 'nightbus', 'lowtide'].map((s, k) => { const up = arrive(now, said('four') + k * 0.1, 0.8); return <div key={s} style={{ opacity: up, transform: `translateY(${(1 - up) * 26}px)`, background: ['#8ecbff', '#ffb347', '#ff6a57', '#ffb3c7'][k], borderRadius: 14, padding: '26px 8px' }}><Shoe name={s} width={110} /></div>; })}</div></>)}
      </div>
    </Room>
  );
}
function Shared() {
  const now = useSeconds(), { said } = useScene(), g = glide(now, said('read') - 0.2, 0.9), lock = arrive(now, said('accident') - 0.3, 0.8);
  return (
    <Room>
      <div style={{ position: 'relative', width: 1500, height: 620 }}>
        <svg width={1500} height={620} style={{ position: 'absolute', inset: 0 }}>{[-1, 1].map((d) => <path key={d} d={`M750 250 C750 400 ${750 + d * 420} 300 ${750 + d * 420} 430`} fill="none" stroke={color.bar} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - g} />)}</svg>
        <Rise at="Copy" style={{ position: 'absolute', left: 480, top: 0 }}><Plate style={{ ...row, width: 540, height: 250, gap: 40 }}><Palette size={100} color={color.amber} /><Database size={100} color={color.amber} /></Plate></Rise>
        {(['blood', 'next'] as const).map((s, k) => <Rise key={s} at={k ? 'Next' : 'Blood'} style={{ position: 'absolute', left: k ? 950 : 110, top: 430 }}><Plate style={{ ...row, width: 440, height: 170 }}><Name side={s} size={74} /></Plate></Rise>)}
      </div>
      <div style={{ ...display, fontSize: 64, opacity: lock, transform: `translateY(${(1 - lock) * 30}px)` }}>The same files for both stores</div>
    </Room>
  );
}
const Tables = () => <Side title="Three tables"><Point at="Drops" until="stock" icon={Type} tone="amber" title="drops" sub="The shoes" /><Point at="stock" until="orders" icon={Table2} tone="amber" title="stock" sub="One row for each size" /><Point at="orders" icon={Users} tone="amber" title="orders" sub="Each one has a pair number" /></Side>;
const Net = () => <Side title="The last safety net"><Chip tone="lime" size={36}>{'unsold >= 0'}</Chip><Point at="mistake" icon={ShieldCheck} tone="lime" title="The database says no" sub="Even if our code has a mistake" /></Side>;
void [Arrow, Check, Mark, mix];
export const scenes: Scene[] = [
  Tools,
  cmd({ where: '~', side: Exact, lines: [{ cmd: 'curl -fsSL https://blood-lang.org/install.sh \\', at: 'Install' }, { text: '    | sh -s -- --version 0.0.28', at: 'version', lit: 'version', color: '#fff' }, { cmd: 'blood --version', at: 'language' }, { text: 'blood 0.0.28 (#43475fb3, store vintage #b6a0044a)', at: 'makers', color: color.lime }] }),
  Same, Shared,
  code({ open: [{ file: 'shared/schema.sql' }], lit: [{ a: 'CREATE TABLE drops', b: ');', at: 'Drops', until: 'stock' }, { a: 'CREATE TABLE stock', b: ');', at: 'stock', until: 'orders' }, { a: 'CREATE TABLE orders', b: 'UNIQUE (drop_id', at: 'orders' }], side: Tables }),
  code({ open: [{ file: 'shared/schema.sql' }], lit: [{ a: 'unsold INTEGER NOT NULL CHECK', at: 'line' }], side: Net }),
];

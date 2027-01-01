import { Keyboard, Swords, ToggleLeft, WifiOff } from 'lucide-react';
import { type Scene } from '../Chapter';
import { Name, Term } from '../draw';
import { center, Count, display, Plate, Rise, Room, row, Tick } from '../kit';
import { arrive, during, glide, mix, useSeconds } from '../motion';
import { R } from '../results';
import { useScene } from '../scene';
import { Still } from '../Take';
import { color } from '../theme';
import { fill } from '../stage';
const Two = () => <Room ground="win"><div style={{ ...row, gap: 60 }}>{(['blood', 'next'] as const).map((s, k) => <Rise key={s} at={k ? 'both' : 0}><Still name={`wall-${s}`} frame="open" width={800} /><div style={{ marginTop: 26 }}><Name side={s} size={60} /></div></Rise>)}</div><Rise at="same." style={{ ...display, fontSize: 80, marginTop: 44 }}>Do they really do the same?</Rise></Room>;
function Tests() {
  const items = [['buys,', 'Buying'], ['fights', 'The last pair'], ['loses', 'No connection'], ['keyboard,', 'Only the keyboard'], ['switches', 'No JavaScript']] as const;
  return <Room ground="win"><div style={{ ...row, gap: 40 }}><Term where="tests" width={1130} height={800} size={22} lines={R.term.tests as never} /><div style={{ display: 'grid', gap: 20 }}>{items.map(([at, t], k) => <Rise key={t} at={at} far={26}><Plate style={{ display: 'flex', alignItems: 'center', gap: 24, width: 560, height: 124, padding: '0 30px' }}><span style={{ width: 60, height: 60, borderRadius: 30, background: color.lime, ...row }}>{[<Tick key={0} size={38} />, <Swords key={1} size={34} color={color.ink} />, <WifiOff key={2} size={34} color={color.ink} />, <Keyboard key={3} size={34} color={color.ink} />, <ToggleLeft key={4} size={34} color={color.ink} />][k]}</span><span style={{ ...display, fontSize: 46 }}>{t}</span></Plate></Rise>)}</div></div></Room>;
}
/** The page slides over its design, and the little that differs lights up. */
function Pictures() {
  const now = useSeconds(), { said } = useScene(), over = glide(now, said('compared'), 1.5), dots = arrive(now, said('four'), 0.7), scan = during(now, said('pixel'), said("That's") + 0.3, 0.3), line = glide(now, said('pixel'), 1.6);
  return (
    <Room ground="win">
      <div style={{ position: 'relative', width: 1640, height: 560 }}>
        <div style={{ position: 'absolute', left: mix(over, 0, 360), top: 30 }}><Still name="wall-blood" frame="open" width={920} /></div>
        <div style={{ position: 'absolute', left: mix(over, 720, 360), top: 30, opacity: mix(over, 1, 0.55) * arrive(now, said('eight') - 0.4, 0.8) }}><Still name="wall-next" frame="open" width={920} /></div>
        <div style={{ position: 'absolute', left: 360 + 920 * line, top: 10, width: 6, height: 556, background: color.lime, opacity: scan }} />
        <div style={{ ...fill, opacity: dots }}>{[[640, 210], [652, 210], [1010, 380], [1022, 380]].map(([x, y]) => <div key={x} style={{ position: 'absolute', left: x! - 8, top: y! - 8, width: 16, height: 16, background: '#ff3d8b', boxShadow: `0 0 0 ${6 + 5 * Math.sin(now * 5)}px rgba(255,61,139,.35)` }} />)}</div>
      </div>
      <div style={{ ...row, gap: 40, marginTop: 30 }}>{([[8, 'eight', 'window sizes'], [240, ['two', 1], 'pictures for each store'], [4, 'four', 'pixels: the biggest difference']] as const).map(([n, at, t]) => <Rise key={t} at={at as never}><Plate style={{ ...center, width: 500, height: 200, gap: 4 }}><div style={{ ...display, fontSize: 96 }}><Count to={n} at={at as never} seconds={0.8} /></div><div style={{ fontSize: 30, color: color.muted, fontWeight: 600 }}>{t}</div></Plate></Rise>)}</div>
    </Room>
  );
}
export const scenes: Scene[] = [Two, Tests, Pictures];

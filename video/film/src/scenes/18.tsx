import { Server, Smartphone } from 'lucide-react';
import { type Scene } from '../Chapter';
import { center, display, Opening, Plate, Rise, Room, row } from '../kit';
import { Two } from '../Measure';
import { clamp, glide, useSeconds } from '../motion';
import { useScene } from '../scene';
import { Play } from '../Take';
import { color } from '../theme';
/** Both stores load through the same slow connection. From the moment it starts, it runs as it really did. */
const Slow = () => <Play name="slow-hidden" ground="ink" beats={[[0, 'ready'], ['Look', 'go'], ['moment', 'one']]} looks={[{ at: 'moment', to: [800, 640], close: 1.35, seconds: 1.4 }]} />;
function Parcel() {
  const now = useSeconds(), { said } = useScene(), start = said('hundred'), g = clamp((now - start) / (said('second.') + 0.25 - start)), off = glide(now, start - 0.4, 0.4);
  return <Room ground="win"><div style={{ ...row, gap: 40 }}>
    <Rise at={0.1}><Plate style={{ ...center, width: 330, height: 400, gap: 24 }}><Server size={140} strokeWidth={1.6} /><div style={{ ...display, fontSize: 48 }}>Server</div></Plate></Rise>
    <div style={{ position: 'relative', width: 860, height: 400 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 198, height: 6, borderRadius: 3, background: color.rule }} /><div style={{ position: 'absolute', left: 0, width: 860 * g, top: 198, height: 6, borderRadius: 3, background: color.amber }} />
      <div style={{ position: 'absolute', left: 640 * g, top: 130, width: 220, height: 142, borderRadius: 18, background: color.amber, color: color.ink, ...row, ...display, fontSize: 54, opacity: off }}>100 kB</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 20, ...display, fontSize: 84, opacity: off, fontVariantNumeric: 'tabular-nums' }}>{(0.5 * g).toFixed(2)} s</div>
    </div>
    <Rise at={0.1}><Plate style={{ ...center, width: 330, height: 400, gap: 24 }}><Smartphone size={140} strokeWidth={1.6} /><div style={{ ...display, fontSize: 48 }}>Slow mobile</div></Plate></Rise>
  </div><Rise at="size" style={{ ...display, fontSize: 84, marginTop: 70 }}>Here, the size of the code counts</Rise></Room>;
}
const Times = () => <Room ground="win"><Opening words={[['The real times,', 'real'], '\n', ['one store at a time', 'one', color.blood]]} until="Until" /><div style={{ display: 'grid', gap: 64 }}><Two name="visible" title="Until you see the page" at="Until" blood="four" next="three" win="win" unit="s" digits={1} /><Two name="live" title="Until the stock is live" at={['until', 2]} blood="two" next="nine." win="goes" unit="s" digits={1} /></div></Room>;
export const scenes: Scene[] = [Slow, Slow, Parcel, Times];

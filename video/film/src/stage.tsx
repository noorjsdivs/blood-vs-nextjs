/** The grounds, and how one scene takes the place of another. */
import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import { clamp, glide, mix, useSeconds } from './motion';
import { color, font } from './theme';

export const fill: CSSProperties = { position: 'absolute', inset: 0 };
/** Everything that matters stays above this line. The subtitles live below it. */
export const FLOOR = 930;

/** Each ground is a loop of 12 seconds from tools/grounds.mjs: blood that flows, a flight through a vein, or the same liquid in blue. */
const GROUNDS = {
  vein: ['vein', 'radial-gradient(1250px 720px at 50% 46%, rgba(38,2,6,.66), rgba(24,1,4,.30) 70%, rgba(12,0,2,.52))', '#ff8a7d'],
  blood: ['plasma', 'linear-gradient(rgba(10,1,3,.02), rgba(10,1,3,.16) 60%, rgba(8,1,2,.52))', '#ff554b'],
  ink: ['plasma', 'linear-gradient(rgba(9,3,5,.38), rgba(8,2,4,.58))', '#ff554b'],
  win: ['plasma', 'linear-gradient(rgba(9,3,5,.26), rgba(8,2,4,.52))', '#ff554b'],
  next: ['abyss', 'linear-gradient(rgba(1,5,12,.14), rgba(1,4,10,.30) 60%, rgba(1,3,8,.60))', '#8ecbff'],
} as const;
export type GroundName = keyof typeof GROUNDS;
export const accentOf = (name: GroundName) => GROUNDS[name][2];
/** The color of the thin lights on glass, which belongs to the ground they stand on. */
export const Accent = createContext<string>('#ff554b');
const LOOP = 720;

export function Ground({ name = 'ink', still = false }: { name?: GroundName; still?: boolean }) {
  const now = useSeconds(), [film, shade, tint] = GROUNDS[name], f = still ? 200 : (Math.floor(now * 60 + 0.001) % LOOP) + 1;
  return (
    <div style={{ ...fill, background: '#0a0203', overflow: 'hidden' }}>
      <img alt="" src={`/grounds/${film}/${String(f).padStart(4, '0')}.jpg`} style={{ ...fill, width: 1920, height: 1080 }} />
      <div style={{ ...fill, background: shade }} />
      <Lab tint={tint} now={still ? 0 : now} />
    </div>
  );
}
/** The instrument we look through: a fine grid, a ruler on both sides, and a light that passes slowly. */
function Lab({ tint, now }: { tint: string; now: number }) {
  const run = (now * 9) % 120, y = ((now / 11) % 1) * 1500 - 300;
  return (
    <svg width={1920} height={1080} style={fill}>
      <defs>
        <pattern id="lab-dots" width={60} height={60} patternUnits="userSpaceOnUse"><path d="M30 27v6M27 30h6" stroke={tint} strokeWidth={1.2} /></pattern>
        <radialGradient id="lab-fade" cx="50%" cy="46%" r="62%"><stop offset="35%" stopColor="#000" /><stop offset="100%" stopColor="#fff" /></radialGradient>
        <mask id="lab-mask"><rect width={1920} height={1080} fill="url(#lab-fade)" /></mask>
        <linearGradient id="lab-scan" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={tint} stopOpacity={0} /><stop offset=".94" stopColor={tint} stopOpacity={0.09} /><stop offset="1" stopColor={tint} stopOpacity={0.02} /></linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#lab-dots)" opacity={0.34} mask="url(#lab-mask)" />
      <rect x={0} y={y} width={1920} height={300} fill="url(#lab-scan)" />
      <g stroke={tint} strokeWidth={1.6} opacity={0.5}>{[0, 1].map((side) => Array.from({ length: 47 }, (_, k) => { const at = k * 24 - 24 + (side ? run : 120 - run) % 120, long = k % 5 === 0 ? 16 : 7; return <path key={`${side}${k}`} d={side ? `M1920 ${at}h${-long}` : `M0 ${at}h${long}`} opacity={0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, Math.max(0, at / 1080)))} />; }))}</g>
      <g fill="none" stroke={tint} strokeWidth={2} opacity={0.55}><path d="M26 62V26h36M1858 26h36v36M26 1018v36h36M1858 1054h36v-36" /></g>
    </svg>
  );
}
/** Rings of an instrument that turn slowly behind what matters. */
export function Orbit({ size, x = 960, y = 440, tint, shown = 1 }: { size: number; x?: number; y?: number; tint?: string; shown?: number }) {
  const now = useSeconds(), own = useContext(Accent), c = tint ?? own;
  const ring = (r: number, dash: string, wide: number, turn: number, o: number) => <circle r={r} fill="none" stroke={c} strokeWidth={wide} strokeDasharray={dash} pathLength={360} opacity={o} transform={`rotate(${turn})`} />;
  return (
    <svg width={size} height={size} viewBox="-500 -500 1000 1000" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: shown, overflow: 'visible', transform: `scale(${mix(shown, 0.82, 1)})` }}>
      {ring(486, '0.5 2.5', 16, now * 3, 0.5)}{ring(452, '74 16', 2.5, -now * 7, 0.75)}{ring(414, '28 8 4 8', 7, now * 11, 0.4)}{ring(372, '360', 1.4, 0, 0.5)}{ring(356, '1 9', 12, -now * 5, 0.6)}
      <g transform={`rotate(${now * 22})`}><circle cy={-452} r={10} fill={c} /><circle cy={452} r={5} fill={c} /></g>
    </svg>
  );
}

export type Enter = 'left' | 'up' | 'fade' | 'none';
export const TURN = 0.85;

/** A scene comes in over the one before it, which steps back a little. Both move once. */
export function Turn({ from, to, enter, leave, children }: { from: number; to: number; enter: Enter; leave: Enter; children: ReactNode }) {
  const now = useSeconds();
  if (now < from || now >= to + TURN) return null;
  const came = enter === 'none' ? 1 : glide(now, from, TURN);
  const went = leave === 'none' ? 0 : glide(now, to, TURN);
  const inside = enter === 'left' || enter === 'up' ? 1 - came : 0;
  const back = leave === 'left' || leave === 'up' ? went : 0;
  const move = [
    enter === 'left' ? `translateX(${inside * 100}%)` : '', enter === 'up' ? `translateY(${inside * 100}%)` : '',
    leave === 'left' ? `translateX(${back * -18}%)` : '', leave === 'up' ? `translateY(${back * -10}%)` : '',
    back ? `scale(${mix(back, 1, 0.94)})` : '',
  ].join(' ').trim();
  return (
    <div style={{
      ...fill, overflow: 'hidden', fontFamily: font.text, color: color.text, opacity: enter === 'fade' ? came : 1,
      borderRadius: Math.max(clamp(inside * 6), clamp(back * 6)) * 44, transform: move || undefined,
      boxShadow: inside ? `0 0 140px rgba(0,0,0,${clamp((1 - inside) * 5) * 0.55})` : undefined,
    }}>
      {children}
      {inside > 0 && <div style={{ position: 'absolute', zIndex: 9, ...(enter === 'left' ? { left: 0, top: 0, bottom: 0, width: 5 } : { left: 0, right: 0, top: 0, height: 5 }), background: '#ff7468', boxShadow: '0 0 34px 9px rgba(255,64,52,.75)', opacity: clamp(inside * 5) }} />}
      {back > 0 && <div style={{ ...fill, background: '#000', opacity: back * 0.55 }} />}
    </div>
  );
}

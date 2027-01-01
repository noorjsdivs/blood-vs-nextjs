/** Pictures that more than one part uses. */
import type { CSSProperties, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { siNextdotjs } from 'simple-icons';
import { arrive, clamp, during, glide, mix, useSeconds } from './motion';
import { useScene, type Cue } from './scene';
import { center, display, Drop, Logo, Plate, Rise, row } from './kit';
import { color, font, nameOf, type Side } from './theme';
import { fill } from './stage';

export const Mark = ({ side, size }: { side: Side; size: number }) => (side === 'blood' ? <Drop size={size} /> : <Logo path={siNextdotjs.path} size={size} fill={color.text} />);
export const Name = ({ side, size = 44, style }: { side: Side; size?: number; style?: CSSProperties }) => <span style={{ ...row, ...display, display: 'inline-flex', gap: size * 0.3, fontSize: size, color: color[side], ...style }}><Mark side={side} size={size * 0.92} />{nameOf[side]}</span>;

/** A tile with a picture and a few words. It is framed while it is spoken about. */
export function Tile({ at, until, litAt, icon: Picture, art, title, sub, tint = color.text, width = 330, height = 330, size = 104, off }: { at: Cue; until?: Cue; litAt?: Cue; icon?: LucideIcon; art?: ReactNode; title: string; sub?: string; tint?: string; width?: number; height?: number; size?: number; /** When it is crossed out. */ off?: Cue }) {
  const now = useSeconds(), { said, to } = useScene(), lit = during(now, said(litAt ?? at) + 0.1, until === undefined ? to + 2 : said(until), 0.45), no = off === undefined ? 0 : glide(now, said(off), 0.5);
  return (
    <Rise at={at} far={56}>
      <Plate lit={lit} tint={tint} style={{ ...center, width, height, gap: 20, padding: 22 }}>
        <div style={{ color: tint, height: size, ...row, opacity: 1 - no * 0.6 }}>{Picture ? <Picture size={size} strokeWidth={1.7} /> : art}</div>
        <div style={{ ...display, fontSize: Math.min(46, (width - 40) / (title.length * 0.46)), opacity: 1 - no * 0.55 }}>{title}</div>
        {sub && <div style={{ marginTop: -8, fontSize: 25, lineHeight: 1.25, color: color.muted, textWrap: 'balance' }}>{sub}</div>}
        {no > 0 && <svg style={{ ...fill, width: '100%', height: '100%' }} viewBox="0 0 100 100" preserveAspectRatio="none"><path d={`M14 86L${14 + 72 * no} ${86 - 72 * no}`} stroke={color.blood} strokeWidth={6} vectorEffect="non-scaling-stroke" strokeLinecap="round" /></svg>}
      </Plate>
    </Rise>
  );
}
/** An arrow that draws itself from left to right. */
export function Arrow({ at, width = 130, tint = color.muted, both = false, style }: { at: Cue; width?: number; tint?: string; both?: boolean; style?: CSSProperties }) {
  const now = useSeconds(), { said } = useScene(), g = glide(now, said(at), 0.6);
  return <svg width={width} height={40} viewBox={`0 0 ${width} 40`} style={{ flex: 'none', ...style }}><path d={`M${both ? 16 : 6} 20H${6 + (width - 24) * g}`} stroke={tint} strokeWidth={5} strokeLinecap="round" opacity={clamp(g * 5)} /><path d={`M${width - 34} 6L${width - 14} 20L${width - 34} 34`} fill="none" stroke={tint} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={clamp(g * 4 - 3)} />{both && <path d="M26 6L8 20L26 34" fill="none" stroke={tint} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={clamp(g * 4)} />}</svg>;
}
/** A small browser window to put something into. */
export function Browser({ children, width, height, url, style }: { children?: ReactNode; width: number; height: number; url?: string; style?: CSSProperties }) {
  return (
    <div style={{ width, height, position: 'relative', borderRadius: 18, overflow: 'hidden', background: color.ink, boxShadow: '0 0 0 1.5px rgba(244,245,240,.22), 0 36px 80px rgba(0,0,0,.45)', ...style }}>
      <div style={{ height: 44, background: color.slab, display: 'flex', alignItems: 'center', gap: 9, padding: '0 16px' }}>{['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />)}{url && <span style={{ marginLeft: 12, flex: 1, height: 28, lineHeight: '27px', borderRadius: 14, background: color.ink, color: color.muted, fontSize: 17, textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}>{url}</span>}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 44, bottom: 0, overflow: 'hidden' }}>{children}</div>
    </div>
  );
}
/** The tabs of the editor on this computer, with one file open. */
export const Tabs = ({ children, height = 74 }: { children: string; height?: number }) => (
  <div style={{ height, background: '#1a1824', display: 'flex', alignItems: 'stretch' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '0 34px', background: '#220525', borderBottom: '3px solid #ae66b6', boxSizing: 'border-box', fontFamily: "-apple-system, 'SF Pro Text', system-ui", fontSize: height * 0.4, color: '#cdcdcd' }}><Drop size={height * 0.42} />{children}<span style={{ marginLeft: 12, opacity: 0.7 }}>×</span></div>
  </div>
);
/** The prompt of this computer's shell: oh-my-zsh with its theme robbyrussell. */
export const Prompt = ({ where }: { where: string }) => <><b style={{ color: '#5ff967' }}>➜  </b><b style={{ color: '#60fdff' }}>{where}</b>{' '}</>;
/** The window of the Mac's own terminal, in the dark. */
export function MacTerm({ title, width, height, children, style }: { title: string; width: number; height: number; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ width, height, borderRadius: 20, overflow: 'hidden', textAlign: 'left', background: '#1e1e1e', boxShadow: '0 0 0 1.5px rgba(255,255,255,.24), 0 0 60px rgba(255,64,52,.16), 0 44px 100px rgba(0,0,0,.6)', ...style }}>
      <div style={{ height: 46, background: '#383838', borderBottom: '1px solid #101010', display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px', position: 'relative', boxSizing: 'border-box' }}>{['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />)}<span style={{ ...fill, ...row, fontFamily: "-apple-system, 'SF Pro Text', system-ui", fontSize: 19, fontWeight: 700, color: '#d6d6d6' }}>{title} — -zsh</span></div>
      <div style={{ position: 'relative', height: height - 46, overflow: 'hidden', fontFamily: font.term, fontWeight: 500, fontVariantLigatures: 'none', whiteSpace: 'pre', color: '#fff' }}>{children}</div>
    </div>
  );
}
/** A terminal that fills the scene. What it prints was printed for real. */
export type TermLine = { cmd: string; at?: Cue } | { text: string; at: Cue; color?: string; lit?: Cue };
export function Term({ where = 'hundred', lines, width = 1500, height = 800, size = 27 }: { where?: string; lines: TermLine[]; width?: number; height?: number; size?: number }) {
  const now = useSeconds(), { said, at: start, to } = useScene(), line = size * 1.62, room = Math.floor((height - 46 - 40) / line), up = arrive(now, start, 0.9);
  const times = lines.map((l, k) => said(l.at ?? 0.6 + k * 0.3));
  let shift = 0;
  times.forEach((t, k) => { if (k >= room) shift += glide(now, t - 0.1, 0.3); });
  return (
    <MacTerm title={where} width={width} height={height} style={{ opacity: up, transform: `translateY(${(1 - up) * 60}px)` }}>
      {lines.map((l, k) => {
        const at = times[k]!, top = 20 + (k - shift) * line;
        if ('cmd' in l) {
          if (k && now < at - 0.5) return null;
          const typed = l.cmd.slice(0, Math.ceil(clamp((now - at) / Math.min(1.5, l.cmd.length * 0.04)) * l.cmd.length));
          return <div key={k} style={{ position: 'absolute', left: 26, top, height: line, lineHeight: `${line}px`, fontSize: size, display: 'flex', alignItems: 'center' }}><span><Prompt where={where} /></span><span>{typed}</span>{now < (times[k + 1] ?? 1e9) && <span style={{ width: size * 0.6, height: size * 1.2, marginLeft: 2, background: '#9d9d9d' }} />}</div>;
        }
        const lit = l.lit === undefined ? 0 : during(now, said(l.lit), to + 1, 0.4);
        return <div key={k} style={{ position: 'absolute', left: 10, right: 10, paddingLeft: 16, top, height: line, lineHeight: `${line}px`, fontSize: size, borderRadius: 8, color: l.color ?? '#e6e6e6', opacity: glide(now, at, 0.25), background: lit ? `rgba(255,62,50,${lit * 0.42})` : undefined }}>{l.text}</div>;
      })}
    </MacTerm>
  );
}
/** One line of the results. The better side turns lime when it is said. */
export function Result({ label, at, winAt, blood, next, better, width = 1500, height = 66, size = 42 }: { label: string; at: Cue; winAt?: Cue; blood: string; next: string; better: Side | null; width?: number; height?: number; size?: number }) {
  const now = useSeconds(), { said } = useScene(), up = arrive(now, said(at), 0.7), won = glide(now, said(winAt ?? at) + (winAt === undefined ? 0.5 : 0), 0.4), here = during(now, said(at), said(at) + 3.2, 0.4);
  const cell = (side: Side, text: string) => { const win = better === side; return <div style={{ width: 330, ...row }}><span style={{ position: 'relative', ...display, fontSize: size, padding: '2px 18px', fontVariantNumeric: 'tabular-nums', color: win && won > 0.5 ? color.ink : color.text }}><span style={{ ...fill, borderRadius: 8, background: color.lime, opacity: win ? won : 0, transform: `scaleX(${win ? mix(won, 0.6, 1) : 1})` }} /><span style={{ position: 'relative' }}>{text}</span></span></div>; };
  return (
    <div style={{ width, height, display: 'flex', alignItems: 'center', borderTop: `1.5px solid ${color.rule}`, opacity: up, transform: `translateY(${(1 - up) * 22}px)`, background: `rgba(244,245,240,${here * 0.06})` }}>
      <div style={{ flex: 1, textAlign: 'left', paddingLeft: 20, fontSize: size * 0.76, fontWeight: 600, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20 }}>{label}{better === null && <span style={{ fontSize: size * 0.5, padding: '4px 14px', borderRadius: 20, color: color.muted, boxShadow: `inset 0 0 0 1.5px ${color.bar}`, opacity: won }}>too close to call</span>}</div>
      {cell('blood', blood)}{cell('next', next)}
    </div>
  );
}
/** A dot for each person. */
export const Person = ({ size, tint = color.muted }: { size: number; tint?: string }) => <svg width={size} height={size} viewBox="0 0 24 24" fill={tint}><circle cx={12} cy={7} r={4.6} /><path d="M3.200 21.500c0-5 3.900-7.700 8.800-7.700s8.800 2.700 8.800 7.700z" /></svg>;
export const Robot = ({ size, tint = color.next, blink = 0 }: { size: number; tint?: string; blink?: number }) => <svg width={size} height={size} viewBox="0 0 48 48" fill="none"><path d="M24 10V4" stroke={tint} strokeWidth={3} strokeLinecap="round" /><circle cx={24} cy={4} r={3} fill={tint} /><rect x={7} y={10} width={34} height={25} rx={9} fill={tint} /><rect x={13} y={16} width={22} height={12} rx={6} fill={color.ink} /><g fill={tint} transform={`translate(0 ${22 * blink}) scale(1 ${1 - blink})`}><circle cx={19} cy={22} r={2.800} /><circle cx={29} cy={22} r={2.800} /></g><path d="M14 40h20" stroke={tint} strokeWidth={5} strokeLinecap="round" /></svg>;
export const Folder = ({ size, open = 0, tint = color.amber }: { size: number; open?: number; tint?: string }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 200 160" style={{ overflow: 'visible' }}>
    <path d="M10 26a14 14 0 0 1 14-14h44a14 14 0 0 1 10 4l13 14h85a14 14 0 0 1 14 14v92a14 14 0 0 1-14 14H24a14 14 0 0 1-14-14z" fill={`color-mix(in srgb, ${tint} 62%, #000)`} />
    <path d="M18 44h164v92H18z" fill={`color-mix(in srgb, ${tint} 30%, #000)`} opacity={open} />
    <g transform={`translate(0 150) scale(1 ${mix(open, 1, 0.66)}) translate(0 -150)`}><path d="M10 62a12 12 0 0 1 12-12h156a12 12 0 0 1 12 12v74a14 14 0 0 1-14 14H24a14 14 0 0 1-14-14z" fill={tint} /></g>
  </svg>
);
/** The channel, and a button that is really pressed. */
export function Channel({ at, press, title = 'ReactBD' }: { at: Cue; press: Cue; title?: string }) {
  const now = useSeconds(), { said } = useScene(), p = said(press) + 0.15, came = arrive(now, said(at), 1), pressed = glide(now, p, 0.25), go = glide(now, p - 0.95, 0.85), down = during(now, p - 0.04, p + 0.22, 0.12);
  return (
    <div style={{ position: 'relative', opacity: came, transform: `translateY(${(1 - came) * 60}px)` }}>
      <div style={{ ...row, gap: 60, padding: '56px 74px', borderRadius: 44, background: color.text, color: color.ink, boxShadow: '0 50px 110px rgba(0,0,0,.4)' }}>
        <svg width={190} height={190} viewBox="0 0 160 160">{[[0, 0, '#171717'], [85, 0, '#171717'], [0, 85, '#171717'], [85, 85, '#df2127']].map(([x, y, f]) => <rect key={`${x}${y}`} x={x} y={y} width={75} height={75} rx={7} fill={f as string} />)}</svg>
        <div style={{ textAlign: 'left' }}>
          <div style={{ ...display, fontSize: 104 }}>{title}</div>
          <div style={{ marginTop: 4, fontSize: 32, color: '#565b50' }}>youtube.com/@reactjsBD</div>
        </div>
        <div style={{ position: 'relative', width: 360, height: 108, borderRadius: 54, overflow: 'hidden', background: '#df2127', transform: `scale(${1 - down * 0.05})`, color: '#fff', fontSize: 42, fontWeight: 700 }}>
          <div style={{ ...fill, ...row, opacity: 1 - pressed }}>Subscribe</div>
          <div style={{ ...fill, ...row, gap: 14, background: '#23261e', opacity: pressed }}><svg width={42} height={42} viewBox="0 0 24 24" fill="none" stroke={color.lime} strokeWidth={3}><path d="M4.500 12.500l5 5 10-11" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - glide(now, p + 0.1, 0.35)} /></svg>Subscribed</div>
        </div>
      </div>
      <div style={{ position: 'absolute', right: mix(go, -60, 215), bottom: mix(go, -190, 62), opacity: clamp(go * 3) }}>
        {now > p && now < p + 0.55 && <div style={{ position: 'absolute', left: -56, top: -56, width: 120, height: 120, borderRadius: '50%', border: '4px solid #df2127', transform: `scale(${mix((now - p) / 0.55, 0.2, 1.100)})`, opacity: 1 - (now - p) / 0.55 }} />}
        <svg width={50} height={58} viewBox="0 0 23 27" style={{ transform: `scale(${1 - down * 0.14})`, filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.4))' }}><path d="M2 1.600v19.200l4.900-4.400 3.100 7.300 3.700-1.600-3.100-7.100 6.600-.5z" fill="#0b0c0a" stroke="#fff" strokeWidth={1.700} strokeLinejoin="round" /></svg>
      </div>
    </div>
  );
}

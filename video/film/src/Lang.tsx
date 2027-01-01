/** The languages, each on the color of its own logo, and the badges that name the two sides. */
import type { CSSProperties, ReactNode } from 'react';
import { siJavascript, siNextdotjs, siNodedotjs, siPhp, siPython, siRust } from 'simple-icons';
import { display, Drop, Logo, row } from './kit';
import { color } from './theme';

/** Path, the color of the sign, the two colors of its ground, the color of words on it, and a light one for words on black. */
export const LANG = {
  Python: [siPython.path, '#ffd43b', '#3b7fb8', '#1d4467', '#ffffff', '#ffd43b'],
  PHP: [siPhp.path, '#ffffff', '#7f84c4', '#464c86', '#ffffff', '#aab0ea'],
  Rust: [siRust.path, '#ffffff', '#cf5a2b', '#7a2b0e', '#ffffff', '#f5a37a'],
  Node: [siNodedotjs.path, '#ffffff', '#4a9e3f', '#235a22', '#ffffff', '#8cc84b'],
  JavaScript: [siJavascript.path, '#1b1a10', '#f7df1e', '#d9bd06', '#1b1a10', '#f7df1e'],
  Blood: ['', '#ffffff', '#e3222a', '#7d0812', '#ffffff', color.blood],
} as const;
export type Tongue = keyof typeof LANG;
export const Sign = ({ of, size, tint }: { of: Tongue; size: number; tint?: string }) => (of === 'Blood' ? <Drop size={size} tint={tint ?? LANG.Blood[5]} /> : <Logo path={LANG[of][0]} size={size} fill={tint ?? LANG[of][5]} />);
export const tintOf = (of: Tongue) => LANG[of][5];
export const brand = (of: Tongue) => `linear-gradient(150deg, ${LANG[of][2]}, ${LANG[of][3]})`;
const around = (of: Tongue) => `inset 0 0 0 2px rgba(255,255,255,.28), 0 26px 60px rgba(0,0,0,.5), 0 0 50px ${LANG[of][2]}55`;

/** A card in the color of the language, with its sign, its name and one line. */
export function LangCard({ of, width, height, sign = 110, name = true, size = 68, sub, style, children }: { of: Tongue; width: number; height: number; sign?: number; name?: boolean; size?: number; sub?: string; style?: CSSProperties; children?: ReactNode }) {
  return (
    <div style={{ width, height, boxSizing: 'border-box', borderRadius: 26, background: brand(of), color: LANG[of][4], boxShadow: around(of), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, ...style }}>
      <div style={{ ...row, gap: 24, height: sign }}><Sign of={of} size={sign} tint={LANG[of][1]} />{name && <span style={{ ...display, fontSize: size, lineHeight: 1 }}>{of}</span>}</div>
      {sub && <div style={{ fontSize: 33, fontWeight: 600, opacity: 0.92, whiteSpace: 'nowrap' }}>{sub}</div>}
      {children}
    </div>
  );
}
/** The small form of the card: one line. */
export const LangPill = ({ of, height = 96, width, size }: { of: Tongue; height?: number; width?: number; size?: number }) => (
  <span style={{ ...row, display: 'inline-flex', boxSizing: 'border-box', height, width, padding: `0 ${height * 0.34}px`, gap: height * 0.18, borderRadius: height * 0.26, background: brand(of), color: LANG[of][4], boxShadow: around(of) }}><Sign of={of} size={height * 0.6} tint={LANG[of][1]} /><span style={{ ...display, fontSize: size ?? height * 0.54, lineHeight: 1 }}>{of}</span></span>
);
/** A badge under a picture. Both badges of a pair get the same size, and sign and words stand on one line. */
export function Badge({ kind, children, width = 720, height = 108, size = 58 }: { kind: 'blood' | 'next' | 'plain' | 'rust'; children: ReactNode; width?: number; height?: number; size?: number }) {
  const next = kind === 'next', plain = kind === 'plain';
  return (
    <span style={{ ...row, display: 'inline-flex', boxSizing: 'border-box', width, height, gap: size * 0.38, borderRadius: height / 2, background: next ? 'linear-gradient(#ffffff, #dfe7ee)' : plain ? 'linear-gradient(#fff4f1, #ffdcd5)' : brand(kind === 'rust' ? 'Rust' : 'Blood'), color: next ? '#05070a' : plain ? '#3a060a' : '#fff', boxShadow: next ? '0 0 0 2px #fff, 0 0 60px rgba(142,203,255,.45), 0 24px 60px rgba(0,0,0,.5)' : '0 0 0 2px rgba(255,190,182,.65), 0 0 60px rgba(255,54,42,.5), 0 24px 60px rgba(0,0,0,.5)' }}>
      {!plain && <span style={{ ...row, width: size, height: size }}>{next ? <Logo path={siNextdotjs.path} size={size} fill="#05070a" /> : kind === 'rust' ? <Sign of="Rust" size={size} tint="#fff" /> : <Drop size={size * 1.02} tint="#fff" />}</span>}
      <span style={{ ...display, fontSize: size, lineHeight: 1, whiteSpace: 'nowrap' }}>{children}</span>
    </span>
  );
}

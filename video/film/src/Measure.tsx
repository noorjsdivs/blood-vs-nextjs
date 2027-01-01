/** The measured numbers as bars. Every value comes from src/real/results.json. */
import { Bars, display, Rise } from './kit';
import { R } from './results';
import { type Cue } from './scene';
import { color, type Side } from './theme';
type Name = keyof typeof R.values;
/** The number as the results table prints it, so the bar and the table can't differ. */
export const number = (name: Name, side: 0 | 1) => parseFloat(R[name][side].replaceAll(',', ''));
/** Two bars under a heading. Lime marks the better one, once it is known. */
export function Two({ name, title, at, blood, next, win, unit, digits = 0, width = 1400, close, scale = 1 }: { name: Name; title: string; at: Cue; blood: Cue; next: Cue; win?: Cue; unit: string; digits?: number; width?: number; close?: Cue; scale?: number }) {
  const better: Side | null = R.better[name];
  return (
    <Rise at={at} style={{ transform: undefined, zoom: scale }}>
      <div style={{ ...display, fontSize: 54, marginBottom: 24, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28 }}>{title}{close !== undefined && better === null && <Rise at={close} far={14}><span style={{ fontSize: 34, padding: '8px 24px', borderRadius: 30, color: color.ink, background: color.text }}>Too close to call</span></Rise>}</div>
      <Bars width={width} unit={unit} digits={digits} win={better === null ? undefined : better === 'blood' ? 0 : 1} winAt={win} rows={[{ name: 'Blood', value: number(name, 0), at: blood, tint: color.blood }, { name: 'Next.js', value: number(name, 1), at: next, tint: color.next }]} />
    </Rise>
  );
}

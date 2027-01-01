/** Pieces of a real file in a card, to put the two stores next to each other. Long lines are folded so they stay readable. */
import { Name } from './draw';
import { find } from './Bench';
import { Rise } from './kit';
import { during, mix, useSeconds } from './motion';
import { useScene, useSpec, type Cue, type Row, type Token } from './scene';
import { color, font, type Side } from './theme';

type Line = { text: string; t: Token[] };
/** The line as it stands in the file: what the editor folded is put together again. */
const whole = (rows: Row[]): Line[] => {
  const out: Line[] = [];
  for (const r of rows) {
    const t = r.on ? [...r.t.slice(1)] : r.t, last = out.at(-1);
    if (r.on && last) last.t = [...last.t, ...t]; else out.push({ text: '', t: [...t] });
  }
  return out.map((l) => ({ ...l, text: l.t.map(([x]) => x).join('') }));
};
function fold({ text, t }: Line, cut: number, cols: number): Token[][] {
  const letters = t.flatMap(([x, c]) => [...x].map((l) => [l, c] as const)).slice(cut), lead = /^\s*/.exec(text.slice(cut))![0].length, out: Token[][] = [];
  for (let from = 0, first = true; first || from < letters.length; first = false) {
    const room = first ? cols : cols - lead - 2;
    let to = Math.min(letters.length, from + room);
    if (to < letters.length) { const part = letters.slice(from, to).map(([l]) => l).join(''), space = part.lastIndexOf(' '); to = space > room * 0.45 ? from + space + 1 : Math.max(from + Math.ceil(room * 0.45), from + Math.max(part.lastIndexOf('('), part.lastIndexOf('<'), part.lastIndexOf(',')) + 1); }
    const row: Token[] = first ? [] : [[' '.repeat(lead + 2), '#fff']];
    for (const [l, c] of letters.slice(from, to)) { const e = row.at(-1); if (e && e[1] === c && !(row.length === 1 && !first)) e[0] += l; else row.push([l, c]); }
    out.push(row); from = to;
  }
  return out;
}

/** `pick`: from the line with these words, so many lines. `lit`: lines with these words are bright from one cue to another. */
export function CodeCard({ side, file, pick, lit = [], at, cols = 58, width = 900, height = 740, size = 23 }: { side: Side; file: string; pick: [string, number][]; lit?: [string, Cue, Cue?][]; at?: Cue; cols?: number; width?: number; height?: number; size?: number }) {
  const now = useSeconds(), { said, to } = useScene(), rows = useSpec().files[file];
  if (!rows) throw new Error(`This part has no ${file}`);
  const all = whole(rows), shown = pick.flatMap(([piece, n], k): (Line | null)[] => { find(rows, piece, file); const a = all.findIndex((l) => l.text.includes(piece)); return [...(k ? [null] : []), ...all.slice(a, a + n)]; });
  const real = shown.filter((l): l is Line => !!l?.text.trim()), cut = Math.min(...real.map((l) => /^\s*/.exec(l.text)![0].length));
  for (const [piece] of lit) if (!real.some((l) => l.text.includes(piece))) throw new Error(`${file}: the card does not show "${piece}"`);
  const light = (l: Line) => Math.max(0, ...lit.map(([piece, a, b]) => (l.text.includes(piece) ? during(now, said(a), b === undefined ? to + 2 : said(b), 0.45) : 0)));
  const any = Math.max(0, ...lit.map(([, a, b]) => during(now, said(a), b === undefined ? to + 2 : said(b), 0.45)));
  const folded = shown.map((l) => (l ? fold(l, cut, cols) : [[['…', '#62675a'] as Token]])), count = folded.reduce((n, f) => n + f.length, 0);
  const high = Math.min(size * 1.55, (height - 104) / count), letter = Math.min(size, high * 0.7, (width - 66) / (cols * 0.6));
  return (
    <Rise at={at ?? (side === 'blood' ? 0 : 0.15)} style={{ width, height, borderRadius: 22, overflow: 'hidden', textAlign: 'left', background: '#17141f', boxShadow: `0 0 0 1.5px ${color[side]}88, 0 0 60px ${color[side]}2e, 0 36px 80px rgba(0,0,0,.5)` }}>
      <div style={{ height: 76, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', background: side === 'blood' ? 'linear-gradient(90deg,#8d0d17,#43060c)' : 'linear-gradient(90deg,#123a5c,#0a1c2e)' }}><Name side={side} size={40} style={{ color: '#fff' }} /><span style={{ fontFamily: font.mono, fontSize: 19, color: 'rgba(255,255,255,.75)' }}>{file.split('/').at(-1)}</span></div>
      <div style={{ height: height - 76, display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: font.mono, fontWeight: 500, fontSize: letter, fontVariantLigatures: 'none' }}>
        {shown.map((l, k) => { const on = l ? light(l) : 0; return <div key={k} style={{ background: on ? `${side === 'blood' ? 'rgba(200,36,44,' : 'rgba(60,130,200,'}${on * 0.34})` : undefined, boxShadow: on ? `inset 5px 0 0 color-mix(in srgb, ${color[side]} ${Math.round(on * 100)}%, transparent)` : undefined, opacity: mix(any * (1 - on), 1, 0.3) }}>{folded[k]!.map((row, j) => <div key={j} style={{ height: high, lineHeight: `${high}px`, whiteSpace: 'pre', paddingLeft: 30 }}>{row.map(([x, c], i) => <span key={i} style={{ color: c }}>{x}</span>)}</div>)}</div>; })}
      </div>
    </Rise>
  );
}

/** The recordings of the real stores, and how one of them follows the voice. `record/` made them. */
export type Box = readonly [x: number, y: number, width: number, height: number];
export interface Take {
  width: number; height: number;
  marks: Record<string, number>;
  /** Where the mouse stands still. The film can wait there as long as it likes. */
  rests: number[];
  /** Where one page takes the place of another. */
  cuts: number[];
  boxes: Record<string, number[]>;
  /** For every sixtieth of a second: the picture, the place of the mouse, and if it is pressed. */
  frames: number[][];
}
export const takes = new Map<string, Take>();
export const take = (name: string): Take => { const t = takes.get(name); if (!t) throw new Error(`No recording "${name}"`); return t; };
export function box(name: string, key: string): Box {
  const b = take(name).boxes[key];
  if (!b) throw new Error(`The recording "${name}" has no box "${key}": ${Object.keys(take(name).boxes)}`);
  return b as unknown as Box;
}
export const picture = (name: string, n: number) => `/takes/${name}/${String(n).padStart(4, '0')}.jpg`;

const FPS = 60, BLEND = 0.3;
/** A moment of the film, and the moment of the recording that belongs to it. */
export type Beat = readonly [at: number, moment: string | number];
export type Skip = readonly [from: string | number, to: string | number];
export interface Playing { picture: number; before: number | null; covered: number; x: number; y: number; press: number }

/** Plays a recording so that its moments land on the words. Between two of them it runs at its own speed and waits where
 * the mouse rests. When the voice is faster, it runs evenly faster. */
export function player(name: string, beats: readonly Beat[], skips: readonly Skip[] = []) {
  const { marks, rests, cuts, frames } = take(name);
  const moment = (key: string | number) => { const f = typeof key === 'number' ? key : marks[key]; if (f === undefined) throw new Error(`The recording "${name}" has no moment "${key}": ${Object.keys(marks)}`); return Math.min(f, frames.length - 1); };
  const gone = skips.map(([a, b]) => [moment(a), moment(b)] as const);
  const kept = frames.map((_, i) => i).filter((i) => !gone.some(([a, b]) => i > a && i < b));
  const place = (i: number) => { const f = kept.findIndex((k) => k >= i); return f < 0 ? kept.length - 1 : f; };
  const joins = [...cuts, ...gone.map(([, to]) => to)].map(place).filter((i) => i > 0), stops = rests.map(place);
  const points = beats.map(([at, key]) => ({ at, frame: place(moment(key)) }));
  const position = (now: number): number => {
    const next = points.findIndex(({ at }) => at > now), from = points[next === -1 ? points.length - 1 : next - 1], to = next === -1 ? undefined : points[next];
    if (!from) return points[0]?.frame ?? 0;
    if (!to) return Math.min(kept.length - 1, from.frame + (now - from.at) * FPS);
    const length = to.frame - from.frame, time = (to.at - from.at) * FPS, passed = (now - from.at) * FPS;
    if (length > time) return from.frame + (passed / time) * length;
    const wait = stops.filter((s) => s > from.frame && s < to.frame).at(-1) ?? Math.max(from.frame, to.frame - 1);
    return Math.max(Math.min(from.frame + passed, wait), to.frame - (time - passed));
  };
  const at = (i: number) => frames[kept[Math.max(0, Math.floor(i))] ?? 0] ?? [1, 0, 0, 0];
  return (now: number): Playing => {
    const i = position(now), [pic = 1, x = 0, y = 0] = at(i), p: Playing = { picture: pic, before: null, covered: 1, x, y, press: 1 };
    const cut = joins.filter((j) => j <= i && j > position(now - BLEND)).at(-1);
    if (cut !== undefined) {
      let since = 0;
      while (since < BLEND && position(now - since) >= cut) since += 1 / FPS;
      const t = Math.min(1, since / BLEND), c = t * t * (3 - 2 * t), [old = 1, oldX = x, oldY = y] = at(cut - 1);
      p.before = old; p.covered = c; p.x = oldX + (x - oldX) * c; p.y = oldY + (y - oldY) * c;
    }
    for (let since = 0; since < 0.55; since += 1 / FPS)
      if (at(position(now - since))[3] === 1 && at(position(now - since - 1 / FPS))[3] !== 1) { p.press = since / 0.55; break; }
    return p;
  };
}

/** A page of the real documentation. What is spoken about comes closer, and the rest steps back. */
import { glide, mix, useSeconds } from './motion';
import { useScene, type Cue } from './scene';
import { accentOf, fill, Ground, type GroundName } from './stage';
import { Address, SHEET } from './Web';
import type { Box } from './takes';

/** What `tools/docs.mjs` photographed: a picture of 1440 x 810 points, and where the words are in it. */
export const shots: Record<string, { url: string; box: Box | null; lines?: Box[] }> = {};
export type Step = { shot: string; at?: Cue };

export function Docs({ steps, ground = 'ink', until }: { steps: Step[]; ground?: GroundName; until?: Cue }) {
  const now = useSeconds(), { said, at: start } = useScene();
  const went = until === undefined ? 0 : glide(now, said(until), 0.7);
  const times = steps.map((s) => (s.at === undefined ? start : said(s.at))), k = Math.max(0, times.findLastIndex((t) => now >= t - 0.35));
  const url = shots[steps[k]!.shot]?.url ?? '', W = SHEET.width, H = SHEET.height - SHEET.bar, full = W / 1440, seen = H / full, accent = accentOf(ground);
  return (
    <div style={{ ...fill, opacity: 1 - went }}>
      <Ground name={ground} />
      <div style={{ position: 'absolute', left: SHEET.x, top: SHEET.y, width: W, height: SHEET.height, borderRadius: 22, overflow: 'hidden', background: '#fff', boxShadow: `0 0 0 1.5px ${accent}88, 0 0 70px ${accent}38, 0 40px 100px rgba(0,0,0,.6)` }}>
        <Address url={url} height={SHEET.bar} size={23} />
        <div style={{ position: 'relative', height: H, overflow: 'hidden' }}>
          {steps.map(({ shot }, i) => {
            const page = shots[shot];
            if (!page) throw new Error(`No picture of the page "${shot}"`);
            const t = times[i]!, next = times[i + 1], came = i ? glide(now, t - 0.35, 0.7) : 1, gone = next ? glide(now, next - 0.35, 0.7) : 0;
            if (came <= 0 || gone >= 1) return null;
            const near = page.box ? glide(now, t + 0.35, 1.2) : 0, [x, y, w, h] = page.box ?? [720, 0, 0, 0];
            const most = Math.max(1, Math.min(1.7, 1440 / (w + 110), seen / (h + 90))), close = mix(near, 1, most), reach = (m: number, all: number, view: number) => Math.min(all - view / close / 2, Math.max(view / close / 2, m));
            const cx = mix(near, 720, reach(x + w / 2, 1440, 1440)), cy = mix(near, Math.min(405, seen / 2), reach(y + h / 2, 810, seen)), [l, r, up, down] = [x - 12, x + w + 12, y - 9, y + h + 9];
            return (
              <div key={shot + i} style={{ ...fill, opacity: came, transform: `translateY(${(1 - came) * 70}px)` }}>
                <div style={{ position: 'absolute', width: 1440, height: 810, transformOrigin: '0 0', transform: `translate(${W / 2}px, ${H / 2}px) scale(${full * close}) translate(${-cx}px, ${-cy}px)` }}>
                  <img alt="" src={`/docs/${shot}.jpg`} style={{ width: 1440, height: 810, display: 'block' }} />
                  {page.box && <div style={{ position: 'absolute', left: l, top: up, width: r - l, height: down - up, borderRadius: 9, opacity: near, boxShadow: '0 0 0 3000px rgba(13,2,4,.74)' }} />}
                  {page.lines?.map(([lx, ly, lw, lh], j) => <div key={j} style={{ position: 'absolute', left: lx - 4, top: ly - 1, width: lw + 8, height: lh + 2, borderRadius: 5, background: ground === 'next' ? 'rgba(90,170,255,.45)' : 'rgba(255,96,80,.5)', mixBlendMode: 'multiply', opacity: glide(now, t + 1.1, 0.7) }} />)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

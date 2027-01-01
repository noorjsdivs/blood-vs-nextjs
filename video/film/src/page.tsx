/** The page the film is photographed from: `window.show(61.5)` draws that second of it. */
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Chapter, type Scene } from './Chapter';
import { photos } from './Bench';
import { shots } from './Docs';
import { films, noises, pages } from './Web';
import { Clock, glide } from './motion';
import { chapters as drawn } from 'chapters';
import type { Spec } from './scene';
import { Turn } from './stage';
import { takes } from './takes';

type Plan = { total: number; chapters: { id: string; title: string; at: number; total: number; lead: number }[] };
declare global { interface Window { show: (seconds: number) => Promise<boolean>; ready: Promise<number>; noises: typeof noises } }
const PUSH = 0.75, EARLY = 4;
const json = async <T,>(url: string): Promise<T> => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json() as Promise<T>; };

async function start() {
  const only = new URLSearchParams(location.search).get('only');
  const plan = await json<Plan>('/specs/film.json');
  const all: { id: string; title: string; module: string }[] = await json('/specs/parts.json');
  Object.assign(shots, await json('/docs/shots.json').catch(() => ({})));
  Object.assign(pages, await json('/pages/pages.json').catch(() => ({})));
  for (const name of ['royale']) Object.assign(films, { [name]: await json(`/pages/${name}.json`).catch(() => null) });
  window.noises = noises;
  for (const name of await json<string[]>('/takes/list.json').catch(() => [])) takes.set(name, await json(`/takes/${name}.json`));
  await Promise.all([['Archivo', 'archivo', '100 900'], ['Archivo Narrow', 'archivo-narrow', '400 700'], ['JetBrains Mono', 'jetbrains-mono-latin-500-normal', '500'], ['JetBrains Mono', 'jetbrains-mono-latin-700-normal', '700']]
    .map(async ([name, file, weight]) => document.fonts.add(await new FontFace(name!, `url(/fonts/${file}.woff2)`, { weight }).load())));
  const list = only ? plan.chapters.filter((c) => c.id === only).map((c) => ({ ...c, at: 0 })) : plan.chapters, total = only ? list[0]!.total : plan.total;
  const specs = new Map<string, Spec>(), place = document.createElement('div');
  place.style.cssText = 'position:relative;width:1920px;height:1080px;overflow:hidden;background:#0b0c0a';
  document.body.append(place);
  let broken: unknown;
  const root = createRoot(place, { onUncaughtError: (e) => { broken ??= e; } });
  let last = '';
  window.show = async (now) => {
    for (const c of list) if (!specs.has(c.id) && now > c.at - EARLY && now < c.at + c.total + EARLY) { const spec = await json<Spec>(`/specs/${c.id}.json`); if (spec.files && c.id !== '00') { const p = await json<(typeof photos)[string]>(`/code/${c.id}.json`).catch(() => null); if (p) photos[c.id] = p; } specs.set(c.id, spec); }
    flushSync(() => root.render(
      <>
        {list.map((c, k) => {
          const spec = specs.get(c.id), scenes: Scene[] | undefined = drawn[c.id], next = list[k + 1];
          if (!spec || !scenes) return null;
          return <Clock.Provider key={c.id} value={now}><Turn from={k ? c.at - PUSH : 0} to={next ? next.at - PUSH : total + 9} enter={k ? 'up' : 'none'} leave={next ? 'up' : 'none'}><Clock.Provider value={Math.max(0, now - c.at)}><Chapter spec={spec} scenes={scenes} all={all} /></Clock.Provider></Turn></Clock.Provider>;
        })}
        <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: Math.max(glide(now, total - 0.8, 0.8), 1 - glide(now, -0.1, 0.5)) }} />
      </>,
    ));
    if (broken) throw broken;
    const html = place.innerHTML;
    if (!html) throw new Error('Nothing was drawn');
    if (html === last) return false;
    last = html;
    await Promise.all([...place.querySelectorAll('img')].map((i) => i.decode().catch(() => { throw new Error(`No picture ${i.src}`); })));
    return true;
  };
  return total;
}
window.ready = start();

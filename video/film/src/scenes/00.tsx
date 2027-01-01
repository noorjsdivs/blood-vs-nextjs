/** The introduction: what Blood is, Blood next to other languages and next to Next.js, the same store twice, the results, and the way. */
import type { ReactNode } from 'react';
import { Bell, Check, Cpu, Database, Globe, Hammer, Layers, MousePointerClick, Package, Star, TestTube2, ThumbsUp, Type } from 'lucide-react';
import { siNodedotjs, siReact } from 'simple-icons';
import primes from '../../../languages/results.json';
import type { Scene } from '../Chapter';
import { Browser, Channel, Folder, MacTerm, Name, Person, Prompt, Result, Robot, Tabs, Term, Tile } from '../draw';
import { Bars, Big, center, display, Drop, GLOW, Logo, Plate, Rise, Room, row, Tick, useLit, WetDrop } from '../kit';
import { Badge, brand, LANG, LangCard, LangPill, Sign, tintOf, type Tongue } from '../Lang';
import { arrive, clamp, during, glide, mix, useSeconds } from '../motion';
import { R } from '../results';
import { useScene, type Cue } from '../scene';
import { fill, Ground, Orbit, type GroundName } from '../stage';
import { Play, Still } from '../Take';
import { Filmed, noise, Over, Pane, Ring, Stand, Web } from '../Web';
import python from 'source:primes.py';
import node from 'source:primes.js';
import rust from 'source:primes.rs';
import blood from 'source:blood/main.blood';
import { color, font } from '../theme';

/** Read on github.com/anomalyco/blood on 1 January 2027: the stars, and the day of every public version. */
const STARS = 34376;
const VERSIONS = [['0.0.19', '22 Dec'], ['0.0.20', '23 Dec'], ['0.0.21', '23 Dec'], ['0.0.22', '24 Dec'], ['0.0.23', '25 Dec'], ['0.0.24', '26 Dec'], ['0.0.25', '27 Dec'], ['0.0.26', '28 Dec'], ['0.0.27', '30 Dec'], ['0.0.28', '30 Dec'], ['0.0.29', '31 Dec'], ['0.0.30', '1 Jan']] as const;
/** The function itself: from its first line to the first empty one. */
const one = (t: string, first: RegExp) => { const l = t.split('\n'), a = l.findIndex((x) => first.test(x)); return l.slice(a, l.indexOf('', a)).join('\n'); };
const SOURCE = { Python: one(python, /^def is/), Node: one(node, /^function/), Rust: one(rust, /^fn is/), Blood: one(blood, /^fn is/) };
/** The editor of this computer: its ground and its colors for words. */
const VS = { ground: '#17141f', bar: '#1a1824', key: '#E6C62F', soft: '#E06C75', fn: '#39DCDC', type: '#DC396A', op: '#B9355D', str: '#E07D13', text: '#CDCDCD', note: '#6f6595' } as const;
/** One picture of a scene that shows several, one after the other. */
function Phase({ from, until, children, style }: { from?: Cue; until?: Cue; children: ReactNode; style?: React.CSSProperties }) {
  const now = useSeconds(), { said } = useScene(), came = from === undefined ? 1 : glide(now, said(from) - 0.42, 0.5), went = until === undefined ? 0 : glide(now, said(until) - 0.6, 0.36);
  if (came <= 0 || went >= 1) return null;
  return <div style={{ ...fill, ...center, opacity: came * (1 - went), transform: `translateY(${(1 - came) * 40 - went * 30}px)`, ...style }}>{children}</div>;
}
const Source = ({ at, children }: { at: Cue; children: ReactNode }) => <Rise at={at} far={14} style={{ marginTop: 34, fontSize: 28, fontWeight: 600, color: color.muted }}>{children}</Rise>;
const Gear = ({ size, turn, tint }: { size: number; turn: number; tint: string }) => <svg width={size} height={size} viewBox="-4 -4 108 108" style={{ transform: `rotate(${turn}deg)` }}><path d="M50 8a42 42 0 0 1 0 84 42 42 0 0 1 0-84m0 22a20 20 0 0 0 0 40 20 20 0 0 0 0-40" fill={tint} fillRule="evenodd" />{Array.from({ length: 8 }, (_, k) => <rect key={k} x={44} y={-1} width={12} height={17} rx={3} fill={tint} transform={`rotate(${k * 45} 50 50)`} />)}</svg>;

/** A drop falls and lands. Then the language's own page comes, and its star counter steps out of it. */
function Opening() {
  const now = useSeconds(), { said } = useScene(), today = said('Today'), fall = clamp(now / 0.55) ** 2, land = clamp((now - 0.55) / 1.4), more = said('more'), number = glide(now, more - 0.1, 0.8), run = glide(now, more, 2.1);
  const squash = now > 0.55 ? Math.exp(-(now - 0.55) * 5) * Math.cos((now - 0.55) * 17) * 0.2 : -0.1 * fall;
  return (
    <>
      <Room ground="vein">
        <Orbit size={mix(glide(now, 0.5, 1.2), 560, 760)} y={432} shown={glide(now, 0.5, 1)} />
        {land > 0 && land < 1 && [0, 0.16].map((d) => { const g = clamp(land * 1.16 - d); return <div key={d} style={{ position: 'absolute', left: 960 - 620 * g, top: 640 - 100 * g, width: 1240 * g, height: 200 * g, borderRadius: '50%', boxShadow: `inset 0 0 0 ${mix(g, 12, 1)}px #ffb4aa`, opacity: (1 - g) * 0.8 }} />; })}
        <div style={{ position: 'absolute', left: 770, top: mix(fall, -140, 225), transformOrigin: '50% 100%', transform: `scale(${1 + squash}, ${1 - squash})` }}><WetDrop size={380} /></div>
        <Rise at={0.7} far={26} style={{ position: 'absolute', left: 0, right: 0, top: 736, ...display, fontSize: 124, textShadow: GLOW }}>Ten days ago: no download</Rise>
      </Room>
      <Over from="Today">
        <Web name="repo" looks={[{ at: -3 }, { at: today + 0.5 - said(0), to: 'star', close: 1.75, seconds: 1.5 }]} lifts={[{ from: more - 0.35 - said(0), to: 99, box: 'star', size: 2.5, y: 200 }]}>
          {Array.from({ length: 34 }, (_, k) => { const g = clamp((now - more - ((k * 37) % 34) * 0.05) / 2.2); return g > 0 && g < 1 ? <div key={k} style={{ position: 'absolute', left: 60 + ((k * 397) % 1780), top: mix(1 - (1 - g) ** 2, 1000, 160 + ((k * 71) % 380)), opacity: Math.sin(Math.PI * g) * 0.8, transform: `rotate(${k * 31 + g * 90}deg)` }}><Star size={24 + (k % 4) * 12} color={color.amber} fill={color.amber} /></div> : null; })}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', opacity: number, transform: `translateY(${(1 - number) * 70}px)` }}>
            <div style={{ ...display, fontSize: 360, lineHeight: 1, letterSpacing: '-.035em', fontVariantNumeric: 'tabular-nums', textShadow: GLOW }}>{Math.round(run * STARS).toLocaleString('en-US')}</div>
            <div style={{ ...row, gap: 24, marginTop: 30, ...display, fontSize: 70, color: color.amber }}><Star size={64} color={color.amber} fill={color.amber} />stars on GitHub</div>
          </div>
        </Web>
      </Over>
    </>
  );
}
Opening.enter = 'none' as const;

/** Its own page, the page of its makers, and the twelve versions. */
function Born() {
  const now = useSeconds(), { said, at } = useScene(), twelve = said('Twelve'), up = glide(now, twelve - 0.3, 0.8);
  return (
    <>
      <Web name="home" looks={[{ at: -3, to: [300, 140], close: 2.1 }, { at: 'team', to: [640, 300], close: 1.25, seconds: 1.6 }]} />
      <Over from={['Open', 1]} enter="left"><Web name="opencode" looks={[{ at: -3 }]} lifts={[{ from: ['open', 2], to: 99, box: 'title', size: 1.6, pen: 'source' }]} /></Over>
      <Over from="changes" enter="left">
        <Web name="tags" back="Twelve" looks={[{ at: -3 }, { at: said('changes') + 0.2 - at, to: [720, 1100], seconds: 2.6 }]}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', ...display, fontSize: 104, opacity: up, transform: `translateY(${(1 - up) * 40}px)` }}>12 versions in 10 days</div>
          <div style={{ position: 'absolute', left: 170, right: 170, top: 300, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 24 }}>
            {VERSIONS.map(([v, day], k) => { const g = arrive(now, twelve + k * 0.13, 0.6), last = k === 11 ? 1 : 0; return <div key={v} style={{ opacity: g, transform: `translateY(${(1 - g) * -90}px)` }}><div style={{ ...center, height: 220, gap: 12, borderRadius: 26, background: last ? brand('Blood') : 'linear-gradient(155deg, #4a1016, #1c0508)', boxShadow: last ? '0 0 0 2px #ffb4aa, 0 0 60px rgba(255,54,42,.7)' : 'inset 0 0 0 1.5px rgba(255,120,106,.5), 0 30px 60px rgba(0,0,0,.4)' }}><span style={{ ...display, fontSize: 70, fontVariantNumeric: 'tabular-nums' }}>{v}</span><span style={{ fontSize: 31, fontWeight: 650, color: '#ffcfc8' }}>{day}</span></div></div>; })}
          </div>
        </Web>
      </Over>
    </>
  );
}
Born.enter = 'up' as const;

/** Three real things that are written in Blood, on a ring. Then the question. */
function Made() {
  const now = useSeconds(), { said, at } = useScene(), games = said('games'), film = said('film'), turn = glide(now, games - 0.75, 1) + glide(now, film - 0.55, 1), W = 1240, H = W * 9 / 16 + 50, top = 60;
  const names = [['A browser', 0], ['Games', 1], ['A film studio', 2]] as const;
  return (
    <>
      <Ground name="blood" />
      <Ring turn={turn} width={W} top={top}>
        {[<Pane key="b" name="browser" width={W} height={H} close={mix(glide(now, at + 0.6, 1.6), 1, 1.35)} y={mix(glide(now, at + 0.6, 1.6), 0, 90)} />, <Filmed key="g" name="royale" since={games - 1.2} width={W} height={H} />, <Pane key="s" name="bloodshot" width={W} height={H} y={mix(glide(now, film - 0.2, 1.7), 0, 1230)} close={1.15} x={560} />]}
      </Ring>
      {names.map(([t, k]) => { const a = clamp(1 - Math.abs(turn - k) * 2.2); return a > 0 && <div key={t} style={{ position: 'absolute', left: 0, right: 0, top: 838, textAlign: 'center', ...display, fontSize: 72, textShadow: GLOW, opacity: a }}>{t}<span style={{ color: '#ffb0a5' }}>, written in Blood</span></div>; })}
      <Over from="So">
        <Room ground="vein">
          <Big size={170} words={[['So', 'So'], ['what', 'what'], ['is', 'is'], ['it?', 'language']]} />
          <Big size={170} style={{ marginTop: 10 }} words={[['Is', ['is', 2]], ['it', ['it', 2]], ['really', 'really'], ['better?', 'better']]} />
          <div style={{ ...row, gap: 34, marginTop: 70 }}>{(['Python', 'PHP', 'Rust', 'JavaScript'] as const).map((l, k) => <Rise key={l} at={said('ones') + k * 0.1 - at}><LangCard of={l} width={290} height={250} sign={124} name={false} sub={l} /></Rise>)}</div>
        </Room>
      </Over>
    </>
  );
}
Made.enter = 'left' as const;

/** The sentence on its page, then a real page for each kind of thing, then one file that becomes two. */
function Anything() {
  const now = useSeconds(), { said, at } = useScene(), split = glide(now, said('becomes') - 0.1, 0.9), W = 830, H = 400;
  const four = [['Tools', 'Tools', <Pane key="t" name="apps" width={W} height={H} x={806} y={290} close={1.5} />], ['servers', 'Servers', <Pane key="s" name="gateway" width={W} height={H} x={830} y={525} close={1.5} />], ['desktop', 'Desktop apps', <Pane key="d" name="home" width={W} height={H} x={1060} y={2520} close={2.2} />], ['websites', 'Websites', <Still key="w" name="shop-blood" frame="home" width={W} box={[0, 0, 1440, 694]} />]] as const;
  return (
    <>
      <Web name="repo" looks={[{ at: -3, to: [900, 300], close: 1.15 }]} lifts={[{ from: 0.25, to: said('Tools') + 0.5 - at, box: 'about', size: 2.5, pen: 'building' }]} />
      <Over from="Tools" enter="left">
        <Ground name="blood" />
        <div style={{ ...fill, perspective: 2600 }}>
          {four.map(([w, title, art], k) => <Stand key={w} at={k ? w : said('Tools') + 0.1 - at} left={k % 2 ? 980 : 110} top={k > 1 ? 486 : 36} lean={k % 2 ? -7 : 7}>{art}<div style={{ position: 'absolute', left: 0, right: 0, bottom: -28, ...row }}><Badge kind="blood" width={400} height={84} size={46}>{title}</Badge></div></Stand>)}
        </div>
      </Over>
      <Over from={['You', 1]}>
        <Room ground="vein">
          <div style={{ position: 'relative', width: 1600, height: 620 }}>
            <Rise at={said('You') + 0.05 - at} style={{ position: 'absolute', left: mix(split, 540, 0), top: 110 }}><Plate style={{ ...center, width: 520, height: 400, gap: 30 }}><WetDrop size={190} /><span style={{ fontFamily: font.mono, fontSize: 48, fontWeight: 700 }}>main.blood</span></Plate></Rise>
            {[['program', 'A program', 'for your computer', Cpu], ['assembly', 'WebAssembly', 'for the browser', Globe]].map(([w, title, sub, Icon], k) => { const I = Icon as typeof Cpu, on = arrive(now, said(w as string) - 0.15, 0.8); return (
              <div key={k} style={{ position: 'absolute', left: 540, right: 0, top: k * 330, height: 290, display: 'flex', alignItems: 'center', gap: 20, opacity: on, transform: `translateX(${(1 - on) * -60}px)` }}><svg width={230} height={290} viewBox="0 0 230 290"><path d={k ? 'M4 -10C90 -10 90 145 210 145' : 'M4 300C90 300 90 145 210 145'} fill="none" stroke="#ffb4aa" strokeWidth={9} strokeLinecap="round" /><path d="M184 119L212 145L184 171" fill="none" stroke="#ffb4aa" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></svg><Plate style={{ flex: 1, height: 280, display: 'flex', alignItems: 'center', gap: 46, padding: '0 60px', textAlign: 'left' }}><I size={140} strokeWidth={1.6} color={color.blood} /><div><div style={{ ...display, fontSize: 88 }}>{title as string}</div><div style={{ fontSize: 42, color: color.muted, marginTop: 8 }}>{sub as string}</div></div></Plate></div>); })}
          </div>
        </Room>
      </Over>
    </>
  );
}
Anything.enter = 'up' as const;

const STRIPES = [46, 72, 58, 84, 39, 66, 51, 77, 44, 62];
/** An agent writes in seconds, and then stands in front of three slow bars. */
function Waiting() {
  const now = useSeconds(), { said } = useScene(), write = said('writes'), again = said('again'), loop = now > again ? ((now - again) % 1.5) / 1.5 : -1;
  const typed = loop >= 0 ? clamp(loop * 5) : clamp((now - write) / 1.5), steps = [['Check', 'checked', Check], ['Build', 'built', Hammer], ['Test', 'tested', TestTube2]] as const, wait = said('waits');
  return (
    <Room ground="blood">
      <div style={{ ...row, gap: 90, transform: `translateX(${mix(glide(now, write - 0.3, 0.9), 635, 355) - 355 * glide(now, said('checked') - 0.4, 0.9)}px)` }}>
        <Rise at={0.1} style={{ width: 340 }}><div style={{ transform: `translateY(${Math.sin(now * (now > wait ? 1.5 : 9)) * (now > wait ? 7 : 3)}px)` }}><Robot size={370} tint="#ffe3de" blink={Math.max(0, Math.sin(now * 1.4) * 12 - 11)} /></div><div style={{ ...display, fontSize: 56, marginTop: 16 }}>An AI agent</div></Rise>
        <Rise at="writes"><Plate style={{ width: 470, height: 560, padding: '44px 42px', textAlign: 'left' }}>{STRIPES.map((w, k) => <div key={k} style={{ height: 20, width: `${w * clamp(typed * 10 - k)}%`, marginLeft: k % 4 === 1 || k % 4 === 2 ? 42 : 0, marginBottom: 27, borderRadius: 10, background: [VS.fn, VS.text, VS.key, VS.type][k % 4] }} />)}</Plate></Rise>
        <div style={{ width: 620, display: 'grid', gap: 28 }}>
          {steps.map(([t, w, Icon], k) => { const from = said(w) - 0.1, g = loop >= 0 ? clamp(loop * 3.4 - 0.5 - k * 0.8) : clamp((now - from) / (k === 2 ? 1.6 : 1.1)); return <Rise key={t} at={w}><Plate lit={g > 0 && g < 1 ? 1 : 0} tint={color.amber} style={{ height: 166, padding: '30px 38px' }}><div style={{ ...row, justifyContent: 'flex-start', gap: 22, ...display, fontSize: 56 }}><Icon size={52} color={color.amber} />{t}</div><div style={{ height: 16, marginTop: 24, borderRadius: 8, background: 'rgba(0,0,0,.45)' }}><div style={{ height: 16, width: `${g * 100}%`, borderRadius: 8, background: color.amber }} /></div></Plate></Rise>; })}
        </div>
      </div>
    </Room>
  );
}

Waiting.enter = 'left' as const;

function TwoCompilers() {
  const now = useSeconds(), { said } = useScene(), first = said('first'), stop = said('stopped') + 0.3, k = clamp((now - first) / (stop - first)), slow = 420 * (1 - (1 - k) ** 2.2), so = said('So');
  const plate = (at: Cue, of: Tongue, title: string, turn: number, wait: number, say: string, lit: number) => (
    <Rise at={at} far={60}><div style={{ ...center, width: 790, height: 760, gap: 34, borderRadius: 30, background: brand(of), boxShadow: `inset 0 0 0 ${2 + lit * 3}px rgba(255,255,255,${0.3 + lit * 0.6}), 0 30px 80px rgba(0,0,0,.5), 0 0 ${40 + lit * 60}px ${LANG[of][2]}88`, filter: `brightness(${mix(lit, 0.72, 1)})` }}>
      <div style={{ ...display, fontSize: 62 }}>{title}</div>
      <div style={{ ...row, gap: 64 }}><Sign of={of} size={210} tint="#fff" /><Gear size={260} turn={turn} tint="#fff" /></div>
      <div style={{ ...display, fontSize: 84 }}>{of}</div>
      <div style={{ width: 620, textAlign: 'left' }}><div style={{ fontSize: 34, fontWeight: 650, marginBottom: 14 }}>{say}</div><div style={{ height: 32, borderRadius: 16, background: 'rgba(0,0,0,.42)' }}><div style={{ height: 32, borderRadius: 16, width: `${wait * 100}%`, background: '#fff' }} /></div></div>
    </div></Rise>
  );
  return (
    <>
      <Web name="interview" looks={[{ at: -3 }, { at: 'creator', to: [420, 400], close: 1.55, seconds: 1.5 }]} />
      <Over from="first" enter="left">
        <Room ground="blood">
          <div style={{ ...row, gap: 60, transform: `translateX(${(1 - glide(now, so - 0.35, 0.9)) * 425}px)` }}>
            {plate('first', 'Rust', 'The first compiler', slow, mix(k, 0.06, 0.96), 'Waiting, more every week', during(now, first, so, 0.5))}
            {plate('So', 'Blood', 'The one after it', Math.max(0, now - so) * 190, 0.07 * glide(now, said('short') - 0.4, 0.6), 'Waiting, kept short', useLit('So'))}
          </div>
        </Room>
      </Over>
      <Over from="wrote"><Web name="rewritten" looks={[{ at: -3, to: [640, 500], close: 1.2 }]} lifts={[{ from: said('wrote') + 0.25 - said(0), to: 99, box: 'row', size: 2, pen: 'compiler' }]} /></Over>
    </>
  );
}
TwoCompilers.enter = 'up' as const;

const K = VS.key, F = VS.fn, Ty = VS.type, Str = VS.str, P = VS.text;
/** The example where it stands in Blood's README, and then what the compiler really said without the word "needs". */
function Needs() {
  const now = useSeconds(), { said, at } = useScene(), cut = glide(now, said('leave') + 0.1, 0.5) - glide(now, said('So') - 0.1, 0.6), no = during(now, said("doesn't") - 0.2, said('So') + 0.2, 0.5), look = during(now, said('see') - 0.2, said('Python') + 9, 0.5);
  const line = (t: [string, string][]) => <div style={{ height: 68, lineHeight: '68px', opacity: 1 - look * 0.62 }}>{t.map(([x, c], k) => <span key={k} style={{ color: c }}>{x}</span>)}</div>;
  return (
    <>
      <Web name="repo" looks={[{ at: -3, to: [600, 3700] }, { at: 0.1, to: 'needs', close: 1.2, seconds: 1.2 }]} lifts={[{ from: 1, to: said('If') + 0.6 - at, box: 'needs', size: 2.85, pen: 'needs' }]} />
      <Over from="If" enter="left">
        <Room ground="blood">
          <div style={{ transform: `translateY(${(1 - glide(now, said("doesn't") - 0.45, 0.8)) * 190}px)`, width: 1640, borderRadius: 28, overflow: 'hidden', background: VS.ground, boxShadow: '0 0 0 1.5px rgba(174,102,182,.45), 0 44px 100px rgba(0,0,0,.6)', textAlign: 'left' }}>
            <Tabs>page_size.blood</Tabs>
            <div style={{ padding: '30px 44px 34px', fontFamily: font.mono, fontWeight: 500, fontSize: 40, fontVariantLigatures: 'none', whiteSpace: 'pre' }}>
              <div style={{ height: 68, lineHeight: '68px', display: 'flex' }}><span><span style={{ color: K }}>fn </span><span style={{ color: F }}>page_size</span><span style={{ color: P }}>() -&gt; </span><span style={{ color: Ty }}>u64 </span></span>
                <span style={{ display: 'inline-block', overflow: 'hidden', width: mix(clamp(cut), 518, 0), opacity: 1 - clamp(cut) }}><span style={{ borderRadius: 8, padding: '6px 4px', background: `rgba(200,255,61,${look})`, color: look > 0.5 ? color.ink : color.text }}>{'needs { std.sys.Fs }'}</span></span><span style={{ color: P }}>{' {'}</span></div>
              {line([['    let ', K], ['text = std.sys.Fs.', P], ['read_text', F], ['(', P], ['"page_size.txt"', Str], [') ?? ', P], ['""', Str]])}
              {line([['    std.num.', P], ['parse_u64', F], ['(text.', P], ['trim', F], ['()) ?? ', P], ['25', Ty]])}
              {line([['}', P]])}
            </div>
          </div>
          <div style={{ position: 'relative', width: 1640, height: 340, marginTop: 36 }}>
            <div style={{ ...fill, opacity: no, transform: `translateY(${(1 - no) * 40}px)` }}><MacTerm title="blood" width={1640} height={340}>
              <div style={{ padding: '14px 26px', fontSize: 30, lineHeight: '52px' }}>
                <div><Prompt where="blood" />blood check</div>
                <div><b style={{ color: '#ff6b5f' }}>rejected</b> service_wiring: this call needs `std.sys.Fs`,</div><div>which the enclosing definition does not hold</div>
                <div>hint: add `needs {'{'} std.sys.Fs {'}'}` after the return type</div><div style={{ color: '#ff6b5f' }}>error: 1 definition(s) refused</div>
              </div>
            </MacTerm></div>
            <div style={{ ...fill, ...row, gap: 120, opacity: 1 - glide(now, said('Python') - 0.45, 0.4) }}>
              <Rise at={['you', 2]} style={{ ...row, gap: 30, ...display, fontSize: 92 }}><Person size={210} tint="#ffe3de" />You</Rise>
              <Rise at="your" style={{ ...row, gap: 30, ...display, fontSize: 92 }}><Robot size={230} tint="#ffe3de" />Your AI</Rise>
            </div>
            <div style={{ ...fill, ...row, gap: 40 }}>{([['Python', 'Python'], ['PHP', 'P'], ['Rust', 'Rust']] as const).map(([l, w]) => <Rise key={l} at={w}><LangCard of={l} width={526} height={290} sign={108} size={74} sub="The first line doesn’t say it" /></Rise>)}</div>
          </div>
        </Room>
      </Over>
    </>
  );
}
Needs.enter = 'left' as const;

/** The sentence from the README, and under it two programs on the same clock. */
function Memory() {
  const now = useSeconds(), { said } = useScene(), W = 1240, run = clamp((now - said('nothing') + 0.3) / 7), blood = clamp((now - said('starts') + 0.1) / 2.2), before = glide(now, said('Blood') - 0.1, 0.9), clean = said('clean');
  return (
    <Web name="repo" looks={[{ at: -3, to: 'memory', close: 1.1 }]} lifts={[{ from: 0, to: 99, box: 'memory', size: 2, y: 220, pen: 'garbage' }]}>
      <Rise at={said('nothing') - 0.35 - said(0)} style={{ position: 'absolute', left: 110, top: 366 }}><Plate style={{ width: 1700, height: 520 }} /></Rise>
      <div style={{ position: 'absolute', left: 120, top: 398, width: 1640, display: 'grid', gap: 24 }}>
        <Rise at="nothing" style={{ display: 'flex', alignItems: 'center', gap: 40 }}><div style={{ width: 360, textAlign: 'right', ...display, fontSize: 50 }}>With a collector</div><div style={{ position: 'relative', width: W, height: 160, borderRadius: 18, background: color.raised, overflow: 'hidden' }}><div style={{ ...fill, right: 'auto', width: W * run, background: color.bar }} />{[0.22, 0.46, 0.7, 0.93].map((x) => <div key={x} style={{ position: 'absolute', left: x * W - 62, top: 0, width: 96, height: 160, background: color.amber, opacity: run > x ? 1 : 0 }} />)}</div></Rise>
        <div style={{ height: 50, marginLeft: 400, width: W, ...row, opacity: arrive(now, clean, 0.7), fontSize: 38, fontWeight: 650, color: color.amber }}>Cleaning up while the program runs</div>
        <Rise at="Blood" style={{ display: 'flex', alignItems: 'center', gap: 40 }}><div style={{ width: 360, ...row, justifyContent: 'flex-end' }}><Name side="blood" size={72} /></div><div style={{ position: 'relative', width: W, height: 160 }}><div style={{ ...row, position: 'absolute', left: 0, width: 300, height: 160, borderRadius: 18, overflow: 'hidden', background: color.raised }}><div style={{ ...fill, background: color.lime, transformOrigin: 'left', transform: `scaleX(${before})` }} /><span style={{ position: 'relative', ...display, fontSize: 46, color: color.ink, opacity: before }}>Worked out</span></div><div style={{ position: 'absolute', left: 324, top: -16, height: 192, width: 6, borderRadius: 3, background: color.text, opacity: arrive(now, said('before'), 0.5) }} /><div style={{ position: 'absolute', left: 354, width: W - 354, height: 160, borderRadius: 18, overflow: 'hidden', background: color.raised }}><div style={{ ...fill, background: color.bar, transformOrigin: 'left', transform: `scaleX(${blood})` }} /></div></div></Rise>
      </div>
    </Web>
  );
}
Memory.enter = 'up' as const;

const WORDS = /(\/\/.*|"[^"]*"|\b(?:def|return|while|if|for|in|function|let|const|fn|mut|pub|module|use|True|False|true|false|needs)\b|\b[\d_]+(?:u64)?\b)/;
/** The four programs of the race, as they stand in video/languages. */
function SameJob() {
  const now = useSeconds(), { said } = useScene(), up = arrive(now, said('Count') - 0.1, 0.9);
  return (
    <Room ground="blood">
      <div style={{ ...fill, perspective: 2600, perspectiveOrigin: '50% 40%' }}>
        {(['Python', 'Node', 'Rust', 'Blood'] as const).map((l, k) => { const g = arrive(now, said('four') - 0.25 + k * 0.13, 1.1); return (
          <div key={l} style={{ position: 'absolute', left: 66 + k * 452, top: mix(up, 190, 270), width: 432, height: 540, borderRadius: 22, overflow: 'hidden', background: VS.ground, boxShadow: `0 0 0 2px ${LANG[l][2]}, 0 0 70px ${LANG[l][2]}66, 0 40px 90px rgba(0,0,0,.5)`, opacity: clamp(g * 1.4), transform: `translateY(${(1 - g) * 260}px) rotateY(${(1.5 - k) * 7}deg)`, textAlign: 'left' }}>
            <div style={{ height: 92, background: brand(l), ...row, gap: 18, ...display, fontSize: 50, color: LANG[l][4] }}><Sign of={l} size={54} tint={LANG[l][1]} />{l}</div>
            <div style={{ padding: '28px 20px', fontFamily: font.mono, fontSize: 18.5, lineHeight: '40px', fontVariantLigatures: 'none', whiteSpace: 'pre', color: P }}>{SOURCE[l].trimEnd().split('\n').map((t, n) => <div key={n} style={{ height: 40 }}>{t.split(WORDS).map((x, j) => <span key={j} style={j % 2 ? { color: /^\d/.test(x) ? Ty : /^["/]/.test(x) ? Str : K } : undefined}>{x}</span>)}</div>)}</div>
          </div>); })}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 66, ...display, fontSize: 104, textShadow: GLOW, opacity: up, transform: `translateY(${(1 - up) * -50}px)` }}>Prime numbers below 3,000,000</div>
    </Room>
  );
}
SameJob.enter = 'left' as const;

const LANES = [['Python', 'seconds'], ['Node', 'about'], ['Rust', 'one'], ['Blood', ['one', 2]]] as const;
/** The race at its real speed: every bar needs as long as its program did. */
function Race() {
  const now = useSeconds(), { said, at } = useScene(), go = said('Python') + 0.15, tie = glide(now, said('too'), 0.5), long = (l: string) => primes.results[l as 'Node'].median_s;
  return (
    <Room>
      <div style={{ ...display, fontSize: 92, marginBottom: 40 }}>Who counts them first?</div>
      <div style={{ width: 1640, display: 'grid', gap: 28 }}>
        {LANES.map(([l, time], k) => {
          const s = long(l), g = clamp((now - go) / s), told = k ? arrive(now, said(time as Cue), 0.5) : arrive(now, go, 0.3), up = arrive(now, at + 0.1 + k * 0.08, 0.8), win = k > 1 ? tie : 0;
          return (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 34, height: 130, opacity: up, transform: `translateX(${(1 - up) * -80}px)` }}>
              <LangPill of={l} height={104} width={310} size={56} />
              <div style={{ position: 'relative', flex: 1, height: 96, borderRadius: 16, overflow: 'hidden', background: color.raised, boxShadow: 'inset 0 0 0 1.5px rgba(244,245,240,.14)' }}><div style={{ ...fill, transformOrigin: 'left', transform: `scaleX(${g})`, background: `color-mix(in srgb, ${color.lime} ${Math.round(win * 100)}%, ${tintOf(l)})` }} /></div>
              <div style={{ width: 290, textAlign: 'left', ...display, fontSize: 82, fontVariantNumeric: 'tabular-nums', opacity: told, color: win > 0.5 ? color.lime : color.text }}>{(k ? s : Math.min(s, Math.max(0, now - go))).toFixed(2)} <span style={{ fontSize: 44, color: color.muted }}>s</span></div>
            </div>
          );
        })}
      </div>
      <Source at="Python">Shown at its real speed. My Mac, the middle of ten rounds</Source>
    </Room>
  );
}

Race.enter = 'up' as const;

const CODE = [64, 88, 52, 76, 40, 70];
function Machine() {
  const now = useSeconds(), { said } = useScene(), read = Math.max(0, now - said('another')), line = Math.floor(read * 1.7) % CODE.length, turn = glide(now, said('turn') - 0.1, 1.1), lead = useLit('advantage');
  const stripes = (fresh: number, on = -1) => <div style={{ width: 360, height: 300, borderRadius: 20, background: VS.ground, boxShadow: 'inset 0 0 0 1.5px rgba(174,102,182,.4)', padding: '30px 30px', boxSizing: 'border-box', position: 'relative', overflow: 'hidden' }}>{CODE.map((w, k) => <div key={k} style={{ height: 18, width: `${w}%`, marginLeft: k % 3 === 1 ? 30 : 0, marginBottom: 24, borderRadius: 9, background: on === k ? color.amber : color.bar, opacity: 1 - fresh }} />)}{fresh > 0 && <div style={{ ...fill, ...center, opacity: fresh, fontFamily: font.mono, fontSize: 32, lineHeight: 1.38, color: color.lime, letterSpacing: 2 }}>{['01001000', '11010010', '10110101', '00101110', '11100011'].map((b) => <div key={b}>{b}</div>)}</div>}</div>;
  return (
    <Room ground="blood">
      <div style={{ ...row, gap: 56 }}>
        <Rise at={0.1} far={60}><Plate style={{ ...center, width: 850, height: 760, gap: 40 }}>
          <div style={{ ...row, gap: 40, height: 112 }}><Rise at="Python" far={20}><LangPill of="Python" height={112} width={330} size={62} /></Rise><Rise at="P" far={20}><LangPill of="PHP" height={112} width={330} size={62} /></Rise></div>
          <div style={{ ...row, gap: 34 }}><Rise at="another" side={-50} far={0}><div style={{ ...center, gap: 14, width: 250 }}><Gear size={150} turn={read * 60} tint={color.amber} /><div style={{ fontSize: 32, fontWeight: 700, color: color.amber }}>Another program</div></div></Rise>{stripes(0, now > said('another') ? line : -1)}</div>
          <Rise at="while" far={16} style={{ fontSize: 40, fontWeight: 600 }}>Line by line, while it runs</Rise>
        </Plate></Rise>
        <Rise at={0.25} far={60}><Plate lit={lead} style={{ ...center, width: 850, height: 760, gap: 40 }}>
          <div style={{ ...row, gap: 40, height: 112 }}><Rise at={['Blood', 1]} far={20}><LangPill of="Blood" height={112} width={330} size={62} /></Rise><Rise at="Rust" far={20}><LangPill of="Rust" height={112} width={330} size={62} /></Rise></div>
          <div style={{ ...row, gap: 34 }}>{stripes(turn)}<div style={{ ...center, gap: 14, width: 250, opacity: turn, transform: `translateX(${(1 - turn) * -40}px)` }}><Cpu size={150} strokeWidth={1.5} color={color.lime} /><div style={{ fontSize: 32, fontWeight: 700, color: color.lime }}>Your processor</div></div></div>
          <Rise at="first" far={16} style={{ fontSize: 40, fontWeight: 600 }}>Machine code, before it starts</Rise>
        </Plate></Rise>
      </div>
    </Room>
  );
}

Machine.enter = 'left' as const;

function AgainstRust() {
  const now = useSeconds(), { said, at } = useScene(), tie = arrive(now, said('tie') - 0.1, 0.8), hot = arrive(now, said('lifetimes') - 0.1, 0.6);
  const sig = (t: [string, number?][]) => t.map(([x, on], k) => <span key={k} style={on ? { color: hot > 0.5 ? color.ink : color.amber, background: `rgba(255,179,71,${hot})`, borderRadius: 6, padding: '4px 2px' } : undefined}>{x}</span>);
  return (
    <>
      <Room ground="blood">
        <div style={{ ...row, gap: 70 }}>
          {(['Rust', 'Blood'] as const).map((l, k) => <div key={l} style={{ ...row, flexDirection: k ? 'row' : 'row-reverse', gap: 70 }}>{k === 1 && <div style={{ ...display, fontSize: 340, color: color.lime, opacity: tie, transform: `scale(${mix(tie, 0.5, 1)})` }}>=</div>}<Rise at={0}><LangCard of={l} width={560} height={590} sign={230} name={false} style={{ gap: 26 }}><div style={{ ...display, fontSize: 96 }}>{l}</div><div style={{ ...display, fontSize: 84, fontVariantNumeric: 'tabular-nums' }}>{primes.results[l].median_s.toFixed(3)} s</div></LangCard></Rise></div>)}
        </div>
        <Rise at="save" style={{ ...display, fontSize: 92, marginTop: 50 }}>What you save is the waiting</Rise>
      </Room>
      <Over from="One" enter="left">
        <Room ground="blood">
          <div style={{ ...display, fontSize: 92, marginBottom: 30 }}>One changed line, checked again</div>
          <div style={{ position: 'relative', width: 1650, height: 620 }}>
            <div style={{ ...fill, opacity: 1 - glide(now, said(['Rust', 2]) - 0.5, 0.45) }}>
              <svg width={1650} height={500} viewBox="0 0 1650 500">{Array.from({ length: 610 }, (_, k) => { const g = arrive(now, said('One') + 0.25 + (k % 50) * 0.012, 0.5), hit = k === 273, h = hit ? glide(now, said('single') - 0.1, 0.4) : 0; return <rect key={k} x={(k % 50) * 33 + 2 - h * 10} y={Math.floor(k / 50) * 38 + 4 - h * 10} width={25 + h * 20} height={28 + h * 20} rx={5} opacity={g * (hit ? 1 : 0.55)} fill={h > 0.3 ? color.amber : color.bar} />; })}</svg>
              <Rise at="sixty" far={16} style={{ fontSize: 50, fontWeight: 650, color: '#ffc9c0', marginTop: 24 }}>61,000 lines, and one of them changed</Rise>
            </div>
            <div style={{ ...fill, ...row, gap: 50, opacity: glide(now, said(['Rust', 2]) - 0.45, 0.45) }}>
              <Dial label={<LangPill of="Rust" height={108} width={290} size={60} />} value={0.27} most={0.27} at={['Rust', 2]} digits={2} unit="s" tint={tintOf('Rust')} />
              <Dial label={<LangPill of="Blood" height={108} width={290} size={60} />} value={0.08} most={0.27} at="Blood" digits={2} unit="s" tint={color.blood} win={glide(now, said('less') + 0.1, 0.5)} />
            </div>
          </div>
          <Source at={['Rust', 2]}>Measured by Capital &amp; Compute, not by me</Source>
        </Room>
      </Over>
      <Over from={['You', 2]}>
        <Web name="lifetimes" back={['You', 2]} looks={[{ at: -3 }]} lifts={[{ from: said('part') + 0.25 - at, to: 99, box: 'hard', size: 2, y: 250, pen: 'hard' }]}>
          <div style={{ position: 'absolute', left: 150, top: mix(glide(now, said('part') - 0.45, 0.8), 220, 440) }}>
            {([['Rust', [['fn longer'], ["<'a>", 1], ['(a: &'], ["'a", 1], [' str, b: &'], ["'a", 1], [' str) -> &'], ["'a", 1], [' str']]], ['Blood', [['fn longer(a: str, b: str) -> view str']]]] as [Tongue, [string, number?][]][]).map(([l, t], k) => <Rise key={l} at={k ? 'write' : 0.2 as Cue} style={{ marginBottom: 30 }}><Plate lit={k ? arrive(now, said('hard'), 0.5) : 0} style={{ width: 1620, height: 200, display: 'flex', alignItems: 'center', gap: 48, padding: '0 40px', background: VS.ground }}><LangPill of={l} height={112} width={290} size={60} /><span style={{ fontFamily: font.mono, fontSize: 41, fontWeight: 500, fontVariantLigatures: 'none', whiteSpace: 'pre' }}>{sig(t)}</span></Plate></Rise>)}
          </div>
        </Web>
      </Over>
    </>
  );
}
AgainstRust.enter = 'up' as const;

/** Rust's own pages, the table of the Blood team, and the warning at the top of Blood's README. */
function RustAhead() {
  const { said, at } = useScene();
  return (
    <>
      <Ground name="blood" />
      <div style={{ ...fill, perspective: 2400, perspectiveOrigin: '50% 40%' }}>
        <Stand at={0} left={70} top={90} lean={8}><Pane name="rust" width={870} height={600} x={720} y={0} close={1.02} /></Stand>
        <Stand at={0.15} left={980} top={90} lean={-8}><Pane name="crates" width={870} height={600} x={790} y={mix(glide(useSeconds(), said('libraries') - 0.4, 1.3), 0, 230)} close={1.3} /></Stand>
      </div>
      {([['safety', 70, 'Safety'], ['libraries', 980, 'Libraries']] as const).map(([w, left, t]) => <Rise key={w} at={w} style={{ position: 'absolute', left, width: 870, top: 748, ...row }}><Badge kind="rust" width={520} height={116} size={68}>{t}</Badge></Rise>)}
      <Over from="really" enter="left">
        <Web name="bench" looks={[{ at: -3 }, { at: said('really') + 0.2 - at, to: 'row', close: 1.3 }]} lifts={[{ from: 'own', to: 99, box: 'row', size: 1.24, y: 330, pen: 'thirteen' }]}>
          <Rise at={said('own') + 0.35 - at} style={{ position: 'absolute', left: 260, top: 622 }}><Bars width={1400} unit="s" digits={2} win={0} winAt="thirteen" rows={[{ name: 'Rust', value: 0.74, at: said('shows') - at, tint: tintOf('Rust') }, { name: 'Blood', value: 9.48, at: said('shows') + 0.35 - at, tint: color.blood }]} /><div style={{ marginTop: 26, textAlign: 'center', fontSize: 34, fontWeight: 600, color: color.muted }}>One changed line, built again, in a million lines</div></Rise>
        </Web>
      </Over>
      <Over from="still"><Web name="repo" looks={[{ at: -3, to: [600, 2300] }, { at: said('still') - 0.3 - at, to: 'early', close: 1.2 }]} lifts={[{ from: 'makers', to: 99, box: 'early', size: 1.9, pen: 'change' }]} /></Over>
    </>
  );
}
RustAhead.enter = 'left' as const;

function TwoThings() {
  const now = useSeconds(), { said, at } = useScene(), W = 850, H = 520, b = useLit(['Blood', 2], ['Next', 2]), n = useLit(['Next', 2]), pair = glide(now, said(['Blood', 2]) - 0.2, 0.9);
  const under = (at: Cue, left: number, kind: 'blood' | 'next', text: string) => <Rise at={at} style={{ position: 'absolute', left, width: W, top: 704, ...row }}><Badge kind={kind} width={760} height={124} size={66}>{text}</Badge></Rise>;
  return (
    <>
      <Room ground="vein">
        <Big size={190} words={[['What', 'what'], ['about', 'about'], ['us,', 'us']]} />
        <Big size={190} words={[['who', 'who'], ['build', 'build'], ['websites?', 'websites']]} />
      </Room>
      <Over from="Blood" enter="left">
      <Ground name="blood" />
      <div style={{ ...fill, perspective: 2400, perspectiveOrigin: '50% 40%' }}>
        <Stand at={said('Blood') - 0.2 - at} left={80} top={110} lean={mix(b, 11, 3)} lit={Math.max(b, 1 - pair, n * 0.5)}><Pane name="home" width={W} height={H} x={400} y={70} close={1.35} /></Stand>
        <Stand at="Next" left={990} top={110} lean={-mix(n, 11, 3)} lit={Math.max(n, 1 - pair)}><Pane name="nextjs" width={W} height={H} y={90} /></Stand>
      </div>
      {under('language', 80, 'blood', 'A language')}
      {under('framework', 990, 'next', 'A framework for React')}
      </Over>
      <Over from="ten"><Web name="next2016" looks={[{ at: -3 }]} lifts={[{ from: 'ten', to: 99, box: 'date', size: 2.5, pen: 'years', y: 440 }]}><Rise at="years" style={{ position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', ...display, fontSize: 84 }}>The first Next.js</Rise></Web></Over>
    </>
  );
}
TwoThings.enter = 'up' as const;

/** What stands on the server, and what travels to the browser. Next.js above, Blood below. */
function Sides() {
  const now = useSeconds(), { said, at } = useScene(), text = glide(now, said('text') - 0.4, 0.7), small = R.splits.code.blood.find(([n]) => /java/i.test(n))?.[1];
  const go = (at: number) => (now < at ? 0 : ((now - at) % 1.9) / 1.9);
  const line = (side: 'blood' | 'next', when: Cue, server: ReactNode, serverAt: Cue, what: ReactNode, sub: string, whatAt: Cue, many: number, zero: string) => {
    const t = said(whatAt), p = go(t), seen = arrive(now, t, 0.7);
    return (
      <Rise at={side === 'next' ? when : said('Next') + 0.15 - at} far={60} style={{ filter: side === 'blood' && now < said(when) + 0.5 ? `brightness(${mix(glide(now, said(when) - 0.1, 0.5), 0.55, 1)})` : undefined }}><Plate lit={Math.max(during(now, said(when), side === 'next' ? said(['Blood', 2]) : said('text') + 20, 0.5) * 0.9, 0)} tint={color[side]} style={{ width: 1680, height: 370, display: 'flex', alignItems: 'center', padding: '0 46px', gap: 30 }}>
        <div style={{ width: 250, ...row, justifyContent: 'flex-start' }}><Name side={side} size={56} /></div>
        <Rise at={serverAt}><div style={{ ...center, width: 320, height: 270, gap: 16, borderRadius: 22, background: 'rgba(0,0,0,.42)', boxShadow: `inset 0 0 0 1.5px ${color[side]}55` }}>{server}</div></Rise>
        <div style={{ flex: 1, height: 270, position: 'relative' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 133, height: 5, borderRadius: 3, background: color.rule }} />
          <div style={{ opacity: seen * clamp(1 - text * 2) }}>{Array.from({ length: many }, (_, k) => { const g = clamp(p * 1.25 - k * 0.05); return <div key={k} style={{ position: 'absolute', left: `calc(${g * 100}% - 24px)`, top: 111, width: 48, height: 48, borderRadius: 10, background: color[side], opacity: Math.sin(Math.PI * g) }} />; })}</div>
          <Rise at={whatAt} style={{ position: 'absolute', left: 0, right: 0, top: 26 }}><div style={{ opacity: clamp(1 - text * 2), ...display, fontSize: 48, whiteSpace: 'nowrap' }}>{what}</div></Rise>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 188, opacity: seen * clamp(1 - text * 2), fontSize: 27, fontWeight: 600, color: color.muted, whiteSpace: 'nowrap' }}>{sub}</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 10, opacity: clamp(text * 2 - 1) }}><div style={{ ...display, fontSize: 92, color: zero.startsWith('0') && now > said('no') ? color.lime : color.text, fontVariantNumeric: 'tabular-nums' }}>{zero}</div><div style={{ marginTop: 52, fontSize: 30, fontWeight: 600, color: color.muted }}>JavaScript on a page with only text</div></div>
        </div>
        <Browser width={330} height={270}><div style={{ padding: 24, textAlign: 'left' }}>{[74, 92, 58].map((w, k) => <div key={k} style={{ height: 16, width: `${w}%`, marginBottom: 18, borderRadius: 8, background: color.bar }} />)}<div style={{ width: 150, height: 52, marginTop: 30, borderRadius: 12, background: color[side], opacity: seen * clamp(1 - text * 2), ...row }}><MousePointerClick size={32} color={color.ink} /></div></div></Browser>
      </Plate></Rise>
    );
  };
  return (
    <>
    <Web name="bloodweb" looks={[{ at: -3 }, { at: 0.4, to: 'what', close: 1.15 }]} lifts={[{ from: 'own', to: said('Next') + 0.6 - at, box: 'what', size: 1.85, pen: 'framework' }]} />
    <Over from="Next"><Room ground="blood">
      <div style={{ display: 'grid', gap: 40 }}>
        {line('next', 'Next', <><Logo path={siNodedotjs.path} size={104} fill={tintOf('Node')} /><div style={{ ...display, fontSize: 40 }}>Node + your code</div></>, 'Node', <span style={{ ...row, gap: 16 }}><Logo path={siReact.path} size={50} fill="#61dafb" />React + components</span>, 'as JavaScript', 'React', 7, R.text[1])}
        {line('blood', ['Blood', 2], <><Package size={104} strokeWidth={1.6} color={color.blood} /><div style={{ ...display, fontSize: 40 }}>One program</div></>, 'finished', 'WebAssembly', small ? `plus ${(small / 1000).toFixed(1)} kB of framework JavaScript` : '', 'click', 3, R.text[0])}
      </div>
    </Room></Over>
    </>
  );
}
Sides.enter = 'left' as const;

function Paper() {
  const now = useSeconds(), { said } = useScene(), go = glide(now, said('I') - 0.1, 1), up = (k: number) => arrive(now, said('see') + k * 0.15, 0.9);
  const ink = { fill: 'none', stroke: color.ink, strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const, draw = glide(now, said('sounds') - 0.3, 1.5);
  return (
    <Room ground="vein">
      <div style={{ ...row, gap: 60 }}>{(['blood', 'next'] as const).map((s, k) => <div key={s} style={{ opacity: up(k), transform: `translateY(${(1 - up(k)) * 120}px)` }}><Still name={`shop-${s}`} frame="home" width={800} /><div style={{ marginTop: 30, ...row }}><Badge kind={s} width={420} height={100} size={56}>{s === 'next' ? 'Next.js' : 'Blood'}</Badge></div></div>)}</div>
      <div style={{ position: 'absolute', left: 460, top: 120, width: 1000, height: 690, background: '#fdfcf6', boxShadow: '0 40px 90px rgba(0,0,0,.5)', transform: `translate(${go * 300}px, ${go * -1100}px) rotate(${mix(go, -2.5, 24)}deg)` }}>
        <svg width={1000} height={690} viewBox="0 0 1000 690" strokeDasharray={1} strokeDashoffset={1 - draw}>
          <path {...ink} pathLength={1} d="M110 130h260v170H110z" /><path {...ink} pathLength={1} d="M630 130h260v170H630z" /><path {...ink} pathLength={1} d="M390 215h216M580 190l28 25-28 25" /><path {...ink} pathLength={1} d="M110 420h260v170H110z" /><path {...ink} pathLength={1} d="M630 420h260v170H630z" /><path {...ink} pathLength={1} d="M390 505h216M580 480l28 25-28 25" />
        </svg>
        {[['server', 110, 232], ['browser', 630, 232], ['server', 110, 522], ['browser', 630, 522]].map(([t, x, y], k) => <div key={k} style={{ position: 'absolute', left: x as number, top: (y as number) - 42, width: 260, textAlign: 'center', ...display, fontSize: 48, color: color.ink, opacity: draw }}>{t}</div>)}
      </div>
    </Room>
  );
}

Paper.enter = 'up' as const;

const Rush = () => <Play name="rush-named" beats={[[0, 'names'], ['thousand', 'send'], ['Every', 'first'], ['gone', 'gone']]} ground="blood" looks={[{ at: ['Next', 1], to: 'right', close: 1.5 }, { at: ['Blood', 1], to: 'left', close: 1.5 }, { at: 'hundred', close: 1 }]} />;
Rush.enter = 'left' as const;

/** A time as a part of a circle. The longest of the two goes all the way round. */
function Dial({ label, value, most, at, digits, unit, tint, win = 0 }: { label: ReactNode; value: number; most: number; at: Cue; digits: number; unit: string; tint: string; win?: number }) {
  const now = useSeconds(), { said } = useScene(), g = glide(now, said(at) - 0.1, 1), part = (value / most) * g, c = `color-mix(in srgb, ${color.lime} ${Math.round(win * 100)}%, ${tint})`;
  return (
    <Plate lit={win} style={{ width: 800, height: 620, padding: '30px 45px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ textAlign: 'left' }}><div style={{ ...row, justifyContent: 'flex-start', gap: 20, ...display, fontSize: 66, color: tint }}>{label}</div><div style={{ ...display, fontSize: 130, marginTop: 44, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', opacity: clamp(g * 3), color: win > 0.5 ? color.lime : color.text }}>{(value * g).toFixed(digits)} <span style={{ fontSize: 60, color: color.muted }}>{unit}</span></div></div>
      <svg width={360} height={360} viewBox="-100 -100 200 200"><circle r={78} fill="none" stroke="rgba(0,0,0,.45)" strokeWidth={30} /><g transform="rotate(-90)"><circle r={78} fill="none" stroke={c} strokeWidth={30} pathLength={1} strokeDasharray={`${part > 0.999 ? 1.01 : part} 2`} opacity={g > 0 ? 1 : 0} /><path d="M0 0H56" stroke={color.text} strokeWidth={7} strokeLinecap="round" transform={`rotate(${part * 360})`} /></g><circle r={9} fill={color.text} /></svg>
    </Plate>
  );
}
type Key = 'memory' | 'code' | 'deploy' | 'orders' | 'live' | 'lines' | 'reload' | 'build';
type Shown = { name: Key; title: string; from: Cue; blood: Cue; next: Cue; win: Cue; /** How much one block is, and in words. Without it, two bars. */ one?: number; block?: string; unit: string; digits?: number };
const valueOf = (name: Key, k: 0 | 1) => parseFloat(R[name][k].replace(/,/g, ''));
/** Both amounts in blocks of the same size, so the eye can compare them. They fall in while the number is said. */
function Blocks({ m }: { m: Shown }) {
  const now = useSeconds(), { said } = useScene(), better = R.better[m.name], W = 800, H = 380, gap = 6, counts = ([0, 1] as const).map((k) => valueOf(m.name, k) / m.one!), most = Math.max(...counts), won = glide(now, said(m.win) + 0.35, 0.5);
  let cols = 1; while (((W - 90 + gap) / cols) * Math.ceil(most / cols) > H) cols++;
  const size = (W - 90 + gap) / cols - gap;
  return (
    <>
      <div style={{ ...display, fontSize: 92, marginBottom: 30 }}>{m.title}</div>
      <div style={{ ...row, gap: 50 }}>
        {(['blood', 'next'] as const).map((s, k) => {
          const at = said(k ? m.next : m.blood) - 0.1, n = counts[k]!, win = better === s ? won : 0, told = glide(now, at, 0.8);
          return (
            <Plate key={s} lit={win} style={{ width: W, height: 630, boxSizing: 'border-box', padding: '36px 45px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 120, marginBottom: 40 }}><Name side={s} size={62} /><span style={{ ...display, fontSize: 104, fontVariantNumeric: 'tabular-nums', opacity: clamp(told * 3), color: win > 0.5 ? color.lime : color.text }}>{(valueOf(m.name, k as 0 | 1) * told).toLocaleString('en-US', { minimumFractionDigits: m.digits ?? 0, maximumFractionDigits: m.digits ?? 0 })} <span style={{ fontSize: 50, color: color.muted }}>{m.unit}</span></span></div>
              <div style={{ position: 'relative', height: H }}>{m.name === 'memory' && now < said('ten') && <svg width={710} height={H} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - glide(now, said('ten') - 0.5, 0.4) }}>{Array.from({ length: 1000 }, (_, i) => <circle key={i} cx={(i % 50) * 14.2 + 7} cy={Math.floor(i / 50) * 18 + 10} r={4.6} fill={color.text} opacity={now > said('thousand') + ((i * 617) % 1000) * 0.0009 ? 0.75 : 0.1} />)}</svg>}{Array.from({ length: Math.ceil(n) }, (_, i) => { const g = arrive(now, at + (i / most) * 1.1, 0.45); return g > 0 && <div key={i} style={{ position: 'absolute', left: (i % cols) * (size + gap), bottom: Math.floor(i / cols) * (size + gap), width: size * Math.min(1, n - i), height: size, borderRadius: Math.min(8, size * 0.16), opacity: clamp(g * 2), transform: `translateY(${(1 - g) * -70}px)`, background: `color-mix(in srgb, ${color.lime} ${Math.round(win * 100)}%, ${color[s]})` }} />; })}</div>
            </Plate>
          );
        })}
      </div>
      <div style={{ marginTop: 20, fontSize: 32, fontWeight: 600, color: color.muted }}>{m.block}</div>
    </>
  );
}
function Times({ m }: { m: Shown }) {
  const now = useSeconds(), { said } = useScene(), v = [valueOf(m.name, 0), valueOf(m.name, 1)] as const, won = glide(now, said(m.win) + 0.6, 0.5), most = Math.max(...v);
  return <><div style={{ ...display, fontSize: 92, marginBottom: 40 }}>{m.title}</div><div style={{ ...row, gap: 50 }}>{(['blood', 'next'] as const).map((s, k) => <Dial key={s} label={<Name side={s} size={66} />} value={v[k]!} most={most} at={k ? m.next : m.blood} digits={m.digits ?? 1} unit={m.unit} tint={color[s]} win={R.better[m.name] === s ? won : 0} />)}</div></>;
}
/** One measurement after the other, each one as large as the screen. */
function Measured({ list, ground, before }: { list: Shown[]; ground?: GroundName; before?: ReactNode }) {
  return <Room ground={ground}>{before && <Phase until={list[0]!.from}>{before}</Phase>}{list.map((m, k) => <Phase key={m.name} from={k || before ? m.from : undefined} until={list[k + 1]?.from}>{m.one ? <Blocks m={m} /> : <Times m={m} />}</Phase>)}</Room>;
}
const Light = () => <Measured ground="blood" list={[
  { name: 'memory', title: 'Memory with 1,000 visitors', from: 0.1, blood: 'ten', next: 'two', win: 'two', one: 1, block: 'One block is 1 MB', unit: 'MB', digits: 1 },
  { name: 'code', title: 'Code for the product page', from: 'product', blood: 'eighty-five', next: 'forty-two', win: 'forty-two', one: 1, block: 'One block is 1 kB', unit: 'kB', digits: 1 },
  { name: 'deploy', title: 'The folder for your server', from: 'folder', blood: 'seven', next: 'thirty-four', win: 'thirty-four', one: 1, block: 'One block is 1 MB', unit: 'MB', digits: 1 }]} />;
const Fast = () => <Measured ground="win" list={[
  { name: 'orders', title: 'Orders in one second', from: 0.1, blood: 'twenty-seven', next: 'seven', win: 'seven', one: 100, block: 'One block is 100 orders', unit: '' },
  { name: 'live', title: 'Live on a slow connection', from: 'On', blood: ['two', 2], next: 'two', win: ['two', 2], unit: 's', digits: 1 }]} />;
const Other = () => <Measured ground="next" before={<><Name side="next" size={250} style={{ color: color.text }} /><Rise at="other" style={{ ...display, fontSize: 130, marginTop: 50, color: color.next }}>wins these three</Rise></>} list={[
  { name: 'lines', title: 'Lines of code we wrote', from: 'needs', blood: 'thousand', next: 'Nine', win: 'thousand', one: 10, block: 'One block is 10 lines', unit: '' },
  { name: 'reload', title: 'From saving a file to seeing it', from: 'When', blood: 'eight', next: 'once', win: 'eight', unit: 's', digits: 2 },
  { name: 'build', title: 'A clean build', from: 'clean', blood: 'eleven', next: 'two', win: 'eleven', unit: 's', digits: 1 }]} />;

Light.enter = 'up' as const;
Fast.enter = 'left' as const;
Other.enter = 'up' as const;

function Table() {
  const rows = [['Memory with 1,000 visitors', 'memory'], ['Code on the product page', 'code'], ['Folder for the server', 'deploy'], ['Orders in one second', 'orders'], ['Live on a slow connection', 'live'], ['Lines of code we wrote', 'lines'], ['From saving a file to seeing it', 'reload'], ['Clean build', 'build']] as const;
  return (
    <Room>
      <div style={{ width: 1640, display: 'flex', alignItems: 'center', height: 96 }}><div style={{ flex: 1, textAlign: 'left', paddingLeft: 20, ...display, fontSize: 70 }}>The results</div>{(['blood', 'next'] as const).map((s) => <div key={s} style={{ width: 330, ...row }}><Name side={s} size={52} /></div>)}</div>
      {rows.map(([label, key], k) => <Result key={key} label={label} at={0.05 + k * 0.07} winAt={0.5 + k * 0.1} blood={R[key][0]} next={R[key][1]} better={R.better[key]} width={1640} height={88} size={54} />)}
    </Room>
  );
}

Table.enter = 'left' as const;

const RULES = [['design', 'The same design, database and tests', 'In', Database], ['write', 'No JavaScript from us in Blood', 'built', Type], ['built', 'Both built with an AI called Claude', 'if', Layers], ['if', 'If Next.js wins, I say it', null, Check]] as const;
function Fair() {
  const now = useSeconds(), { said, to, at } = useScene(), open = glide(now, said('empty'), 0.8), out = glide(now, said('build') - 0.1 > said('empty') ? said('build') : said('empty') + 0.3, 1.1), up = arrive(now, at, 1);
  return (
    <Room ground="blood">
      <Phase until="keep">
        <div style={{ position: 'relative', width: 1680, height: 820, opacity: up }}>
          {(['blood', 'next'] as const).map((s, k) => <div key={s} style={{ position: 'absolute', left: 840 - 370, top: 30, opacity: clamp(out * 2.2), transform: `translate(${(k ? 1 : -1) * mix(out, 40, 430)}px, ${mix(out, 430, 0)}px) scale(${mix(out, 0.2, 1)})` }}><Still name={`shop-${s}`} frame="home" width={740} /></div>)}
          <div style={{ position: 'absolute', left: 640, top: 500 }}><Folder size={400} open={open} /></div>
        </div>
      </Phase>
      <Phase from="keep">
        <div style={{ ...display, fontSize: 112, marginBottom: 40, textShadow: GLOW }}>To keep it fair</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 34, width: 1720 }}>
          {RULES.map(([w, text, until, Icon], k) => { const lit = during(now, said(w), until ? said(until) : to + 2, 0.45), g = glide(now, said(w) - 0.1, 0.5), up = arrive(now, said('keep') + k * 0.1, 0.9); return (
            <div key={text} style={{ opacity: up, transform: `translateY(${(1 - up) * 80}px) scale(${1 + lit * 0.02})` }}>
              <Plate lit={lit} style={{ ...center, height: 318, gap: 28, padding: '0 40px' }}>
                <Icon size={104} strokeWidth={1.8} color={lit > 0.5 ? color.lime : color.muted} style={{ opacity: mix(g, 0.35, 1) }} />
                <span style={{ ...display, fontSize: 58, whiteSpace: 'nowrap', opacity: g, transform: `translateY(${(1 - g) * 16}px)` }}>{text}</span>
              </Plate>
            </div>); })}
        </div>
      </Phase>
    </Room>
  );
}

Fair.enter = 'up' as const;

const SLICES = ['home', 'wall', 'buying', 'live', 'text'] as const, SLICE = { home: 'Home page', wall: 'The wall', buying: 'Buying', live: 'Live', text: 'Text pages' } as const;
/** The real store after each step. */
const Slice = ({ of, side, width }: { of: (typeof SLICES)[number]; side: 'blood' | 'next'; width: number }) => {
  const flat = { borderRadius: 12 };
  return of === 'home' ? <Still name={`shop-${side}`} frame="home" width={width} style={flat} /> : of === 'wall' ? <Still name={`shop-${side}`} frame="look" width={width} style={flat} /> : of === 'buying' ? <Still name={`buy-${side}`} frame="mine" width={width} style={flat} />
    : of === 'live' ? <Still name={`two-${side}-left`} frame="after" box={[0, 0, 704, 396]} width={width} style={flat} /> : <Still name={`about-${side}`} frame="top" width={width} style={flat} />;
};
/** Five steps for both stores, with what stands in the browser after each one. Then the document with all the code. */
function Steps() {
  const now = useSeconds(), { said, at: start } = useScene(), at = SLICES.map((w) => said(w)), run = said('After'), W = 288;
  return (
    <>
      <Room ground="ink">
        <div style={{ ...display, fontSize: 92, marginBottom: 34 }}>Five steps, two stores</div>
        {(['blood', 'next'] as const).map((side, r) => (
          <div key={side} style={{ ...row, gap: 22, marginTop: r ? 44 : 0 }}>
            <div style={{ width: 214, ...row, justifyContent: 'flex-start', marginTop: r ? 0 : 62 }}><Name side={side} size={50} /></div>
            {SLICES.map((key, k) => {
              const up = arrive(now, said('five') + 0.05 + k * 0.09 + r * 0.15, 0.9), here = glide(now, at[k]!, 0.5), on = during(now, at[k]!, at[k + 1] ?? run, 0.45), done = glide(now, run + 0.2 + (r * 5 + k) * 0.13, 0.4);
              return (
                <div key={key} style={{ width: W, opacity: up, transform: `translateY(${(1 - up) * 90 - on * 10}px) scale(${1 + on * 0.04})` }}>
                  {r === 0 && <div style={{ ...display, fontSize: 44, height: 62, color: on > 0.5 ? color.text : color.muted }}>{SLICE[key]}</div>}
                  <div style={{ position: 'relative', borderRadius: 14, padding: 5, background: `color-mix(in srgb, ${color[side]} ${Math.round(Math.max(on, done) * 100)}%, ${color.rule})` }}>
                    <div style={{ opacity: mix(here, 0.4, 1) }}><Slice of={key} side={side} width={W - 10} /></div>
                    <div style={{ position: 'absolute', right: -12, bottom: -12, width: 58, height: 58, borderRadius: 29, background: color.text, ...row, opacity: done, transform: `scale(${mix(done, 0.4, 1)})` }}><Tick size={40} /></div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </Room>
      <Over from="document"><Web name="guide" looks={[{ at: -3 }, { at: said('document') + 0.3 - start, to: [720, 6200], seconds: 5.5 }]} /></Over>
    </>
  );
}
Steps.enter = 'left' as const;

/** The channel: subscribe, like, and the bell. Then the terminal. */
function Start() {
  const now = useSeconds(), { said } = useScene(), liked = glide(now, said('like') + 0.05, 0.35), pop = during(now, said('like'), said('like') + 0.5, 0.2), rung = said('subscribe') + 0.95, bell = glide(now, rung, 0.35), swing = now > rung ? Math.exp(-(now - rung) * 2.6) * Math.sin((now - rung) * 20) * 22 : 0;
  const round = (on: number, tint: string, art: ReactNode) => <div style={{ ...row, width: 150, height: 150, borderRadius: 75, background: `color-mix(in srgb, ${tint} ${Math.round(on * 100)}%, ${color.ink})`, boxShadow: '0 30px 60px rgba(90,40,0,.3)' }}>{art}</div>;
  if (now > said('subscribe') + 0.15) noise('click', said('subscribe') + 0.15);
  return (
    <>
      <Room ground="vein">
        <div style={{ zoom: 1.12 }}><Channel at={0.1} press="subscribe" /></div>
        <div style={{ ...row, gap: 40, marginTop: 64 }}>
          <Rise at={0.25}><div style={{ transform: `scale(${1 + pop * 0.16}) rotate(${-pop * 12}deg)` }}>{round(liked, color.next, <ThumbsUp size={74} strokeWidth={2} color={liked > 0.5 ? color.ink : color.text} fill={liked > 0.5 ? color.ink : 'none'} />)}</div></Rise>
          <Rise at={0.35}>{round(bell, color.pink, <div style={{ transformOrigin: '50% 10%', transform: `rotate(${swing}deg)`, height: 74 }}><Bell size={74} strokeWidth={2} color={bell > 0.5 ? color.ink : color.text} fill={bell > 0.5 ? color.ink : 'none'} /></div>)}</Rise>
        </div>
      </Room>
      <Over from="Now"><Room ground="ink"><Term where="~" width={1560} height={430} size={52} lines={[{ cmd: 'mkdir hundred && cd hundred', at: 'open' }]} /><Big size={210} style={{ marginTop: 50 }} words={[['Let’s', "let's"], ['build.', 'build', color.lime]]} /></Room></Over>
    </>
  );
}
Start.enter = 'up' as const;

export const scenes: Scene[] = [Opening, Born, Made, Anything, Waiting, TwoCompilers, Needs, Memory, SameJob, Race, Machine, AgainstRust, RustAhead, TwoThings, Sides, Paper, Rush, Rush, Light, Fast, Other, Table, Fair, Steps, Start];

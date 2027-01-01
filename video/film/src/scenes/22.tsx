import { BookOpen, Briefcase, FolderGit2, Hammer, Laptop, ListChecks, Moon, Table2, Users, Wrench } from 'lucide-react';
import { type Scene } from '../Chapter';
import { Docs } from '../Docs';
import { Channel, Mark, Name, Tile } from '../draw';
import { Big, center, display, Plate, Rise, Room, row } from '../kit';
import { arrive, during, glide, mix, useSeconds } from '../motion';
import { useScene } from '../scene';
import { fill } from '../stage';
import { Still } from '../Take';
import { color } from '../theme';
/** Stay. Then the two projects say it themselves. */
function Stay() {
  const now = useSeconds(), { said, to } = useScene(), doc = during(now, said('calls') - 0.2, to + 2, 0.7);
  return <><Room ground="next"><Big size={150} until="job" words={[['So,', 'So,'], ['should', 'should'], ['you', 'should'], ['switch?', 'switch?']]} style={{ position: 'absolute' }} />
    <Rise at="job" style={{ marginBottom: 60 }}><div style={{ ...row, gap: 34, ...display, fontSize: 92 }}><Briefcase size={110} color={color.next} strokeWidth={1.7} />Stay with Next.js</div></Rise>
    <div style={{ ...row, gap: 34 }}><Tile at="years" until="thousands" icon={Wrench} title="Years of fixes" width={430} height={340} tint={color.next} /><Tile at="thousands" until="people" icon={BookOpen} title="Thousands of libraries" width={430} height={340} tint={color.next} /><Tile at="people" icon={Users} title="People who know it" width={430} height={340} tint={color.next} /></div></Room>
    {doc > 0 && <div style={{ ...fill, opacity: doc }}><Docs ground="blood" steps={[{ shot: 'blood-readme', at: 'calls' }, { shot: 'web-readme', at: 'framework' }]} /></div>}</>;
}
const Try = () => <Room ground="blood"><Rise at="try"><div style={{ ...row, gap: 34, ...display, fontSize: 92 }}><Moon size={100} color={color.blood} strokeWidth={1.8} />Try Blood for an evening</div></Rise><Rise at={0.3} style={{ marginTop: 50 }}><Still name="wall-blood" frame="open" width={1060} /></Rise></Room>;
function Takeaway() {
  const now = useSeconds(), { said } = useScene(), cut = glide(now, said('forty') + 0.5, 1);
  return <Room ground="win"><div style={{ ...row, gap: 90 }}><Rise at="page"><Still name="about-next" frame="top" width={840} /></Rise><div style={{ width: 620 }}><div style={{ ...display, fontSize: 200, position: 'relative', display: 'inline-block', opacity: arrive(now, said('forty') - 0.2, 0.7) }}>140<span style={{ fontSize: 90 }}> kB</span><div style={{ position: 'absolute', left: -14, top: 112, height: 16, width: `calc(${cut * 100}% + ${cut * 28}px)`, background: color.lime, borderRadius: 8 }} /></div><div style={{ fontSize: 42, color: color.muted, fontWeight: 600, marginTop: 10 }}>of JavaScript, for only text</div></div></div><Rise at="question" style={{ ...display, fontSize: 76, marginTop: 66 }}>Ask it in your next project</Rise></Room>;
}
/** Two roads come from far apart and run closer and closer together. */
function Roads() {
  const now = useSeconds(), { said, at, to } = useScene(), a = glide(now, said('years,') - 0.3, 2.4), b = glide(now, said('starts') - 0.3, 2.4), on = mix(glide(now, said('moving'), to - said('moving')), 0.45, 0.93);
  const y = (t: number, up: number) => 470 + up * (30 + 300 * (1 - t) ** 1.8), x = (t: number) => 130 + 1660 * t, path = (up: number) => Array.from({ length: 61 }, (_, k) => `${k ? 'L' : 'M'}${x(k / 60)} ${y(k / 60, up)}`).join('');
  const car = (side: 'blood' | 'next', g: number, up: number) => { const t = g < 1 ? g * 0.45 : on; return <div style={{ position: 'absolute', left: x(t) - 62, top: y(t, up) - 62, width: 124, height: 124, borderRadius: 62, ...row, background: color.raised, boxShadow: `0 0 0 5px ${color[side]}, 0 20px 50px rgba(0,0,0,.5)`, opacity: glide(now, at + 0.2, 0.6) }}><Mark side={side} size={66} /></div>; };
  return <Room ground="win"><svg width={1920} height={930} style={fill}>{[-1, 1].map((up) => <g key={up}><path d={path(up)} fill="none" stroke={color.slab} strokeWidth={54} strokeLinecap="round" /><path d={path(up)} fill="none" stroke={color.bar} strokeWidth={4} strokeDasharray="26 26" /></g>)}</svg>{car('next', a, -1)}{car('blood', b, 1)}
    <Rise at="meant" until="idea" style={{ position: 'absolute', left: 560, top: 110, ...display, fontSize: 56, color: color.next }}>More and more JavaScript</Rise><Rise at="nothing," until="idea" style={{ position: 'absolute', left: 560, top: 760, ...display, fontSize: 56, color: color.blood }}>Nothing, until something moves</Rise><Rise at="idea" style={{ position: 'absolute', left: 0, right: 0, top: 110, ...display, fontSize: 84 }}>The idea will stay with us</Rise></Room>;
}
function Small() {
  const now = useSeconds(), { at, to } = useScene(), g = glide(now, at, to - at);
  return <Room><div style={{ ...center, gap: 26, transform: `scale(${mix(g, 1.5, 0.72)})` }}><div style={{ position: 'relative' }}><Laptop size={420} strokeWidth={0.7} color={color.muted} /><div style={{ position: 'absolute', left: 81, top: 92, ...center, width: 258, height: 158 }}><Still name="wall-blood" frame="open" width={250} /></div></div><div style={{ ...display, fontSize: 62 }}>One store. One Mac. One browser.</div></div></Room>;
}
function Guess() {
  return <Room ground="win"><div style={{ ...row, gap: 64 }}>{(['left', 'right'] as const).map((b, k) => <Rise key={b} at={0.1 + k * 0.12}><Still name="rush-named" frame="half" box={b} width={780} /></Rise>)}</div><div style={{ ...row, width: 1624, marginTop: 34 }}>{(['blood', 'next'] as const).map((s, k) => <Rise key={s} at={k ? ['left.', 1] : 'Blood'} style={{ width: 812 }}><Name side={s} size={88} /></Rise>)}</div><Rise at="Write" style={{ ...display, fontSize: 60, marginTop: 34 }}>Which side did you pick?</Rise></Room>;
}
const End = () => <Room ground="win"><div style={{ ...row, gap: 30, marginBottom: 60 }}><Tile at="code," until="steps" icon={FolderGit2} title="All the code" width={430} height={290} /><Tile at="steps" until="raw" icon={ListChecks} title="Every step" width={430} height={290} /><Tile at="raw" icon={Table2} title="The raw numbers" width={430} height={290} /></div><Channel at="helped" press="subscribe" /></Room>;
void [Hammer, Plate];
export const scenes: Scene[] = [Stay, Try, Takeaway, Roads, Small, Guess, End];

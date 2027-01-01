import { Ban, Database, FileText, Hammer, Hash, LayoutGrid, ListOrdered, Route } from 'lucide-react';
import { cmd, code, type Scene } from '../Chapter';
import { Result, Name } from '../draw';
import { Chip, display, Keep, Point, Rise, Room, row, Side } from '../kit';
import { Requests } from '../Requests';
import { R } from '../results';
import { Play, Still } from '../Take';
const Two = () => <Room ground="blood"><div style={{ ...row, gap: 60 }}><Rise at="Two"><Still name="record-blood" frame="top" width={790} /></Rise><Rise at="missing,"><Still name="about-blood" frame="top" width={790} /></Rise></div><Rise at="easy," style={{ ...display, fontSize: 80, marginTop: 56 }}>Every pair, and how it works</Rise></Room>;
const Record = () => <Side title="Every pair"><Point at="asks" until="draws" icon={Database} tone="amber" title="All orders" sub="In the order they sold" /><Point at="draws" until="lime" icon={LayoutGrid} tone="blood" title="100 cells" /><Point at="lime" icon={ListOrdered} tone="lime" title="The lime one is yours" /></Side>;
const About = () => <Side title="How it works"><Point at="explains" until="only" icon={ListOrdered} tone="blood" title="Four steps, four answers" /><Point at="only" until="server," icon={FileText} tone="amber" title="Only text" sub="It never changes" /><Point at="number" icon={Route} tone="plain" title="A number and an address" /></Side>;
const Zero = () => <Room><div style={{ width: 1500, ...row, justifyContent: 'flex-end' }}>{(['blood', 'next'] as const).map((s) => <div key={s} style={{ width: 330, ...row }}><Name side={s} size={54} /></div>)}</div><Result label="JavaScript on a text page" at="table," winAt="zero." blood={R.text[0]} next={R.text[1]} better="blood" height={150} size={74} /><Rise at="static," style={{ marginTop: 70, ...row, gap: 30 }}><Chip size={60} tone="blood">.Static</Chip><span style={{ ...display, fontSize: 72 }}>No script at all</span></Rise></Room>;
const Start = () => <Side title="Build and start"><Point at="build" until="look" icon={Hammer} tone="blood" title="The same two commands" /><Keep at="look">What does the browser really get?</Keep></Side>;
const Net = () => <Play name="about-blood" ground="blood" beats={[[0, 'top']]}><Requests at={0.4} side="blood" page="about" note="zero" /></Play>;
void Ban; void Hash;
export const scenes: Scene[] = [
  Two,
  code({ open: [{ file: 'blood/server/pages.blood', from: '/// All 100 pairs' }, { file: 'blood/server/db.blood', from: '/// Orders by pair', at: 'asks' }, { file: 'blood/server/pages.blood', from: '/// All 100 pairs', at: 'draws' }], lit: [{ file: 'blood/server/db.blood', a: 'pub fn load_orders', b: '}', at: 'asks' }, { a: 'for i in 0u64..100u64', b: 'let sold', at: 'draws' }], side: Record }),
  code({ open: [{ file: 'blood/server/pages.blood', from: 'pub fn about_page' }, { file: 'blood/server/main.blood', from: 'pub layer Hundred', at: 'server,' }], lit: [{ a: 'step("1. The drop', b: 'step("4. One pair', at: 'four', until: 'answers' }, { a: 'question("Can a pair', b: 'question("Can I buy', at: 'answers' }, { file: 'blood/server/main.blood', a: 'R_ABOUT)?', at: 'number' }], side: About }),
  Zero,
  cmd({ where: 'blood', side: Start, lines: R.term.rest }),
  Net,
];

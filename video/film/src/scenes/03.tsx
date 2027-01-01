import { AlertTriangle, ArrowRight, Ban, Box, Braces, Brackets, CircleHelp, Cookie, Database, FileCode2, FileX, Hammer, Hash, Layers, ListOrdered, Moon, Plug, Route, Search, Server, Split, Table2, Type, Zap } from 'lucide-react';
import { cmd, code, type Scene } from '../Chapter';
import { Arrow, Browser, Tile } from '../draw';
import { Chip, display, Keep, Opening, Plate, Point, Rise, Room, row, Shoe, Side, Tick } from '../kit';
import { arrive, glide, useSeconds } from '../motion';
import { Requests } from '../Requests';
import { R } from '../results';
import { useScene } from '../scene';
import { Play } from '../Take';
import { color, font } from '../theme';

function FromDatabase() {
  const now = useSeconds(), { said } = useScene();
  return (
    <Room ground="blood">
      <Opening words={[['Our first', 'our'], ['slice', 'slice.', color.blood]]} until="database," />
      <div style={{ ...row, gap: 50 }}>
        <Tile at="database" icon={Database} title="Database" tint={color.amber} width={400} height={460} size={150} />
        <Arrow at="go" width={170} />
        <Rise at="page"><Browser width={820} height={520} url="127.0.0.1:4101"><div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gridTemplateRows: 'repeat(3,1fr)', height: '100%' }}>{['switchback', 'paperboy', 'nightbus', 'lowtide'].map((s, k) => { const up = arrive(now, said('page') + 0.25 + k * 0.12, 0.8); return <div key={s} style={{ gridRow: k ? undefined : 'span 3', background: ['#8ecbff', '#ffb347', '#ff6a57', '#ffb3c7'][k], ...row }}><Shoe name={s} width={k ? 170 : 420} style={{ opacity: up, transform: `translateX(${(1 - up) * -90}px)` }} /></div>; })}</div></Browser></Rise>
      </div>
    </Room>
  );
}
const Db = () => <Side title="The database file"><Point at="struct" until="creates" icon={Table2} tone="amber" title="One row" sub="Columns by their names" /><Point at="creates" until="lists" icon={Database} tone="amber" title="init_db" sub="Makes the tables once" /><Point at="lists" icon={ListOrdered} tone="blood" title="list_drops" sub="All shoes and their stock" /></Side>;
const Needs = () => <Side title="The first line says it all"><Point at="needs" until="fail" icon={Plug} tone="blood" title="needs sql.Db" sub="It needs a database" /><Point at="fail" until="question" icon={AlertTriangle} tone="amber" title="fails sql.Error" sub="The compiler checks it" /><Point at="question" icon={CircleHelp} tone="lime" title="?" sub="Stop here, and hand the error up" /></Side>;
const View = () => <Side title="A page is a function"><Point at="H" until="view" icon={FileX} tone="plain" title="No HTML file" /><Point at="view" until="class" icon={Brackets} tone="blood" title="v.main, v.h1, v.link" sub="Functions on the view" /><Point at="class" icon={Type} tone="next" title="The same Tailwind classes" sub="Almost JSX, with more brackets" /></Side>;
const Shell = () => <Side title="shell: the frame"><Point at="header" until="Everything" icon={Layers} tone="blood" title="Header, theme, footer" sub="On every page" /><Point at="Everything" icon={Box} tone="lime" title="body" sub="What the page itself shows" /></Side>;
function WholeNames() {
  const now = useSeconds(), { said } = useScene(), bad = glide(now, said('never'), 0.5);
  const line = (ok: boolean, text: string, at: string) => <Rise at={at}><Plate style={{ display: 'flex', alignItems: 'center', gap: 36, width: 1240, height: 150, padding: '0 44px' }}><span style={{ width: 74, height: 74, borderRadius: 37, ...row, background: ok ? color.lime : color.blood }}>{ok ? <Tick size={48} /> : <span style={{ ...display, fontSize: 52, color: color.ink }}>×</span>}</span><span style={{ fontFamily: font.mono, fontVariantLigatures: 'none', fontSize: 50, fontWeight: 700, opacity: ok ? 1 : 1 - bad * 0.5 }}>{text}</span></Plate></Rise>;
  return <Room ground="blood"><Rise at="Write" style={{ ...display, fontSize: 96, marginBottom: 60 }}>Write class names in full</Rise><div style={{ display: 'grid', gap: 34 }}>{line(true, '"bg-switchback"', 'full')}{line(false, '"bg-${shoe}"', 'two')}</div><Rise at="missing" style={{ ...row, gap: 18, marginTop: 56, fontSize: 42, color: color.muted, fontWeight: 600 }}><Search size={44} /> Tailwind reads plain text. It never sees the second one.</Rise></Room>;
}
const Static = () => <Side title=".Static"><Point at="interactive" until="script" icon={Ban} tone="blood" title="No interactive part" /><Chip size={60} tone="lime">0 kB JS</Chip><Keep at="None">No script. None.</Keep></Side>;
const Addresses = () => <Side title="Every address, by hand"><Point at="number" until="connect" icon={Hash} tone="amber" title="1. It gets a number" /><Point at="connect" until="request" icon={Route} tone="amber" title="2. Address to number" /><Point at="request" until="folders" icon={Split} tone="blood" title="3. Number to answer" /><Keep at="folders">In Next.js, folders do this.</Keep></Side>;
const Theme = () => <Side title="Dark mode is a form"><Point at="posts" until="saves" icon={Moon} tone="blood" title="A normal form post" /><Point at="saves" until="back" icon={Cookie} tone="amber" title="The server saves a cookie" /><Point at="back" icon={ArrowRight} tone="lime" title="And sends you back" sub="No JavaScript needed" /></Side>;
const Provide = () => <Side title="provide"><Point at="needs" until="hand" icon={Plug} tone="amber" title="needs sql.Db" /><Point at="hand" until="Forget" icon={Database} tone="blood" title="Here it gets one" /><Keep at="Forget">Forget one, and the compiler names it.</Keep></Side>;
const Script = () => <Side title="One small script"><Point at="copies" until="lets" icon={FileCode2} tone="plain" title="Copies fonts and pictures" /><Point at="Tailwind" until="compiles" icon={Type} tone="next" title="Tailwind makes the CSS" /><Point at="compiles" icon={Hammer} tone="blood" title="Blood compiles the server" /></Side>;
const Build = () => <Side title="Build, then start"><Point at="first" until="After" icon={Hammer} tone="amber" title="The first build is slow" sub="It compiles the framework too" /><Point at="After" icon={Zap} tone="lime" title="Later it is quicker" /></Side>;
/** The page, then what the browser got. */
const Checkpoint = () => <Play name="home-blood" ground="blood" beats={[[0, 'home'], ['real', 'theme']]}><Requests at="Open" side="blood" page="home" note="And" /></Play>;
void Server; void Braces;
export const scenes: Scene[] = [
  FromDatabase,
  code({ open: [{ file: 'blood/server/db.blood' }, { file: 'blood/server/db.blood', from: '/// Creates and fills', at: 'creates' }], lit: [{ a: '@derive(sql.Row)', b: 'pub unsold: i64', at: 'struct', until: 'creates' }, { a: 'pub fn init_db', b: '}', at: 'creates', until: 'lists' }, { a: 'pub fn list_drops', b: '}', at: 'lists' }], side: Db }),
  code({ open: [{ file: 'blood/server/db.blood', from: '/// Creates and fills' }], lit: [{ a: 'pub fn list_drops', at: 'first', until: 'question' }, { a: 'ORDER BY d.id', at: 'question' }], side: Needs }),
  code({ open: [{ file: 'blood/server/pages.blood', from: 'pub fn home_page' }], lit: [{ a: 'v.main(', at: 'main', until: 'heading' }, { a: 'v.h1(', at: 'heading', until: 'link' }, { a: 'v.link(hundred.drop_path', at: 'link', until: 'class' }, { a: 'v.ul(', at: 'class' }], side: View }),
  code({ open: [{ file: 'blood/server/pages.blood', from: 'priv fn shell' }], lit: [{ a: 'v.header(', b: 'theme_button("dark"', at: 'header', until: 'footer' }, { a: 'v.footer(', at: 'footer', until: 'Everything' }, { a: 'body(mut v)', at: 'Everything' }], side: Shell }),
  WholeNames,
  code({ open: [{ file: 'blood/server/pages.blood', from: 'pub fn home_page' }], lit: [{ a: 'head("Hundred", ""), .Static', at: 'static' }], side: Static }),
  code({ open: [{ file: 'blood/server/main.blood' }, { file: 'blood/server/main.blood', from: 'pub layer Hundred', at: 'connect' }, { file: 'blood/server/main.blood', from: 'priv fn reply', at: 'request' }], lit: [{ a: 'R_HOME: u32', b: 'R_HEALTH: u32', at: 'number', until: 'connect' }, { a: 'b.add(.Get, "/", R_HOME)', b: 'R_SHOE)?', at: 'connect', until: 'request' }, { a: 'if rid == R_HOME {', b: '}', at: 'look' }], side: Addresses }),
  code({ open: [{ file: 'blood/server/main.blood', from: '/// Saves the theme' }], lit: [{ a: 'priv fn theme(req', at: 'form', until: 'saves' }, { a: 'Set-Cookie", "theme=', at: 'saves' }], side: Theme }),
  code({ open: [{ file: 'blood/server/main.blood', from: 'pub fn main()' }], lit: [{ a: 'Site.At(root.clone()', b: 'Hundred,', at: 'block', until: 'few' }, { a: 'if !args.port_file', b: '}', at: 'few' }], side: Provide }),
  code({ open: [{ file: 'blood/build.sh' }, { file: 'blood/styles.css', at: 'next' }, { file: 'blood/env.sh', at: 'where', from: undefined }], lit: [{ a: 'cp ../../shared/fonts', b: 'cp ../shared/schema', at: 'copies', until: 'Tailwind' }, { a: '"$TAILWIND" -i', at: 'Tailwind', until: 'compiles' }, { a: 'blood --frozen build', at: 'compiles', until: 'two' }], side: Script }),
  cmd({ where: 'blood', side: Build, lines: R.term.home }),
  Checkpoint,
];

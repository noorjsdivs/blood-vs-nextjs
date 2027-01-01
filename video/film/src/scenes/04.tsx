import { Ban, Box, Braces, Brush, CircleDot, Cog, Database, DoorOpen, FileCode2, Hammer, Keyboard, Mail, MousePointerClick, Package, Plus, Repeat, Server, Tag } from 'lucide-react';
import { siJavascript, siReact, siWebassembly } from 'simple-icons';
import { cmd, code, type Scene } from '../Chapter';
import { Docs } from '../Docs';
import { Arrow, Browser, Tile } from '../draw';
import { Chip, display, Keep, Logo, Opening, Plate, Point, Rise, Room, row, Side, Wall } from '../kit';
import { during, glide, useSeconds } from '../motion';
import { R } from '../results';
import { useScene } from '../scene';
import { fill } from '../stage';
import { Play } from '../Take';
import { color } from '../theme';

function Touch() {
  const now = useSeconds(), { said } = useScene(), c = [5, 3, 7], at = said('touch') - 0.5, k = Math.max(0, Math.min(2, Math.floor((now - at) / 0.9)));
  return <Room ground="blood"><Wall width={1180} box={28} lit={(x) => (x === c[k] && now > at ? during(now, at + k * 0.9, k === 2 ? 1e9 : at + (k + 1) * 0.9, 0.18) : 0)} /><Rise at="no" style={{ ...display, fontSize: 76, marginTop: 54 }}>And still no JavaScript from us</Rise></Room>;
}
function TwoPrograms() {
  const now = useSeconds(), { said } = useScene(), doc = during(now, said('Every'), said('But'), 0.6);
  return (
    <>
      <Room ground="blood">
        <Opening words={[['One idea:', 'idea,'], '\n', ['WebAssembly', 'Web', color.blood]]} until="browser" />
        <Rise at="browser"><Browser width={1480} height={640} url="Your browser">
          <div style={{ ...row, height: '100%', gap: 24 }}>
            <Tile at={['Java', 1]} until="other" art={<Logo path={siJavascript.path} size={130} fill="#f7df1e" />} title="JavaScript" tint="#f7df1e" width={300} height={390} />
            <Tile at="small," until="Every" art={<Logo path={siWebassembly.path} size={130} fill="#8f7bff" />} title="WebAssembly" sub="Finished, from another language" tint="#8f7bff" width={300} height={390} />
            <Arrow at={['little', 1]} width={80} both />
            <Tile at={['little', 1]} until="does" art={<Logo path={siJavascript.path} size={74} fill="#f7df1e" />} title="A little JS" sub="From the framework" tint={color.amber} width={230} height={250} />
            <Arrow at="does" width={80} both />
            <Tile at={['page', 1]} litAt="does" icon={FileCode2} title="The page" width={220} height={390} />
          </div>
        </Browser></Rise>
      </Room>
      {doc > 0 && <div style={{ ...fill, opacity: doc }}><Docs steps={[{ shot: 'mdn-wasm' }]} ground="blood" /></div>}
    </>
  );
}
const Ui = () => <Side title="A package for the browser"><Chip size={36} tone="blood">hundred.ui</Chip><Point at="empty" until="workspace" icon={Ban} tone="lime" title="caps: []" sub="It can’t even ask for a file" /><Point at="add" icon={Plus} tone="amber" title="Two files get the new name" /></Side>;
const PropsState = () => <Side title="What goes in, what is kept"><Point at="Props" until="State" icon={Package} tone="amber" title="Props" sub="What the server gives" /><Point at="State" icon={Database} tone="blood" title="State" sub="And the size that you picked" /></Side>;
const MsgDraw = () => <Side title="Everything that can happen"><Point at="message" until="next" icon={Mail} tone="amber" title="Msg" sub="Pick: somebody picks a size" /><Point at="next" until="draw" icon={Cog} tone="blood" title="on" sub="Changes the state" /><Point at="draw" icon={Brush} tone="lime" title="draw" sub="State to page" /></Side>;
function Loop() {
  return <Room ground="blood"><div style={{ ...row, gap: 26 }}><Tile at="State," until="message," icon={Database} title="State" tint={color.blood} width={370} height={370} size={130} /><Arrow at="message," /><Tile at="message," until="draw" icon={Mail} title="Message" tint={color.amber} width={370} height={370} size={130} /><Arrow at="draw" /><Tile at="draw" until="reducer" icon={Brush} title="Draw" tint={color.lime} width={370} height={370} size={130} /></div><Rise at="reducer" style={{ ...row, gap: 26, marginTop: 72, ...display, fontSize: 70 }}><Logo path={siReact.path} size={86} fill="#61dafb" /> Like a reducer in React</Rise></Room>;
}
const Draw = () => <Side title="Two loops"><Point at="sizes" until="sold" icon={Repeat} tone="amber" title="Sizes, and pairs" sub="One box for each pair" /><Point at="sold" until="radio" icon={Tag} tone="blood" title="data-sold" sub="The CSS lets it disappear" /><Point at="radio" icon={CircleDot} tone="lime" title="A radio button" sub="Keyboard and form for free" /></Side>;
const Entry = () => <Side title="The door to the browser"><Point at="function" until="From" icon={DoorOpen} tone="blood" title="One function" sub="bw_call" /><Point at="From" icon={Box} tone="lime" title="wall.wasm" sub="Blood makes this file" /></Side>;
const Once = () => <Side title="One transaction"><Point at="reads" until="Otherwise" icon={Database} tone="amber" title="Shoe, sizes, your order" sub="Read at the same moment" /><Keep at="numbers">All numbers belong together.</Keep></Side>;
const Mount = () => <Side title="v.mount"><Point at="server" until="browser" icon={Server} tone="blood" title="1. The server draws it" sub="Real stock, normal HTML" /><Point at="browser" icon={MousePointerClick} tone="lime" title="2. The browser takes over" sub="With WebAssembly" /></Side>;
const Longer = () => <Side title="Two files grow"><Point at="Tailwind" until="build" icon={Brush} tone="next" title="styles.css" sub="Look into ui/ too" /><Point at="build" icon={Hammer} tone="blood" title="build.sh" sub="Also makes wall.wasm" /></Side>;
const Again = () => <Side title="Lock, build, start"><Point at="lock" until="build" icon={Package} tone="amber" title="A new package" sub="So the lock file changes" /><Point at="build" icon={Hammer} tone="blood" title="Server and wall" /></Side>;
const Pick = () => <Play name="wall-blood" ground="blood" beats={[[0, 'open'], ['pick', 'first'], [['pick', 2], 'second']]} looks={[{ at: 'boxes', to: 'wall', close: 1.55 }, { at: 'That', seconds: 1.2 }]} />;
const NotFound = () => <Play name="wall-blood-404" ground="blood" beats={[[0, 'ready'], ['buy', 'buy'], ['says', 'missing']]} looks={[{ at: 'says', to: [0, 0], close: 3.2, seconds: 1.3 }]} />;
void Braces; void Keyboard; void Plate; void glide;
export const scenes: Scene[] = [
  Touch, TwoPrograms,
  code({ open: [{ file: 'blood/ui/package.blood' }, { file: 'blood/workspace.blood', at: 'workspace' }, { file: 'blood/server/package.blood', at: 'add' }], lit: [{ a: 'caps: []', at: 'empty', until: 'workspace' }, { file: 'blood/workspace.blood', a: 'members:', at: 'workspace' }, { file: 'blood/server/package.blood', a: 'hundred.ui', at: 'new' }], side: Ui }),
  code({ open: [{ file: 'blood/ui/wall.blood' }], lit: [{ a: 'pub struct Props', b: '}', at: 'Props', until: 'State' }, { a: 'pub struct State', b: '}', at: 'State' }], side: PropsState }),
  code({ open: [{ file: 'blood/ui/wall.blood', from: 'pub enum Msg' }, { file: 'blood/ui/wall.blood', from: 'pub fn draw(', at: 'draw' }], lit: [{ a: 'pub enum Msg', b: '}', at: 'message', until: 'next' }, { a: 'pub fn on(', b: '}', at: 'next', until: 'draw' }, { a: 'pub fn draw(', at: 'draw' }], side: MsgDraw }),
  Loop,
  code({ open: [{ file: 'blood/ui/wall.blood', from: 'priv fn draw_size' }], lit: [{ a: 'for i in 0i64..z.made', b: '}', at: 'loop', until: 'sold' }, { a: 'data-sold', at: 'sold', until: 'radio' }, { a: 'v.el("input"', b: '}', at: 'radio' }], side: Draw }),
  code({ open: [{ file: 'blood/wasm/wall/entry.blood' }, { file: 'blood/wasm/wall/package.blood', at: 'From' }], lit: [{ a: '@export', b: '}', at: 'function' }, { file: 'blood/wasm/wall/package.blood', a: 'ffi:', at: 'makes' }], side: Entry }),
  code({ open: [{ file: 'blood/server/db.blood', from: '/// Everything a drop' }], lit: [{ a: 'pub fn load_drop', b: '.Some(Seen', at: 'reads' }], side: Once }),
  code({ open: [{ file: 'blood/server/pages.blood', from: '/// `late` is' }, { file: 'blood/server/main.blood', from: 'priv fn reply', at: 'browser' }], lit: [{ a: 'v.mount(', at: 'line', until: 'browser' }, { file: 'blood/server/main.blood', a: 'return drop_page(', at: 'loads' }], side: Mount }),
  code({ open: [{ file: 'blood/styles.css' }, { file: 'blood/build.sh', at: 'build' }], lit: [{ a: '@source "./ui', at: 'folder' }, { file: 'blood/build.sh', a: 'hundred.wasm.wall', at: 'makes' }], side: Longer }),
  cmd({ where: 'blood', side: Again, lines: R.term.wall }),
  Pick, NotFound,
];

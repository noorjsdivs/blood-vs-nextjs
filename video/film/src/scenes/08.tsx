import { Ban, Eye, FileCheck, FolderSearch, Hammer, Hand, Keyboard, ListChecks, Play as PlayIcon, Puzzle, RefreshCw, RotateCw, ScrollText, Server, ShieldCheck } from 'lucide-react';
import { cmd, code, type Scene } from '../Chapter';
import { Arrow, Name, Tile } from '../draw';
import { center, Chip, display, Keep, Opening, Plate, Point, Rise, Room, row, Side, Tick, Wall } from '../kit';
import { glide, useSeconds } from '../motion';
import { R } from '../results';
import { useScene } from '../scene';
import { Play } from '../Take';
import { color } from '../theme';
const Loop = () => <Room ground="blood"><Rise at={0.1} style={{ ...display, fontSize: 84, marginBottom: 70 }}>For every small change</Rise><div style={{ ...row, gap: 18 }}><Tile at="change" until="build," icon={Keyboard} title="Change" tint={color.text} /><Arrow at="build," width={80} /><Tile at="build," until="restart," icon={Hammer} title="Build" tint={color.blood} /><Arrow at="restart," width={80} /><Tile at="restart," until="reload" icon={PlayIcon} title="Restart" tint={color.amber} /><Arrow at="reload" width={80} /><Tile at="reload" icon={RotateCw} title="Reload" tint={color.next} /></div></Room>;
function Doors() {
  const now = useSeconds(), { said } = useScene(), two = glide(now, said('second'), 0.8), state = glide(now, said('hand'), 1.1);
  return (
    <Room ground="blood">
      <div style={{ ...row, gap: 70 }}>
        <Rise at="Next"><Plate style={{ ...center, width: 460, height: 520, gap: 30 }}><Name side="next" size={60} /><RefreshCw size={130} color={color.lime} style={{ transform: `rotate(${now * 40}deg)` }} /><div style={{ ...display, fontSize: 48 }}>Already there</div></Plate></Rise>
        <Rise at="Blood,"><Plate style={{ ...center, width: 900, height: 520, gap: 34 }}><Name side="blood" size={60} /><div style={{ ...row, gap: 60, position: 'relative' }}>{['For visitors', 'For development'].map((t, k) => <div key={t} style={{ ...center, gap: 18, opacity: k ? two : 1 }}><div style={{ width: 150, height: 230, borderRadius: '16px 16px 4px 4px', background: k ? color.blood : color.bar, position: 'relative' }}><span style={{ position: 'absolute', right: 18, top: 112, width: 18, height: 18, borderRadius: 9, background: color.ink }} /></div><div style={{ fontSize: 34, fontWeight: 700 }}>{t}</div></div>)}<div style={{ position: 'absolute', left: '50%', top: 84, opacity: state, transform: `translateX(${-50 + (state - 1) * 90}%)` }}><Chip size={28} tone="lime">State</Chip></div></div></Plate></Rise>
      </div>
      <Rise at="newer" style={{ ...display, fontSize: 66, marginTop: 48 }}>It hands the state to a newer build</Rise>
    </Room>
  );
}
const Extra = () => <Side title="Only for us"><Point at="watches" until="script" icon={Eye} tone="blood" title="A program that watches" /><Point at="script" until="allow" icon={ScrollText} tone="amber" title="dev.sh starts it all" /><Point at="allow" until="seventy-one" icon={ShieldCheck} tone="lime" title="The workspace allows it" /><Keep at="seventy-one">71 lines that no visitor sees. They count.</Keep></Side>;
const Word = () => <Side title="One word"><Point at="production" until="no" icon={Ban} tone="blood" title="dispatch_prod" sub="Compiles, and never changes" /><Point at="check" icon={FileCheck} tone="lime" title="dispatch" sub="This one can hand over" /></Side>;
const Dev = () => <Side title="Start the watcher"><Point at="lock" until="watcher," icon={ListChecks} tone="amber" title="The lock file, one last time" /><Point at="watcher," icon={FolderSearch} tone="blood" title="Wait for the address" /></Side>;
const Change = () => <Play name="reload-blood" ground="blood" beats={[[0, 'ready'], ['changes', 'changed']]} looks={[{ at: 0.1, to: 'word', close: 1.9 }]} />;
const Learned = () => <Room ground="blood"><Opening words={[['What did we learn', 'learn'], '\n', ['about Blood?', 'Blood?', color.blood]]} until="write" /><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 34 }}>{([['write', 'compiler', ShieldCheck, 'You write down what it needs', 'The compiler checks it', color.blood], ['gets', 'every', Puzzle, 'Code only where it moves', 'A small program', color.lime], [['every', 1], 'price', Ban, 'Nothing on other pages', 'No code at all', color.lime], ['price', undefined, Hand, 'More by hand', 'Addresses and hot reload', color.amber]] as const).map(([at, until, Icon, t, s, c]) => <Tile key={t} at={at as string} until={until as string | undefined} icon={Icon} title={t} sub={s} tint={c} width={760} height={340} size={110} />)}</div></Room>;
const Done = () => <Room ground="blood"><Opening words={[['The whole', 'whole'], ['Blood store', 'store.', color.blood]]} until="server," /><div style={{ ...row, gap: 54 }}><Tile at="server," until="wall," icon={Server} title="One server" tint={color.blood} width={430} height={430} size={170} /><Tile at="wall," until="no" art={<Wall width={260} box={6} labels={false} />} title="One wall" tint={color.text} width={430} height={430} size={170} /><Tile at="no" art={<div style={{ ...display, fontSize: 180, color: color.lime }}>0</div>} title="JavaScript from us" tint={color.lime} width={430} height={430} size={170} /></div><Rise at="Now" style={{ ...row, gap: 30, ...display, fontSize: 80, marginTop: 60 }}>Now again, in <Name side="next" size={80} /></Rise></Room>;
void Tick;
export const scenes: Scene[] = [
  Loop, Doors,
  code({ open: [{ file: 'blood/dev/main.blood' }, { file: 'blood/dev.sh', at: 'script' }, { file: 'blood/workspace.blood', at: 'workspace' }, { file: 'blood/wasm/dev/package.blood', at: 'seventy-one' }], lit: [{ a: 'watch_dirs', at: 'folders,' }, { file: 'blood/workspace.blood', a: '// Hot reload only', b: '"walk"', at: 'allow' }], side: Extra }),
  code({ open: [{ file: 'blood/wasm/dev/entry.blood' }], lit: [{ a: 'web.host.dispatch(', at: 'check' }], side: Word }),
  cmd({ where: 'blood', side: Dev, lines: R.term.reload }),
  Change, Learned, Done,
];

import { Ban, Boxes, Check, Clock, FileJson, FileLock2, Files, Globe, Hash, Link, Network, Package, Server, ShieldCheck, Users } from 'lucide-react';
import { cmd, code, type Scene } from '../Chapter';
import { Chip, Keep, Point, Side } from '../kit';

const Two = () => <Side title="A workspace with packages"><Point at="contract" until="server" icon={FileJson} tone="amber" title="contract" sub="For the server and the browser" /><Point at={['server', 2]} icon={Server} tone="blood" title="server" sub="Pages, orders and the database" /></Side>;
const Caps = () => <Side title="caps: what a package may touch"><Point at="clock" until="contract" icon={Clock} tone="blood" title="The server" sub="Clock, files, network" /><Point at="empty" until="hides" icon={Ban} tone="lime" title="The contract: nothing" sub="It can only calculate" /><Keep at="compile">A hidden network call doesn’t compile.</Keep></Side>;
const Grants = () => <Side title="Grants for other people’s code"><Point at="files" until="nothing" icon={Files} tone="blood" title="Files and the clock" sub="For the database package" /><Point at="N" until="Here" icon={Package} tone="amber" title="npm" sub="A package can read what you can read" /><Keep at="say">Here, you say yes first.</Keep></Side>;
const Message = () => <Side title="One message: Stock"><Point at="version" until="unsold" icon={Hash} tone="amber" title="version" /><Point at="unsold" until="how" icon={Boxes} tone="amber" title="unsold" sub="Pairs left for each size" /><Point at="how" until="line" icon={Users} tone="amber" title="here" sub="How many people are watching" /><Point at="packs" icon={Package} tone="lime" title="@derive" sub="Packs and unpacks it for us" /></Side>;
const Small = () => <Side title="Small functions"><Point at="addresses" until="short" icon={Link} tone="amber" title="Addresses" sub="The last line is the result" /><Point at="short" icon={Hash} tone="blood" title="i64" sub="A whole number with 64 bits" /></Side>;
const Lock = () => <Side title="The lock file"><Chip size={34} tone="amber">package.lock</Chip><Point at="exact" icon={FileLock2} tone="lime" title="Exact versions" sub="Your build and mine are the same" /></Side>;
void [Check, Globe, Network, ShieldCheck];
export const scenes: Scene[] = [
  code({ open: [{ file: 'blood/workspace.blood' }], lit: [{ a: 'members:', at: 'packages' }], side: Two }),
  code({ open: [{ file: 'blood/server/package.blood' }, { file: 'blood/contract/package.blood', at: 'contract' }], lit: [{ a: 'caps: [.Clock, .Env', at: 'caps', until: 'contract' }, { file: 'blood/contract/package.blood', a: 'caps: []', at: 'empty' }], side: Caps }),
  code({ open: [{ file: 'blood/workspace.blood' }], lit: [{ a: 'grants: [', b: 'bsqlite', at: 'grants', until: 'database' }, { a: 'bsqlite', at: 'database' }], side: Grants }),
  code({ open: [{ file: 'blood/contract/types.blood' }], lit: [{ a: 'pub struct Stock', b: 'pub here', at: 'Stock', until: 'line' }, { a: '@derive(Eq, Show, std.Json', at: 'line' }], side: Message }),
  code({ open: [{ file: 'blood/contract/types.blood' }], lit: [{ a: 'pub fn drop_path', b: 'pub fn live_path', at: 'functions', until: 'short' }, { a: 'pub fn pairs(n: i64)', at: 'short' }], side: Small }),
  cmd({ where: 'blood', side: Lock, lines: [{ cmd: 'blood pkg lock' }, { text: 'pkg: 16 verified dependencies', at: 'writes', lit: 'exact' }] }),
];

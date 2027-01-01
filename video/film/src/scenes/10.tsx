import { Clock, Database, Eye, FileCode2, FolderTree, Globe, Layers, MousePointerClick, Palette, Plug, Quote, RefreshCw, Server, ShieldAlert, Zap } from 'lucide-react';
import { cmd, code, type Scene } from '../Chapter';
import { Name } from '../draw';
import { Chip, display, Keep, Point, Rise, Room, row, Side } from '../kit';
import { R } from '../results';
import { Play, Still } from '../Take';
const Same = () => <Room ground="next"><div style={{ ...row, gap: 60 }}><Rise at={0.1}><Still name="shop-blood" frame="home" width={700} /><div style={{ marginTop: 26 }}><Name side="blood" size={54} /></div></Rise><Rise at="Four"><Still name="shop-next" frame="home" width={700} /><div style={{ marginTop: 26 }}><Name side="next" size={54} /></div></Rise></div><Rise at="page." style={{ ...display, fontSize: 72, marginTop: 40 }}>The same first slice</Rise></Room>;
const Db = () => <Side title="The same SQL"><Point at="query" until="open" icon={Quote} tone="amber" title="Word for word" /><Point at="open" until="prepare" icon={Database} tone="next" title="Open, create if missing" /><Point at="prepare" icon={Zap} tone="lime" title="Prepared once" sub="So it is fast later" /></Side>;
const Global = () => <Side title="globalThis"><Point at="development," until="Without" icon={RefreshCw} tone="next" title="Files load again and again" /><Point at="Without" until="Remember" icon={Plug} tone="amber" title="One connection, kept" /><Keep at="Remember">Remember it. It comes back.</Keep></Side>;
const Only = () => <Side title='"server-only"'><Point at="mistake," until="Blood," icon={ShieldAlert} tone="next" title="The build stops" sub="If browser code uses it" /><Point at="Blood," icon={Globe} tone="blood" title="In Blood: caps: []" /></Side>;
const Layout = () => <Side title="layout.tsx"><Point at="shell" until="small" icon={Layers} tone="next" title="What shell was in Blood" /><Point at="draw" until="styles," icon={FileCode2} tone="plain" title="A shoe" /><Point at="styles," icon={Palette} tone="amber" title="Styles, and a few words" /></Side>;
const Theme = () => <Side title="Before the first paint"><Point at="reads" until="Why" icon={Eye} tone="next" title="The theme, from the cookie" /><Point at="Because" until="That's" icon={Server} tone="amber" title="On the server?" sub="Then no page could be a finished file" /><Keep at="decision,">A decision, as in a real project.</Keep></Side>;
const Client = () => <Side title="The first client component"><Point at="form," until="here" icon={Server} tone="blood" title="Blood: a form" /><Point at="here" icon={MousePointerClick} tone="next" title="Next.js: in the browser" sub="It changes the page directly" /></Side>;
const PageSide = () => <Side title="app/page.tsx"><Point at="folder," until="No" icon={FolderTree} tone="next" title="The folder is the address" /><Point at="No" until="component" icon={FileCode2} tone="plain" title="No numbers, no list" /><Point at="component" icon={Database} tone="amber" title="Reads the database directly" sub="It runs on the server" /></Side>;
const Conn = () => <Side title="await connection()"><Point at="wait" until="Without" icon={Clock} tone="next" title="Wait for a real request" /><Keep at="Without">Without it, the stock is frozen at build time.</Keep></Side>;
const Dev = () => <Side title="npm run dev"><Point at="nothing" icon={Zap} tone="lime" title="Nothing to set up" /></Side>;
const Home = () => <Play name="home-next" ground="next" beats={[[0, 'home'], ['hot', 'theme']]} />;
void Chip;
export const scenes: Scene[] = [
  Same,
  code({ open: [{ file: 'next/lib/db.ts' }], lit: [{ a: 'const DROPS', b: 'FROM drops d JOIN', at: 'query', until: 'open' }, { a: 'const db = new', b: '}', at: 'open', until: 'prepare' }, { a: 'list: db.prepare', at: 'prepare' }], side: Db }),
  code({ open: [{ file: 'next/lib/db.ts', from: 'return {' }], lit: [{ a: 'const store = globalThis', b: 'const sql', at: 'word,' }], side: Global }),
  code({ open: [{ file: 'next/lib/db.ts' }], lit: [{ a: 'import "server-only"', at: 'import' }], side: Only }),
  code({ open: [{ file: 'next/app/layout.tsx', from: 'export default function' }, { file: 'next/components/shoe.tsx', at: 'draw' }, { file: 'next/app/globals.css', at: 'load' }, { file: 'next/lib/stock.ts', at: 'hold' }], lit: [{ a: '<header', b: '</header>', at: 'Header,', until: 'footer,' }, { a: '<footer', b: '</footer>', at: 'footer,' }], side: Layout }),
  code({ open: [{ file: 'next/app/layout.tsx' }], lit: [{ a: 'const THEME_SCRIPT', at: 'script' }], side: Theme }),
  code({ open: [{ file: 'next/components/theme-button.tsx' }], lit: [{ a: '"use client"', at: 'client', until: 'here' }, { a: 'function choose', b: 'document.cookie', at: 'here' }], side: Client }),
  code({ open: [{ file: 'next/app/page.tsx' }], lit: [{ a: 'export default async function HomePage', at: 'short', until: 'component' }, { a: 'listDrops();', at: 'component' }], side: PageSide }),
  code({ open: [{ file: 'next/app/page.tsx' }], lit: [{ a: 'await connection()', at: 'line' }], side: Conn, cut: { shot: 'next-connection', at: 'wait', until: 'Without' } }),
  cmd({ where: 'next', side: Dev, lines: R.term.dev }),
  Home,
];

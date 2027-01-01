import { FileText, FolderTree, LayoutGrid, MoveRight, Radio, RefreshCw, Zap } from 'lucide-react';
import { siNextdotjs, siReact } from 'simple-icons';
import { cmd, code, type Scene } from '../Chapter';
import { Name, Tile } from '../draw';
import { center, Chip, display, Keep, Logo, Opening, Plate, Point, Rise, Room, row, Side } from '../kit';
import { Requests } from '../Requests';
import { R } from '../results';
import { Play, Still } from '../Take';
import { color } from '../theme';
const Two = () => <Side title="Two folders, two files"><Point at="Every" until="works." icon={LayoutGrid} tone="next" title="record/page.tsx" sub="Every pair" /><Point at="works." until="nothing" icon={FileText} tone="amber" title="about/page.tsx" sub="How it works" /><Keep at="nothing">No “use client”, and no state.</Keep></Side>;
const Build = () => <Side title="The production build"><Point at="list." until="works" icon={FolderTree} tone="next" title="A list of all pages" /><Point at="works" icon={FileText} tone="lime" title="/about is static" sub="Finished HTML, made ahead of time" /></Side>;
const Net = () => <Play name="about-next" ground="next" beats={[[0, 'top']]}><Requests at={0.4} side="next" page="about" note="hundred" /></Play>;
const Line = () => <Room ground="next"><Rise at={0.1}><Still name="about-next" frame="top" width={900} /></Rise><div style={{ ...row, gap: 110, marginTop: 50 }}><Rise at="table." style={{ ...row, gap: 30 }}><Name side="blood" size={56} /><span style={{ ...display, fontSize: 100, background: color.lime, color: color.ink, borderRadius: 14, padding: '0 24px' }}>{R.text[0]}</span></Rise><Rise at="table." style={{ ...row, gap: 30 }}><Name side="next" size={56} /><span style={{ ...display, fontSize: 100 }}>{R.text[1]}</span></Rise></div></Room>;
const Learned = () => <Room ground="next"><Opening words={[['What did we learn', 'learn'], '\n', ['on this side?', 'side?', color.next]]} until="folders" /><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 34 }}>
  <Tile at="folders" until="hot" icon={FolderTree} title="Folders are addresses" tint={color.lime} width={760} height={340} size={110} />
  <Tile at="hot" until="React" icon={RefreshCw} title="Hot reload is there" sub="And most files are short" tint={color.lime} width={760} height={340} size={110} />
  <Tile at="React" until="live" art={<Logo path={siReact.path} size={110} fill="#61dafb" />} title="React always comes along" sub="Even to a page that never moves" tint={color.amber} width={760} height={340} size={110} />
  <Tile at="live" icon={Radio} title="Live updates: by hand" sub="The hard part was ours" tint={color.amber} width={760} height={340} size={110} />
</div></Room>;
void [siNextdotjs, MoveRight, Zap, center, Chip, Plate];
export const scenes: Scene[] = [
  code({ open: [{ file: 'next/app/drops/[slug]/record/page.tsx' }, { file: 'next/app/about/page.tsx', at: 'works.' }, { file: 'next/lib/db.ts', from: '/** Orders by pair', at: 'question' }, { file: 'next/app/drops/[slug]/record/page.tsx', at: 'nothing' }], lit: [{ a: 'export default async function RecordPage', at: 'Every', until: 'works.' }, { file: 'next/app/about/page.tsx', a: 'export default function AboutPage', at: 'works.', until: 'question' }, { file: 'next/lib/db.ts', a: 'export const listOrders', at: 'question', until: 'nothing' }], side: Two }),
  cmd({ where: 'next', side: Build, lines: R.term.production }),
  Net, Line, Learned,
];

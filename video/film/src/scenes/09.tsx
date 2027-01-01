import { Ban, Box, Database, Download, FolderOutput, Layers, Lock, Package, Settings, ShieldCheck, Type } from 'lucide-react';
import { siReact } from 'simple-icons';
import { cmd, code, type Scene } from '../Chapter';
import { Mark, Tile } from '../draw';
import { Chip, display, Keep, Logo, Point, Rise, Room, row, Side } from '../kit';
import { R } from '../results';
import { color } from '../theme';
const Again = () => <Room ground="next"><Rise at="same" style={{ ...row, gap: 40 }}><Mark side="next" size={190} /><span style={{ ...display, fontSize: 190 }}>Next.js</span></Rise><div style={{ ...row, gap: 40, marginTop: 70 }}><Tile at="experienced" until="No" icon={ShieldCheck} title="Like a pro" sub="Written as in a real project" tint={color.next} width={420} /><Tile at="No" until="tricks" icon={Package} title="No extra libraries" tint={color.text} width={420} /><Tile at="tricks" icon={Ban} title="No tricks" sub="Nothing to make it look bad" tint={color.text} width={420} /></div></Room>;
const Deps = () => <Side title="Three packages"><Point at="Next," until="Everything" icon={Box} tone="next" title="next, react, react-dom" /><Point at="types" until="there's" icon={Type} tone="plain" title="Types and Tailwind" /><Point at="there's" until="versions" icon={Database} tone="amber" title="SQLite is in Node" sub="No package for it" /><Keep at="exact,">Exact versions. You get what I got.</Keep></Side>;
const Standalone = () => <Side title='output: "standalone"'><Point at="folder" until="fair" icon={FolderOutput} tone="next" title="Only what the server needs" /><Keep at="fair">That is the fair version to compare.</Keep></Side>;
const Others = () => <Side title="The small ones"><Point at="design" until="headers," icon={Layers} tone="amber" title="Where the design is" /><Point at="headers," until="smaller" icon={Settings} tone="next" title="The same two headers" /><Point at="smaller" icon={Type} tone="plain" title="TypeScript, Tailwind, Git" /></Side>;
const Ci = () => <Side title="npm ci"><Logo path={siReact.path} size={110} fill="#61dafb" /><Point at="exactly" icon={Lock} tone="lime" title="Exactly the lock file" sub="And nothing newer" /></Side>;
void Chip; void Download;
export const scenes: Scene[] = [
  Again,
  code({ open: [{ file: 'next/package.json' }], lit: [{ a: '"dependencies"', b: '"react-dom"', at: 'packages', until: 'Everything' }, { a: '"devDependencies"', b: '"typescript"', at: 'Everything', until: 'And' }, { a: '"next": "16', b: '"react-dom"', at: 'versions' }], side: Deps }),
  code({ open: [{ file: 'next/next.config.ts' }], lit: [{ a: 'output: "standalone"', at: 'standalone.' }], side: Standalone, cut: { shot: 'next-standalone', at: 'makes', until: "That's" } }),
  code({ open: [{ file: 'next/next.config.ts' }, { file: 'next/tsconfig.json', at: 'Type' }, { file: 'next/postcss.config.mjs', at: 'Tailwind,' }, { file: 'next/.gitignore', at: 'Git.' }], lit: [{ a: 'turbopack:', b: 'outputFileTracingIncludes', at: 'design', until: 'add' }, { a: 'Content-Security-Policy', b: 'Origin-Agent-Cluster', at: 'headers,' }], side: Others }),
  cmd({ where: 'next', side: Ci, lines: R.term.ci }),
];

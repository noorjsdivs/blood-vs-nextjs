// The build, step by step. Each step shows only what it has reached, and every line comes from the real store files,
// so after the last step a follower has exactly the same store. `node video/tools/follow.ts` proves it.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const REPO = join(import.meta.dirname, "../..");
const B = "sneaker-drop/blood/", N = "sneaker-drop/next/", S = "sneaker-drop/shared/";

export type Step = {
  id: string;
  title: string;
  /** Files copied as they are: design, fonts, pictures, data, and files a tool writes. */
  copy?: string[];
  /** Files first written in this step, in the order they are typed. */
  write?: string[];
  /** What to type in the terminal, from the folder of this store. */
  run?: string[];
  /** What works now. */
  works: string;
  /** Addresses that must answer after this step, and words the page must and must not hold. */
  check?: { path: string; status?: number; has?: string; not?: string }[];
};

export const STEPS: Step[] = [
  {
    id: "start", title: "An empty folder, the tools and the design",
    copy: ["shared/theme.css", "shared/fonts/archivo.woff2", "shared/fonts/archivo-narrow.woff2", `${S}schema.sql`, `${S}seed.sql`, `${S}store.css`, `${S}shoes/switchback.svg`, `${S}shoes/paperboy.svg`, `${S}shoes/nightbus.svg`, `${S}shoes/lowtide.svg`],
    works: "Two folders with the design and the data. Both stores use them, so they can't drift apart.",
  },
  // ---- Blood ----
  {
    id: "b-packages", title: "Blood: the workspace and its packages",
    write: [`${B}workspace.blood`, `${B}contract/package.blood`, `${B}contract/types.blood`, `${B}server/package.blood`],
    run: ["blood pkg lock"],
    works: "Blood knows our packages, and what each one is allowed to do.",
  },
  {
    id: "b-home", title: "Blood: the database, the home page and the server",
    write: [`${B}server/db.blood`, `${B}server/pages.blood`, `${B}server/main.blood`, `${B}styles.css`, `${B}env.sh`, `${B}build.sh`],
    run: ["./build.sh", "./dist/hundred"],
    works: "The home page shows four shoes from the database, in both themes, with no JavaScript at all.",
    check: [{ path: "/", has: "Switchback", not: "<script" }, { path: "/drops/switchback", status: 404 }],
  },
  {
    id: "b-wall", title: "Blood: the wall, in the browser",
    write: [`${B}ui/package.blood`, `${B}ui/wall.blood`, `${B}wasm/wall/package.blood`, `${B}wasm/wall/entry.blood`],
    run: ["blood pkg lock", "./build.sh", "./dist/hundred"],
    works: "The product page shows 100 boxes. Picking a size turns its column lime. Buy has no address yet.",
    check: [{ path: "/drops/switchback", has: "Pick one. Each box is one pair." }, { path: "/drops/nope", status: 404 }],
  },
  {
    id: "b-buy", title: "Blood: selling a pair",
    run: ["./build.sh", "./dist/hundred"],
    works: "Buying works, also with JavaScript switched off. Other windows see it after a reload.",
    check: [{ path: "/drops/switchback", has: "Buy for $140" }],
  },
  {
    id: "b-live", title: "Blood: live in every window",
    write: [`${B}server/pulse.blood`],
    run: ["./build.sh", "HUNDRED_KEY=demo ./dist/hundred"],
    works: "A sale takes a box away in every open window. Restocking brings all 100 back.",
    check: [{ path: "/drops/switchback", has: "1 person here" }],
  },
  {
    id: "b-rest", title: "Blood: every pair, and how it works",
    run: ["./build.sh", "HUNDRED_KEY=demo ./dist/hundred"],
    works: "All pages are there. Two of them never change in the browser, and send 0 kB of JavaScript.",
    check: [{ path: "/about", has: "How a drop works", not: "<script" }, { path: "/drops/switchback/record", has: "Every pair of Switchback", not: "<script" }],
  },
  {
    id: "b-reload", title: "Blood: hot reload",
    write: [`${B}wasm/dev/package.blood`, `${B}wasm/dev/entry.blood`, `${B}dev/package.blood`, `${B}dev/main.blood`, `${B}dev.sh`],
    copy: [`${B}dev/vendor/blood-dev.js`, `${B}dev/vendor/LICENSE`, `${B}dev/vendor/README.md`],
    run: ["blood pkg lock", "./dev.sh"],
    works: "Saving a file changes the open page. The Blood store is finished.",
    check: [{ path: "/", has: "Switchback" }],
  },
  // ---- Next.js ----
  {
    id: "n-project", title: "Next.js: the project",
    write: [`${N}package.json`, `${N}tsconfig.json`, `${N}next.config.ts`, `${N}postcss.config.mjs`, `${N}.gitignore`],
    copy: [`${N}package-lock.json`],
    run: ["npm ci"],
    works: "The packages are installed in the same versions.",
  },
  {
    id: "n-home", title: "Next.js: the database, the layout and the home page",
    write: [`${N}lib/db.ts`, `${N}lib/stock.ts`, `${N}app/globals.css`, `${N}components/shoe.tsx`, `${N}components/theme-button.tsx`, `${N}app/layout.tsx`, `${N}app/page.tsx`, `${N}app/not-found.tsx`],
    run: ["npm run dev"],
    works: "The same home page. Hot reload is there from the first minute.",
    check: [{ path: "/", has: "Switchback" }, { path: "/drops/switchback", status: 404 }],
  },
  {
    id: "n-wall", title: "Next.js: the wall, in the browser",
    write: [`${N}lib/http.ts`, `${N}lib/visit.ts`, `${N}app/drops/[slug]/use-stock.ts`, `${N}app/drops/[slug]/wall.tsx`, `${N}app/drops/[slug]/page.tsx`],
    run: ["npm run dev"],
    works: "The product page shows 100 boxes, and a picked size turns lime.",
    check: [{ path: "/drops/switchback", has: "Pick one. Each box is one pair." }, { path: "/drops/nope", status: 404 }],
  },
  {
    id: "n-buy", title: "Next.js: selling a pair",
    write: [`${N}app/api/drops/[slug]/buy/route.ts`, `${N}app/drops/[slug]/pairs/[pair]/page.tsx`],
    run: ["npm run dev"],
    works: "Buying works, also with JavaScript switched off.",
    check: [{ path: "/drops/switchback", has: "140" }],
  },
  {
    id: "n-live", title: "Next.js: live in every window",
    write: [`${N}lib/live.ts`, `${N}app/api/drops/[slug]/live/route.ts`, `${N}app/api/drops/[slug]/restock/route.ts`],
    run: ["HUNDRED_KEY=demo npm run dev"],
    works: "A sale takes a box away in every open window, and restocking works.",
    check: [{ path: "/drops/switchback", has: "1 person here" }],
  },
  {
    id: "n-rest", title: "Next.js: every pair, and how it works",
    write: [`${N}app/drops/[slug]/record/page.tsx`, `${N}app/about/page.tsx`],
    run: ["npm run build", "HUNDRED_KEY=demo npm start"],
    works: "All pages are there, in a production build. The Next.js store is finished.",
    check: [{ path: "/about", has: "How a drop works" }, { path: "/drops/switchback/record", has: "Every pair of Switchback" }],
  },
];

/** Lines that come later than their file. Until `id`, they are missing, or `instead` stands there. */
type Later = { file: string; id: string; from: string; to?: string; instead?: string };
const db = `${B}server/db.blood`, main = `${B}server/main.blood`, pages = `${B}server/pages.blood`, wall = `${B}ui/wall.blood`;
const nDb = `${N}lib/db.ts`, nWall = `${N}app/drops/[slug]/wall.tsx`, nUse = `${N}app/drops/[slug]/use-stock.ts`, nPage = `${N}app/drops/[slug]/page.tsx`, nBuy = `${N}app/api/drops/[slug]/buy/route.ts`;

const LATER: Later[] = [
  // Workspace: a package can only be a member once it exists.
  { file: `${B}workspace.blood`, id: "b-wall", from: "    members:", instead: '    members: ["contract", "server"]' },
  { file: `${B}workspace.blood`, id: "b-reload", from: "    members:", instead: '    members: ["contract", "ui", "wasm/wall", "server"]' },
  { file: `${B}workspace.blood`, id: "b-reload", from: "        // Hot reload only (dev/)", to: '        Grant { source: .Blood, via: ["web.dev", "watch", "walk"]' },
  { file: `${B}server/package.blood`, id: "b-wall", from: '        Dep { name: "hundred.ui" }' },
  { file: `${B}styles.css`, id: "b-wall", from: '@source "./ui/' },
  { file: `${B}build.sh`, id: "b-wall", from: "blood --frozen build hundred.wasm.wall", to: "wait $A", instead: "blood --frozen build hundred.server.main -o dist/hundred" },

  // Blood: the database
  { file: db, id: "b-wall", from: "@derive(sql.Row)\npub struct SizeRow", to: "}\n" },
  { file: db, id: "b-rest", from: "@derive(sql.Row)\npub struct OrderRow", to: "}\n" },
  { file: db, id: "b-wall", from: "/// A drop as one browser sees it.", to: "}\n" },
  { file: db, id: "b-buy", from: "pub enum Bought", to: "}\n" },
  { file: db, id: "b-wall", from: "/// Builds a query for use inside", to: "}\n" },
  { file: db, id: "b-wall", from: "/// Everything a drop's pages need", to: "}\n" },
  { file: db, id: "b-rest", from: "/// Orders by pair number.", to: "}\n" },
  { file: db, id: "b-live", from: "pub fn load_stock(", to: "}\n" },
  { file: db, id: "b-buy", from: "/// 0 when there is no such drop.", to: "}\n" },
  { file: db, id: "b-buy", from: "/// Takes a pair and saves", to: "}\n" },
  { file: db, id: "b-live", from: "pub fn restock(", to: "}" },

  // Blood: the pages
  { file: pages, id: "b-wall", from: "priv const LINE" },
  { file: pages, id: "b-wall", from: "/// `late` is the size that sold out", to: "}\n" },
  { file: pages, id: "b-wall", from: "priv fn fact(", to: "}\n" },
  { file: pages, id: "b-wall", from: "/// The shoe's story and the size guide", to: "}\n" },
  { file: pages, id: "b-rest", from: "priv fn time_span(", to: "}\n" },
  { file: pages, id: "b-rest", from: "priv fn summary(", to: "}\n" },
  { file: pages, id: "b-rest", from: "/// All 100 pairs of a drop", to: "}\n" },
  { file: pages, id: "b-buy", from: "priv fn label_cell(", to: "}\n" },
  { file: pages, id: "b-buy", from: "pub fn pair_page(", to: "}\n" },
  { file: pages, id: "b-rest", from: "/// A small wall of five sizes", to: "}\n" },
  { file: pages, id: "b-rest", from: "priv fn step(", to: "}\n" },
  { file: pages, id: "b-rest", from: "priv fn question(", to: "}\n" },
  { file: pages, id: "b-rest", from: "priv fn part(", to: "}\n" },
  { file: pages, id: "b-rest", from: "pub fn about_page(", to: "}\n" },

  // Blood: the server
  { file: main, id: "b-rest", from: "priv const R_ABOUT" },
  { file: main, id: "b-wall", from: "priv const R_DROP" },
  { file: main, id: "b-buy", from: "priv const R_PAIR" },
  { file: main, id: "b-buy", from: "priv const R_BUY" },
  { file: main, id: "b-live", from: "priv const R_RESTOCK" },
  { file: main, id: "b-live", from: "priv const R_LIVE" },
  { file: main, id: "b-rest", from: "priv const R_RECORD" },
  { file: main, id: "b-wall", from: "/// The shopper id from the cookie", to: "}\n" },
  { file: main, id: "b-wall", from: "priv fn slug_of(", to: "priv fn slug_of(\n" },
  { file: main, id: "b-wall", from: "priv fn number(", to: "}\n" },
  { file: main, id: "b-buy", from: "priv fn now(", to: "priv fn now(\n" },
  { file: main, id: "b-buy", from: "/// A normal form post", to: "}\n" },
  { file: main, id: "b-live", from: "            Pulse.changed(id)" },
  { file: main, id: "b-live", from: "priv fn order(", instead: "priv fn order(req: http.Request) -> http.Response needs { sql.Db, std.sys.Clock, std.sys.Random, std.sys.Stdio } {" },
  { file: main, id: "b-live", from: "priv fn refill(", to: "}\n" },
  { file: main, id: "b-live", from: "pub layer Hundred:", instead: "pub layer Hundred: http.Exchange needs { sql.Db, Site, std.sys.Fs, std.sys.Clock, std.sys.Random, std.sys.Stdio } {" },
  { file: main, id: "b-rest", from: '        b.add(.Get, "/about"' },
  { file: main, id: "b-wall", from: '        b.add(.Get, "/drops/{slug}", R_DROP)' },
  { file: main, id: "b-buy", from: '        b.add(.Get, "/drops/{slug}/pairs' },
  { file: main, id: "b-rest", from: '        b.add(.Get, "/drops/{slug}/record' },
  { file: main, id: "b-buy", from: '        b.add(.Post, "/api/drops/{slug}/buy' },
  { file: main, id: "b-live", from: '        b.add(.Post, "/api/drops/{slug}/restock' },
  { file: main, id: "b-live", from: "        b.add_stream(" },
  { file: main, id: "b-live", from: "        if rid == R_LIVE" },
  { file: main, id: "b-live", from: "    fn on_close(", to: "    }", instead: "    fn on_close(_meta: http.RequestMeta, _reason: http.StreamCloseReason) {}" },
  { file: main, id: "b-live", from: "priv fn reply(", instead: "priv fn reply(rid: u32, req: http.Request) -> http.Response needs { sql.Db, Site, std.sys.Fs, std.sys.Clock, std.sys.Random, std.sys.Stdio } {" },
  { file: main, id: "b-wall", from: "    if rid == R_DROP || rid == R_PAIR", to: "    }" },
  { file: main, id: "b-buy", from: "    if rid == R_DROP || rid == R_PAIR", instead: "    if rid == R_DROP {" },
  { file: main, id: "b-rest", from: "    if rid == R_DROP || rid == R_PAIR", instead: "    if rid == R_DROP || rid == R_PAIR {" },
  { file: main, id: "b-rest", from: "        if rid == R_RECORD", to: "        }" },
  { file: main, id: "b-buy", from: "        if rid == R_PAIR {", to: "        }" },
  { file: main, id: "b-live", from: "        let watching", instead: "        let watching = 1i64" },
  { file: main, id: "b-rest", from: "    if rid == R_ABOUT" },
  { file: main, id: "b-buy", from: "    if rid == R_BUY" },
  { file: main, id: "b-live", from: "    if rid == R_RESTOCK" },
  { file: main, id: "b-live", from: "/// Opens a live stream.", to: "}\n" },
  { file: main, id: "b-wall", from: '            for name in ["app.css", "wall.wasm"]', instead: '            for name in ["app.css"] {' },
  { file: main, id: "b-live", from: "            Pulse.Memory" },
  { file: main, id: "b-live", from: "            Beat,", instead: "            http.Ticker.None," },
  { file: main, id: "b-live", from: "            let (srv, handle)", instead: "            let (srv, handle) = http.BoundServer.bind(.{ addr: http.LOOPBACK, port: port.to_u16() })?" },

  // Blood: the wall, before it is live
  { file: wall, id: "b-live", from: "    pub offline: bool", to: "    pub unsaid: bool" },
  { file: wall, id: "b-live", from: "    Live(web.StreamEvent)", to: "    Say" },
  { file: wall, id: "b-live", from: "    State { drop: p", instead: "    State { drop: p, picked: 0i64 }" },
  { file: wall, id: "b-live", from: "/// Takes the stock from the server unless", to: "}\n" },
  { file: wall, id: "b-live", from: "        .Live(ev) =>", to: "            s.said =\n        }," },
  { file: wall, id: "b-live", from: "pub fn listen(", to: "}\n" },
  { file: wall, id: "b-live", from: "    if s.offline" },
  { file: wall, id: "b-live", from: '        v.p(class: "sr-only", role: "status")' },
  { file: wall, id: "b-live", from: "    web.App.from(", instead: '    web.App.from("wall", init, draw, on)' },

  // Next.js
  { file: nDb, id: "n-wall", from: 'import type { Size, Stock }', instead: "" },
  { file: nDb, id: "n-live", from: 'import type { Size, Stock }', instead: 'import type { Size } from "./stock";' },
  { file: nDb, id: "n-wall", from: "type Order =" },
  { file: nDb, id: "n-wall", from: "    drop: db.prepare" },
  { file: nDb, id: "n-live", from: "    version: db.prepare" },
  { file: nDb, id: "n-wall", from: "    sizes: db.prepare" },
  { file: nDb, id: "n-wall", from: "    order: db.prepare" },
  { file: nDb, id: "n-rest", from: "    orders: db.prepare" },
  { file: nDb, id: "n-buy", from: "    take: db.prepare", to: "    bump: db.prepare" },
  { file: nDb, id: "n-live", from: "    clearOrders: db.prepare", to: "    refill: db.prepare" },
  { file: nDb, id: "n-wall", from: "function transaction<T>", to: "}\n" },
  { file: nDb, id: "n-wall", from: "const findOrder", to: "const findSizes\n" },
  { file: nDb, id: "n-wall", from: "export const findDrop", to: "export const findDrop\n" },
  { file: nDb, id: "n-wall", from: "/** A drop as one browser sees it", to: "}\n" },
  { file: nDb, id: "n-rest", from: "/** Orders by pair number.", to: "export const listOrders\n" },
  { file: nDb, id: "n-live", from: "export function loadStock(", to: "}\n" },
  { file: nDb, id: "n-buy", from: "type Bought =", to: "type Bought =\n" },
  { file: nDb, id: "n-buy", from: "/** Takes a pair and saves", to: "}\n" },
  { file: nDb, id: "n-live", from: "export function restock(", to: "}" },
  { file: nUse, id: "n-live", from: 'import { useEffect', to: 'import { useEffect\n' },
  { file: nUse, id: "n-live", from: 'import { pairsText', instead: 'import type { Size } from "@/lib/stock";' },
  { file: nUse, id: "n-live", from: "/** Takes the stock from the server unless", to: "}\n" },
  { file: nUse, id: "n-live", from: "/** Live stock, whether", to: "}" },
  { file: nWall, id: "n-live", from: 'import { countLeft', instead: 'import { countLeft, type Shelf } from "./use-stock";' },
  { file: nWall, id: "n-live", from: "  const { sizes, here, offline, said }", instead: "  const { sizes, here } = initial;" },
  { file: nWall, id: "n-live", from: '        <p className="text-right text-sm', instead: '        <p className="text-right text-sm text-muted tabular-nums">{peopleText(here)}</p>' },
  { file: nWall, id: "n-live", from: '      <p role="status"', to: "      </p>" },
  { file: nPage, id: "n-live", from: "import { countHere }" },
  { file: nPage, id: "n-live", from: "          initial={{", instead: "          initial={{ version: drop.version, sizes, here: 1 }}" },
  { file: nBuy, id: "n-live", from: "import { markChanged }" },
  { file: nBuy, id: "n-live", from: '  if ("pair" in result && result.isNew)' },
];

const order = (id: string) => {
  const i = STEPS.findIndex((s) => s.id === id);
  if (i < 0) throw new Error(`There is no step "${id}"`);
  return i;
};
export const real = (file: string) => readFileSync(join(REPO, file), "utf8");

/** A file as it looks after a step, or null if it doesn't exist yet. */
export function after(id: string, file: string): string | null {
  const now = order(id);
  const first = STEPS.findIndex((s) => s.write?.includes(file) || s.copy?.includes(file));
  if (first < 0) throw new Error(`No step makes ${file}`);
  if (first > now) return null;
  const text = real(file), lines = text.split("\n");
  // Where a piece ends: "}\n" also takes the empty line after it, so nothing is left over. The earliest piece wins.
  const gone = new Map<number, string | undefined>();
  for (const { file: f, id: until, from, to, instead } of LATER) {
    if (f !== file) continue;
    const wanted = from.split("\n");
    const starts = lines.flatMap((_, i) => (wanted.every((w, k) => lines[i + k]!?.startsWith(w)) ? [i] : []));
    if (starts.length !== 1) throw new Error(`${file}: "${from}" is there ${starts.length} times`);
    let start = starts[0]!, end = start;
    if (to !== undefined) {
      const ends = to.replace(/\n$/, "").split("\n");
      end = lines.findIndex((_, i) => i >= start && ends.every((w, k) => lines[i + k]!.startsWith(w)));
      if (end < 0) throw new Error(`${file}: nothing ends with "${to}"`);
      end += ends.length - 1;
      if (to.endsWith("\n") && lines[end + 1] === "") end++;
    }
    if (order(until) <= now) continue;
    for (let i = start; i <= end; i++) if (!gone.has(i)) gone.set(i, i === start ? instead : undefined);
  }
  if (!gone.size) return text;
  return lines.flatMap((l, i) => (gone.has(i) ? (gone.get(i) ? [gone.get(i)!] : []) : [l])).join("\n").replace(/\n{2,}$/, "\n");
}

/** Every file a follower has after a step. */
export const files = (id: string) => STEPS.slice(0, order(id) + 1).flatMap((s) => [...(s.copy ?? []), ...(s.write ?? [])]);

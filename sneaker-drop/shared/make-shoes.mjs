// Draws the four shoes as SVG files. Both apps serve the same files from /shoes/. Run: node shared/make-shoes.mjs
import { writeFileSync } from "node:fs";
const SHOES = {
  switchback: { upper: "#f4472a", panel: "#c92f17", mark: "#fff4e2", toe: "#fff4e2", sole: "#fff4e2", tread: "#23305c", lace: "#23305c", lining: "#23305c" },
  paperboy: { upper: "#f7f1e3", panel: "#dcd3bd", mark: "#1c1a17", toe: "#1c1a17", sole: "#f7f1e3", tread: "#1c1a17", lace: "#1c1a17", lining: "#8f8672" },
  nightbus: { upper: "#1f2a5a", panel: "#141c40", mark: "#ffc931", toe: "#141c40", sole: "#f3efe4", tread: "#ffc931", lace: "#ffc931", lining: "#4c5da6" },
  lowtide: { upper: "#0f7f7a", panel: "#0a5d5c", mark: "#f6d9b8", toe: "#f6d9b8", sole: "#f6d9b8", tread: "#0a5d5c", lace: "#fffaf0", lining: "#e58a6b" },
};
// Five laces along the throat, from (312,86) to (440,166)
const laces = [0, 1, 2, 3, 4].map((i) => [312 + i * 31, 82 + i * 19.6]).map(([x, y]) => `<path d="M${x + 9} ${y - 5}q-3 22-24 41"/>`).join("");
const draw = (c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 330">
<path fill="${c.lining}" d="M84 112C120 92 210 84 262 70L250 150H96Z"/>
<path fill="${c.panel}" d="M214 128C224 92 236 46 258 30c14-10 34-4 46 12l34 48-70 62Z"/>
<path fill="${c.upper}" d="M66 252C58 206 60 150 74 100c5-16 25-19 37-8 27 26 71 33 107 18 20-8 33-20 46-34l38 2 142 92c40 12 104 14 148 44 18 12 20 26 18 38Z"/>
<path fill="${c.panel}" d="M66 252C60 214 60 178 66 142c46 6 86 44 98 110Z"/>
<path fill="${c.mark}" d="M196 252 268 146l74 32-50 74Z"/>
<path fill="${c.toe}" d="M452 252c0-34 26-58 66-62 32 5 56 12 74 24 18 12 20 26 18 38Z"/>
<path fill="${c.panel}" d="M264 76 302 78 446 170c-8 20-24 30-46 30L268 128c-10-14-12-34-4-52Z"/>
<g fill="none" stroke="${c.upper}" stroke-width="2.5" stroke-dasharray="7 5" opacity=".7"><path d="M76 156c36 10 66 42 76 92"/><path d="M274 122 398 190c14 0 24-4 32-14"/></g>
<path fill="none" stroke="${c.panel}" stroke-width="2.5" stroke-dasharray="7 5" d="M440 250c0-28 12-48 32-60"/>
<g fill="none" stroke="${c.lace}" stroke-width="11" stroke-linecap="round">${laces}</g>
<path fill="none" stroke="${c.mark}" stroke-width="9" stroke-linecap="round" d="M74 104c-20 4-24 30-10 40"/>
<path fill="${c.sole}" d="M58 240c-12 20-14 48-2 60 6 6 14 8 24 8h428c56 0 104-10 118-44 4-12-2-22-16-24-90 10-440 14-552 0Z"/>
<path fill="none" stroke="${c.tread}" stroke-width="5" opacity=".9" d="M54 268c130 12 400 14 566-6"/>
<path fill="${c.tread}" d="M52 294c4 14 14 20 30 20h426c50 0 92-8 112-36-26 14-66 18-112 18H80c-12 0-22 0-28-2Z"/>
</svg>
`;
for (const [name, c] of Object.entries(SHOES)) writeFileSync(new URL(`./shoes/${name}.svg`, import.meta.url), draw(c));

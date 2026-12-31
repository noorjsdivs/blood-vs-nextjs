// WCAG AA contrast for every text and background pair the design uses. Reads the colors from theme.css.
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("../shared/theme.css", import.meta.url), "utf8");
const get = (block, name) => block.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))[1];
const dark = css.slice(css.indexOf(":root {")), light = css.slice(css.indexOf(':root:is([data-theme="light"]'));
const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const c = (n) => get(css, `color-${n}`);
const pairs = [["dark", dark], ["light", light]].flatMap(([t, b]) => [[`${t}: text on page`, get(b, "text"), get(b, "page")], [`${t}: muted on page`, get(b, "muted"), get(b, "page")]]);
for (const p of ["tomato", "marigold", "fern", "sky", "orchid"]) pairs.push([`ink on ${p}`, c("ink"), c(p)]);
pairs.push(["wall on cobalt", c("wall"), c("cobalt")], ["wall on ink (button)", c("wall"), c("ink")]);
let bad = 0;
for (const [name, a, b] of pairs) { const r = ratio(a, b); if (r < 4.5) bad++; console.log(`${r.toFixed(2).padStart(5)}  ${r < 4.5 ? "FAIL" : "ok  "}  ${name}`); }
process.exitCode = bad ? 1 : 0;

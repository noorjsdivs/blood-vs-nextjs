// WCAG AA contrast for every color pair the store uses. Reads the colors from the two theme files.
import { readFileSync } from "node:fs";
const theme = readFileSync(new URL("../../shared/theme.css", import.meta.url), "utf8"), store = readFileSync(new URL("../shared/store.css", import.meta.url), "utf8");
const get = (block, name) => block.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))[1];
const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const ink = get(theme, "color-ink");
const pairs = [["ink on lime", ink, get(theme, "color-lime"), 4.5]];
for (const f of ["switchback", "paperboy", "nightbus", "lowtide"]) pairs.push([`ink on ${f}`, ink, get(store, `color-${f}`), 4.5]);
for (const [t, b] of [["dark", theme.slice(theme.indexOf(":root {"))], ["light", theme.slice(theme.indexOf(':root:is([data-theme="light"]'))]]) {
  for (const [x, y, min] of [["text", "page", 4.5], ["muted", "page", 4.5], ["on-slab", "slab", 4.5], ["bar", "page", 3]]) pairs.push([`${t}: ${x} on ${y}`, get(b, x), get(b, y), min]);
}
let bad = 0;
for (const [name, a, b, min] of pairs) { const r = ratio(a, b); if (r < min) bad++; console.log(`${r.toFixed(2).padStart(5)}  ${r < min ? "FAIL" : "ok  "}  ${name} (needs ${min})`); }
process.exitCode = bad ? 1 : 0;

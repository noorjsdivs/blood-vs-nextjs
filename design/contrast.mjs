// WCAG AA contrast for every color pair the design uses, read from shared/theme.css.
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("../shared/theme.css", import.meta.url), "utf8");
const read = (b) => Object.fromEntries([...b.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
const dark = read(css.match(/:root \{[^}]*\}/)[0]);
const media = read(css.match(/:root:not\(\[data-theme="dark"\][^}]*\}/)[0]);
const light = read(css.match(/:root:is\(\[data-theme="light"\][^}]*\}/)[0]);
if (JSON.stringify(media) !== JSON.stringify(light)) { console.log("PROBLEM the two light lists differ"); process.exitCode = 1; }
const brand = read(css.match(/@theme \{[\s\S]*?\n\}/)[0]);
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
for (const [name, t] of [["dark", dark], ["light", light]]) {
  const c = { ...t, lime: brand["color-lime"], press: brand["color-lime-press"], ink: brand["color-ink"] };
  for (const [fg, bg, need, use] of [["text", "page", 4.5, "text"], ["text", "hover", 4.5, "text on hover"], ["muted", "page", 4.5, "small text"], ["muted", "hover", 4.5, "small text on hover"], ["on-slab", "slab", 4.5, "leading figure"], ["ink", "lime", 4.5, "button and tag text"], ["ink", "press", 4.5, "pressed button text"], ["lime", "slab", 3, "leading bar"], ["bar", "page", 3, "trailing bar"], ["bar", "hover", 3, "trailing bar on hover"], ["muted", "page", 3, "empty radio ring"]]) {
    const r = ratio(c[fg], c[bg]), ok = r >= need; if (!ok) process.exitCode = 1;
    console.log(`${ok ? "ok     " : "PROBLEM"} ${name.padEnd(5)} ${r.toFixed(2).padStart(5)} (needs ${need}) ${use}`);
  }
}

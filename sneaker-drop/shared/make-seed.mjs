// Writes seed.sql: four shoes, their stock, and the 100 orders of the one that is already sold out.
// Run: node shared/make-seed.mjs   The same file every time.
import { writeFileSync } from "node:fs";

const SIZES = [38, 39, 40, 41, 42, 43, 44, 45, 46, 47];
const MADE = [4, 6, 9, 13, 16, 17, 14, 10, 7, 4]; // 100 pairs
const shoes = [
  { slug: "switchback", name: "Switchback", alt: "Red low-top sneaker with a cream sole and navy laces", price: 140, opens: "",
    story: "Named after the sharp turns on a mountain road. The cream stripe leans forward, so it looks quick even when you stand still.",
    upper: "Red suede with a cream leather stripe", sole: "Cream rubber on a navy base", fit: "True to size" },
  { slug: "paperboy", name: "Paperboy", alt: "Cream low-top sneaker with a black toe and black laces", price: 120, opens: "",
    story: "Made for early rounds on a bicycle. The black toe hides the marks a pedal leaves behind.",
    upper: "Cream canvas with a black leather toe", sole: "White rubber on a black base", fit: "True to size" },
  { slug: "nightbus", name: "Night Bus", alt: "Navy low-top sneaker with yellow laces and a yellow stripe", price: 160, opens: "Opens next",
    story: "For the last ride home. The yellow is the color of the lit windows when the bus comes around the corner.",
    upper: "Navy suede with a yellow leather stripe", sole: "White rubber on a yellow base", fit: "A little narrow. Between two sizes, take the larger one" },
  { slug: "lowtide", name: "Low Tide", alt: "Teal low-top sneaker with a sand sole and white laces", price: 130, opens: "Opens after Night Bus",
    story: "Teal like shallow water, sand like the beach it leaves behind. Our lightest shoe.",
    upper: "Teal canvas with a sand leather stripe", sole: "Sand rubber on a teal base", fit: "True to size" },
];
const SOLD_OUT = 2;
const text = (s) => `'${s.replaceAll("'", "''")}'`;

// Every pair of the sold-out shoe, in a mixed but fixed order. It took 41 seconds, slowly at first and faster at the end.
let seed = 7;
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
const pairs = SIZES.flatMap((size, i) => Array(MADE[i]).fill(size));
for (let i = pairs.length - 1; i > 0; i--) { const k = Math.floor(random() * (i + 1)); [pairs[i], pairs[k]] = [pairs[k], pairs[i]]; }
const OPENED = 1798192800; // 25 December 2026, 10:00 UTC
const orders = pairs.map((size, i) => `(${SOLD_OUT}, ${i + 1}, ${size}, 'seed-${i + 1}', ${OPENED + Math.round(41 * Math.sqrt(i / 99))})`);

writeFileSync(new URL("seed.sql", import.meta.url), `INSERT INTO drops (id, slug, name, alt, price, opens, story, upper, sole, fit) VALUES
${shoes.map((s, i) => `  (${i + 1}, ${[s.slug, s.name, s.alt].map(text).join(", ")}, ${s.price}, ${[s.opens, s.story, s.upper, s.sole, s.fit].map(text).join(", ")})`).join(",\n")};

INSERT INTO stock (drop_id, size, made, unsold) VALUES
${shoes.map((_, i) => `  ${SIZES.map((size, k) => `(${i + 1}, ${size}, ${MADE[k]}, ${i + 1 === SOLD_OUT ? 0 : MADE[k]})`).join(", ")}`).join(",\n")};

INSERT INTO orders (drop_id, pair, size, shopper, placed_at) VALUES
${Array.from({ length: 20 }, (_, r) => `  ${orders.slice(r * 5, r * 5 + 5).join(", ")}`).join(",\n")};
`);
console.log(`${shoes.length} shoes, ${shoes.length * 100} pairs, ${orders.length} orders`);

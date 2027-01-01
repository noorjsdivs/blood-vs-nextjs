// All database work. Tables are in shared/schema.sql.
import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Size, Stock } from "./stock";

/** `opens` is empty when the drop is open. */
export type Drop = { id: number; slug: string; name: string; alt: string; price: number; opens: string; story: string; upper: string; sole: string; fit: string; version: number; unsold: number };
type Order = { pair: number; size: number };

const DROPS = `
  SELECT d.id, d.slug, d.name, d.alt, d.price, d.opens, d.story, d.upper, d.sole, d.fit, d.version, sum(s.unsold) AS unsold
  FROM drops d JOIN stock s ON s.drop_id = d.id`;

function open() {
  const db = new DatabaseSync(process.env.HUNDRED_DB ?? "hundred.db", { timeout: 5000 });
  db.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON");
  if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'drops'").get()) {
    for (const file of ["schema.sql", "seed.sql"]) db.exec(readFileSync(join(process.cwd(), "data", file), "utf8"));
  }
  return {
    db,
    list: db.prepare(`${DROPS} GROUP BY d.id ORDER BY d.id`),
    drop: db.prepare(`${DROPS} WHERE d.slug = ? GROUP BY d.id`),
    version: db.prepare("SELECT version FROM drops WHERE id = ?"),
    sizes: db.prepare("SELECT size, made, unsold FROM stock WHERE drop_id = ? ORDER BY size"),
    order: db.prepare("SELECT pair, size FROM orders WHERE drop_id = ? AND shopper = ?"),
    orders: db.prepare("SELECT size, placed_at AS placedAt FROM orders WHERE drop_id = ? ORDER BY pair"),
    take: db.prepare("UPDATE stock SET unsold = unsold - 1 WHERE drop_id = ? AND size = ? AND unsold > 0"),
    sold: db.prepare("SELECT sum(made) - sum(unsold) AS pair FROM stock WHERE drop_id = ?"),
    addOrder: db.prepare("INSERT INTO orders (drop_id, pair, size, shopper, placed_at) VALUES (?, ?, ?, ?, ?)"),
    bump: db.prepare("UPDATE drops SET version = version + 1 WHERE id = ?"),
    clearOrders: db.prepare("DELETE FROM orders WHERE drop_id = ?"),
    refill: db.prepare("UPDATE stock SET unsold = made WHERE drop_id = ?"),
  };
}

// Opened on first use, and kept across hot reloads.
const store = globalThis as typeof globalThis & { hundredDb?: ReturnType<typeof open> };
const sql = () => (store.hundredDb ??= open());

function transaction<T>(kind: "DEFERRED" | "IMMEDIATE", work: () => T): T {
  const { db } = sql();
  db.exec(`BEGIN ${kind}`);
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

const findOrder = (id: number, shopper: string) => sql().order.get(id, shopper) as Order | undefined;
const findSizes = (id: number) => sql().sizes.all(id) as Size[];

export const listDrops = () => sql().list.all() as Drop[];

export const findDrop = (slug: string) => sql().drop.get(slug) as Drop | undefined;

/** A drop as one browser sees it, read in one transaction so the numbers agree. */
export function loadDrop(slug: string, shopper: string | null) {
  return transaction("DEFERRED", () => {
    const drop = findDrop(slug);
    if (!drop) return null;
    const sizes = findSizes(drop.id).map((s) => ({ ...s })); // plain objects can be sent to the browser
    return { drop, sizes, order: (shopper && findOrder(drop.id, shopper)) || null };
  });
}

/** Orders by pair number. Pairs are numbered without gaps, so the first one is pair 1. */
export const listOrders = (id: number) => sql().orders.all(id) as { size: number; placedAt: number }[];

export function loadStock(id: number): Omit<Stock, "here"> {
  return transaction("DEFERRED", () => {
    const { version } = sql().version.get(id) as { version: number };
    return { version, unsold: findSizes(id).map((s) => s.unsold) };
  });
}

type Bought = { id: number; pair: number; isNew: boolean } | { error: "no_drop" | "bad_size" | "not_open" | "too_late" };

/** Takes a pair and saves the order in one write transaction, so pair 101 can't be sold. */
export function buyPair(slug: string, size: number | null, shopper: string): Bought {
  return transaction("IMMEDIATE", (): Bought => {
    const drop = findDrop(slug);
    if (!drop) return { error: "no_drop" };
    if (size === null || !findSizes(drop.id).some((s) => s.size === size)) return { error: "bad_size" };
    if (drop.opens) return { error: "not_open" };
    const order = findOrder(drop.id, shopper);
    if (order) return { id: drop.id, pair: order.pair, isNew: false };
    if (sql().take.run(drop.id, size).changes === 0) return { error: "too_late" };
    const { pair } = sql().sold.get(drop.id) as { pair: number };
    sql().addOrder.run(drop.id, pair, size, shopper, Math.floor(Date.now() / 1000));
    sql().bump.run(drop.id);
    return { id: drop.id, pair, isNew: true };
  });
}

export function restock(id: number) {
  transaction("IMMEDIATE", () => {
    sql().clearOrders.run(id);
    sql().refill.run(id);
    sql().bump.run(id);
  });
}

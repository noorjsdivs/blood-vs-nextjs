// All database work. Tables are in shared/schema.sql.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Poll, Tally } from "./tally";
import type { NewPoll } from "./validate";

type PollRow = { id: number; question: string; closed: number; version: number };
type OptionRow = Poll["options"][number];
export type ListItem = { id: number; question: string; closed: number; votes: number };

const COUNTS = `
  SELECT o.id, o.label, count(v.voter) AS votes
  FROM options o LEFT JOIN votes v ON v.option_id = o.id
  WHERE o.poll_id = ? GROUP BY o.id ORDER BY o.position`;

function open() {
  const db = new DatabaseSync(process.env.LIVEVOTE_DB ?? "livevote.db", { timeout: 5000 });
  db.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON");
  if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'polls'").get()) {
    for (const file of ["schema.sql", "seed.sql"]) db.exec(readFileSync(join(process.cwd(), "data", file), "utf8"));
  }
  return {
    db,
    list: db.prepare(`
      SELECT p.id, p.question, p.closed, count(v.voter) AS votes
      FROM polls p LEFT JOIN votes v ON v.poll_id = p.id
      GROUP BY p.id ORDER BY p.id DESC`),
    poll: db.prepare("SELECT id, question, closed, version FROM polls WHERE id = ?"),
    counts: db.prepare(COUNTS),
    owns: db.prepare("SELECT 1 FROM options WHERE id = ? AND poll_id = ?"),
    mine: db.prepare("SELECT option_id FROM votes WHERE poll_id = ? AND voter = ?"),
    vote: db.prepare(`
      INSERT INTO votes (poll_id, voter, option_id, voted_at) VALUES (?, ?, ?, ?)
      ON CONFLICT (poll_id, voter) DO UPDATE SET option_id = excluded.option_id, voted_at = excluded.voted_at`),
    bump: db.prepare("UPDATE polls SET version = version + 1 WHERE id = ?"),
    addPoll: db.prepare("INSERT INTO polls (question, created_at) VALUES (?, ?)"),
    addOption: db.prepare("INSERT INTO options (poll_id, position, label) VALUES (?, ?, ?)"),
  };
}

// Opened on first use, and kept across hot reloads.
const store = globalThis as typeof globalThis & { livevoteDb?: ReturnType<typeof open> };
const sql = () => (store.livevoteDb ??= open());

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

const now = () => Math.floor(Date.now() / 1000);
const findPoll = (id: number) => sql().poll.get(id) as PollRow | undefined;
const countVotes = (id: number) => sql().counts.all(id) as OptionRow[];

function myVote(id: number, voter: string | null) {
  const row = voter ? (sql().mine.get(id, voter) as { option_id: number } | undefined) : undefined;
  return row?.option_id ?? null;
}

function tally(poll: PollRow): Tally {
  const options = countVotes(poll.id).map(({ id, votes }) => ({ id, votes }));
  const total = options.reduce((sum, o) => sum + o.votes, 0);
  return { id: poll.id, version: poll.version, closed: poll.closed === 1, total, options };
}

/** A poll id from the address, or null if it can't be one. */
export const parseId = (raw: string) => (/^\d{1,15}$/.test(raw) ? Number(raw) : null);

export const listPolls = () => sql().list.all() as ListItem[];

export function loadPoll(id: number, voter: string | null): Poll | null {
  return transaction("DEFERRED", () => {
    const poll = findPoll(id);
    if (!poll) return null;
    const options = countVotes(id).map((o) => ({ ...o }));
    return { id, question: poll.question, closed: poll.closed === 1, version: poll.version, options, mine: myVote(id, voter) };
  });
}

export function loadTally(id: number): Tally | null {
  return transaction("DEFERRED", () => {
    const poll = findPoll(id);
    return poll ? tally(poll) : null;
  });
}

type VoteResult = { tally: Tally; changed: boolean } | { error: "not_found" | "closed" | "bad_option" };

/** Checks, saves and counts in one write transaction, so no vote can be lost. */
export function saveVote(id: number, option: number, voter: string): VoteResult {
  return transaction("IMMEDIATE", (): VoteResult => {
    const poll = findPoll(id);
    if (!poll) return { error: "not_found" };
    if (poll.closed) return { error: "closed" };
    if (!sql().owns.get(option, id)) return { error: "bad_option" };
    if (myVote(id, voter) === option) return { tally: tally(poll), changed: false };
    sql().vote.run(id, voter, option, now());
    sql().bump.run(id);
    return { tally: tally({ ...poll, version: poll.version + 1 }), changed: true };
  });
}

/** `poll` must already be validated and cleaned. */
export function savePoll(poll: NewPoll): number {
  return transaction("IMMEDIATE", () => {
    const id = Number(sql().addPoll.run(poll.question, now()).lastInsertRowid);
    poll.options.forEach((label, position) => sql().addOption.run(id, position, label));
    return id;
  });
}

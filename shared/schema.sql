-- LiveVote tables. Both apps run this file as it is.
CREATE TABLE polls (
  id         INTEGER PRIMARY KEY,
  question   TEXT    NOT NULL,
  closed     INTEGER NOT NULL DEFAULT 0 CHECK (closed IN (0, 1)),
  version    INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE options (
  id       INTEGER PRIMARY KEY,
  poll_id  INTEGER NOT NULL REFERENCES polls (id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  label    TEXT    NOT NULL,
  UNIQUE (poll_id, position)
);

-- One row per browser per poll. The primary key is what stops double voting.
CREATE TABLE votes (
  poll_id   INTEGER NOT NULL REFERENCES polls (id) ON DELETE CASCADE,
  voter     TEXT    NOT NULL,
  option_id INTEGER NOT NULL REFERENCES options (id) ON DELETE CASCADE,
  voted_at  INTEGER NOT NULL,
  PRIMARY KEY (poll_id, voter)
);

CREATE INDEX votes_by_option ON votes (option_id);

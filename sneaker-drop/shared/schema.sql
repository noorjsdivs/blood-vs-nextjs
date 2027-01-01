CREATE TABLE drops (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  alt TEXT NOT NULL,
  price INTEGER NOT NULL,            -- whole dollars
  opens TEXT NOT NULL,               -- empty when open, otherwise the words shown on the home page
  story TEXT NOT NULL,
  upper TEXT NOT NULL,
  sole TEXT NOT NULL,
  fit TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 0 -- goes up by 1 with every sale and every restock
);

CREATE TABLE stock (
  drop_id INTEGER NOT NULL REFERENCES drops(id),
  size INTEGER NOT NULL,
  made INTEGER NOT NULL,
  unsold INTEGER NOT NULL CHECK (unsold >= 0 AND unsold <= made),
  PRIMARY KEY (drop_id, size)
);

CREATE TABLE orders (
  drop_id INTEGER NOT NULL REFERENCES drops(id),
  pair INTEGER NOT NULL,             -- 1 to 100, in the order they were sold
  size INTEGER NOT NULL,
  shopper TEXT NOT NULL,
  placed_at INTEGER NOT NULL,        -- Unix seconds
  PRIMARY KEY (drop_id, pair),
  UNIQUE (drop_id, shopper)
);

-- Additive migration only. Website deployments never reset user messages.
CREATE TABLE IF NOT EXISTS messages (
 id TEXT PRIMARY KEY,
 name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 80),
 body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 4000),
 time TEXT NOT NULL,
 visitor TEXT NOT NULL,
 hidden INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS messages_order ON messages(hidden,time DESC,id DESC);
CREATE INDEX IF NOT EXISTS messages_visitor ON messages(visitor,time DESC);

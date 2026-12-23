-- Normal Life Office D1 schema (database "normallife"). Applied once; kept here for local runs:
-- npx wrangler d1 execute normallife --local --file schema.sql
CREATE TABLE IF NOT EXISTS tests (day TEXT NOT NULL, level INTEGER NOT NULL, n INTEGER NOT NULL DEFAULT 0, score_sum INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, level));
CREATE TABLE IF NOT EXISTS filings (day TEXT NOT NULL, form TEXT NOT NULL, dept TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, form));
CREATE TABLE IF NOT EXISTS complaints (id INTEGER PRIMARY KEY AUTOINCREMENT, created INTEGER NOT NULL, loc TEXT NOT NULL, dept TEXT, body TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', reports INTEGER NOT NULL DEFAULT 0, ip TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS complaints_status ON complaints (status, created);
CREATE TABLE IF NOT EXISTS limits (k TEXT PRIMARY KEY, n INTEGER NOT NULL, day TEXT NOT NULL);

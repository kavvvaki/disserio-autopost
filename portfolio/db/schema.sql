CREATE TABLE IF NOT EXISTS support_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL DEFAULT (datetime('now')), site TEXT NOT NULL, locale TEXT, name TEXT, email TEXT NOT NULL, topic TEXT, message TEXT NOT NULL, country TEXT, ua TEXT, ip_hash TEXT, status TEXT NOT NULL DEFAULT 'new');
CREATE INDEX IF NOT EXISTS idx_support_site ON support_messages(site, status, created_at);
CREATE INDEX IF NOT EXISTS idx_support_ip ON support_messages(ip_hash, created_at);
CREATE TABLE IF NOT EXISTS client_errors (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL DEFAULT (datetime('now')), site TEXT, msg TEXT, stack TEXT, path TEXT, ua TEXT);
CREATE INDEX IF NOT EXISTS idx_err_site ON client_errors(site, created_at);

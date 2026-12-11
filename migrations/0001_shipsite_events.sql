-- shipsite_events: the site's event record for POST /api/_site/events.
-- Apply to BOTH preview and production with:
--   npx wrangler d1 execute <database-name> --file migrations/0001_shipsite_events.sql --env preview
--   npx wrangler d1 execute <database-name> --file migrations/0001_shipsite_events.sql --env production
-- (add --remote for the live databases)

CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,          -- 'evt_' + 16 lowercase hex characters
  name TEXT NOT NULL,
  path TEXT,
  props TEXT,                   -- JSON object of short values
  occurred_at TEXT NOT NULL     -- the Worker's ISO time
);

CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at ON shipsite_events (occurred_at);

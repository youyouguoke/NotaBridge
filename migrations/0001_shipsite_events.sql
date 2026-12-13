-- shipsite_events: the site's event record for POST /api/_site/events.
-- Apply to BOTH preview and production with:
--   npx wrangler d1 execute notabridge-events --file migrations/0001_shipsite_events.sql (add --remote for the live database)

CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,          -- 'evt_' + 16 lowercase hex characters
  name TEXT NOT NULL,
  path TEXT,
  props TEXT,                   -- JSON object of short values
  occurred_at TEXT NOT NULL,    -- the Worker's ISO time
  sid TEXT                      -- the visit's id in session mode after consent; empty in aggregate mode
);

-- Tables created before the sid column existed:
ALTER TABLE shipsite_events ADD COLUMN sid TEXT;

CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at ON shipsite_events (occurred_at);

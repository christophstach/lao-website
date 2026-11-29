-- Contact-form inquiries submitted through POST /api/inquiry.
CREATE TABLE inquiries (
  id TEXT PRIMARY KEY,
  received_at TEXT NOT NULL,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  locale TEXT,
  -- SHA-256 of the sender's IP; used only for rate limiting, never the raw IP.
  ip_hash TEXT NOT NULL
);

CREATE INDEX inquiries_received_at ON inquiries (received_at DESC);
CREATE INDEX inquiries_ip_hash_received_at ON inquiries (ip_hash, received_at);

CREATE TABLE IF NOT EXISTS resource_unlocks (
  resource TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (resource, email)
);

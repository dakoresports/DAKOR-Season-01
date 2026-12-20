CREATE TABLE IF NOT EXISTS registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  registration_id TEXT NOT NULL UNIQUE,
  squad_name TEXT NOT NULL,
  captain_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  players_json TEXT NOT NULL,
  players_summary TEXT NOT NULL,
  created_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'REGISTERED'
);
CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON registrations(created_at);
CREATE INDEX IF NOT EXISTS idx_registrations_squad_name ON registrations(squad_name);
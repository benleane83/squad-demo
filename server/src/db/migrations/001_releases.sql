CREATE TABLE IF NOT EXISTS releases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK(category IN ('game', 'movie', 'tv', 'music')),
  score INTEGER,
  release_date TEXT,
  metacritic_url TEXT NOT NULL UNIQUE,
  thumbnail_url TEXT,
  summary TEXT,
  genres TEXT DEFAULT '[]',
  platforms TEXT DEFAULT '[]',
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_releases_category ON releases(category);
CREATE INDEX IF NOT EXISTS idx_releases_score ON releases(score);
CREATE INDEX IF NOT EXISTS idx_releases_release_date ON releases(release_date);


CREATE TABLE heritage_sites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  historical_period TEXT,
  location TEXT,
  latitude REAL,
  longitude REAL,
  is_featured BOOLEAN DEFAULT 0,
  model_url TEXT,
  background_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE site_stories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  audio_url TEXT,
  position_x REAL,
  position_y REAL,
  position_z REAL,
  is_active BOOLEAN DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE site_artifacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  model_url TEXT,
  position_x REAL,
  position_y REAL,
  position_z REAL,
  scale_factor REAL DEFAULT 1.0,
  is_interactive BOOLEAN DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_site_stories_site_id ON site_stories(site_id);
CREATE INDEX idx_site_artifacts_site_id ON site_artifacts(site_id);

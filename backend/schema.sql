-- ============================================================================
-- SoFly PostgreSQL Production Schema
-- ============================================================================

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom VARCHAR(40) NOT NULL,
  prenom VARCHAR(40) NOT NULL,
  pseudo VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  dob DATE NOT NULL,
  plan VARCHAR(20) NOT NULL DEFAULT 'standard' CHECK (plan IN ('essentiel', 'standard', 'ultra')),
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  avatar_url TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash VARCHAR(64) PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_items (
  id VARCHAR(64) PRIMARY KEY,
  tmdb_id INTEGER,
  media_type VARCHAR(10) NOT NULL CHECK (media_type IN ('movie', 'tv')),
  title VARCHAR(120) NOT NULL,
  genre VARCHAR(50) NOT NULL,
  release_year VARCHAR(4) NOT NULL,
  duration VARCHAR(40),
  rating NUMERIC(3,1) DEFAULT 8.0,
  poster_url TEXT NOT NULL,
  backdrop_url TEXT NOT NULL,
  overview TEXT NOT NULL,
  youtube_trailer_key VARCHAR(20),
  badge_text VARCHAR(40),
  badge_style VARCHAR(16),
  is_upcoming BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id VARCHAR(64) NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  episode_num INTEGER,
  episode_title VARCHAR(120),
  episode_duration VARCHAR(30),
  episode_summary TEXT,
  label VARCHAR(60) NOT NULL,
  lang VARCHAR(20) NOT NULL CHECK (lang IN ('VF', 'VOSTFR', 'VO')),
  stream_type VARCHAR(16) NOT NULL CHECK (stream_type IN ('mp4', 'hls', 'youtube')),
  stream_url TEXT NOT NULL,
  subtitle_url TEXT,
  is_legal_source BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS watchlist (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  media_id VARCHAR(64) NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, media_id)
);

CREATE TABLE IF NOT EXISTS watch_progress (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  media_id VARCHAR(64) NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  episode_num INTEGER NOT NULL DEFAULT 1,
  position_seconds INTEGER NOT NULL DEFAULT 0,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, media_id)
);

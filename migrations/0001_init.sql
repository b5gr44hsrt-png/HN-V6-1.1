-- Initial D1 schema mirroring the current local SQLite backend.
-- Apply locally:
--   npx wrangler d1 execute hndb --local --file=./migrations/0001_init.sql
-- Apply remotely:
--   npx wrangler d1 execute hndb --remote --file=./migrations/0001_init.sql

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  skills TEXT NOT NULL DEFAULT '[]',
  profile_image TEXT NOT NULL DEFAULT '',
  location_district TEXT NOT NULL DEFAULT '',
  location_lat REAL,
  location_lng REAL,
  phone TEXT NOT NULL DEFAULT '',
  hide_helped INTEGER NOT NULL DEFAULT 0,
  hide_phone INTEGER NOT NULL DEFAULT 0,
  notif_new_tasks INTEGER NOT NULL DEFAULT 1,
  notif_messages INTEGER NOT NULL DEFAULT 1,
  notif_updates INTEGER NOT NULL DEFAULT 1,
  is_verified INTEGER NOT NULL DEFAULT 0,
  is_pro INTEGER NOT NULL DEFAULT 0,
  is_premium INTEGER NOT NULL DEFAULT 0,
  boost_credits INTEGER NOT NULL DEFAULT 0,
  consent_agb TEXT,
  consent_datenschutz TEXT,
  created_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_date TEXT NOT NULL,
  last_seen TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  price_type TEXT NOT NULL,
  price_amount REAL,
  payment_method TEXT NOT NULL,
  is_urgent INTEGER NOT NULL DEFAULT 0,
  location_district TEXT NOT NULL DEFAULT '',
  location_address TEXT NOT NULL DEFAULT '',
  location_lat REAL,
  location_lng REAL,
  date_needed TEXT,
  time_slot TEXT NOT NULL DEFAULT '',
  image_urls TEXT NOT NULL DEFAULT '[]',
  creator_name TEXT NOT NULL,
  creator_phone TEXT NOT NULL DEFAULT '',
  creator_hide_phone INTEGER NOT NULL DEFAULT 0,
  created_by TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'offen',
  assigned_to TEXT,
  assigned_to_name TEXT,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL,
  reviewer_email TEXT NOT NULL,
  reviewer_name TEXT NOT NULL,
  reviewed_email TEXT NOT NULL,
  reviewed_name TEXT NOT NULL,
  role TEXT NOT NULL,
  rating INTEGER NOT NULL,
  reliability_rating INTEGER NOT NULL DEFAULT 0,
  friendliness_rating INTEGER NOT NULL DEFAULT 0,
  quality_rating INTEGER NOT NULL DEFAULT 0,
  comment TEXT NOT NULL DEFAULT '',
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  receiver_email TEXT NOT NULL,
  content TEXT NOT NULL,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_created_date ON users(created_date DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_last_seen ON sessions(last_seen DESC);
CREATE INDEX IF NOT EXISTS idx_tasks_created_by ON tasks(created_by);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_status_created_date ON tasks(status, created_date DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_task_id ON reviews(task_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewed_email ON reviews(reviewed_email);
CREATE INDEX IF NOT EXISTS idx_messages_task_id_created_date ON messages(task_id, created_date DESC);
CREATE INDEX IF NOT EXISTS idx_messages_receiver_email ON messages(receiver_email);

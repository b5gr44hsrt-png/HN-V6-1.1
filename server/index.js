import { createServer } from 'node:http';
import { mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const PORT = Number(process.env.PORT || 3001);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'http://localhost:5173';
const DATA_DIR = join(process.cwd(), 'server', 'data');
const DB_PATH = join(DATA_DIR, 'hilfe-nebenan.sqlite');

if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;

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
`);

const entityConfig = {
  Task: {
    table: 'tasks',
    jsonFields: ['image_urls'],
    booleanFields: ['is_urgent', 'creator_hide_phone'],
    writableFields: [
      'title', 'description', 'category', 'price_type', 'price_amount', 'payment_method',
      'is_urgent', 'location_district', 'location_address', 'location_lat', 'location_lng',
      'date_needed', 'time_slot', 'image_urls', 'creator_name', 'creator_phone',
      'creator_hide_phone', 'created_by', 'status', 'assigned_to', 'assigned_to_name',
    ],
  },
  Review: {
    table: 'reviews',
    jsonFields: [],
    booleanFields: [],
    writableFields: [
      'task_id', 'reviewer_email', 'reviewer_name', 'reviewed_email', 'reviewed_name',
      'role', 'rating', 'reliability_rating', 'friendliness_rating', 'quality_rating', 'comment',
    ],
  },
  ChatMessage: {
    table: 'messages',
    jsonFields: [],
    booleanFields: [],
    writableFields: ['task_id', 'sender_email', 'sender_name', 'receiver_email', 'content'],
  },
};

function now() {
  return new Date().toISOString();
}

function sendJson(res, status, payload) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  };

  if (ALLOWED_ORIGIN === '*') {
    headers['Access-Control-Allow-Origin'] = '*';
  } else {
    headers['Access-Control-Allow-Origin'] = ALLOWED_ORIGIN;
    headers['Vary'] = 'Origin';
  }

  res.writeHead(status, {
    ...headers,
  });
  res.end(JSON.stringify(payload));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 2_000_000) reject(new Error('Request too large'));
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function hashPassword(password) {
  const salt = randomUUID();
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

function verifyPassword(password, storedHash) {
  const [salt, hash] = String(storedHash || '').split(':');
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, 'hex');
  const actual = scryptSync(password, salt, expected.length);
  return timingSafeEqual(expected, actual);
}

function safeJsonParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function sanitizeUser(row) {
  if (!row) return null;
  const { password_hash, ...safeRow } = row;
  return {
    ...safeRow,
    skills: safeJsonParse(safeRow.skills, []),
    hide_helped: Boolean(safeRow.hide_helped),
    hide_phone: Boolean(safeRow.hide_phone),
    notif_new_tasks: Boolean(safeRow.notif_new_tasks),
    notif_messages: Boolean(safeRow.notif_messages),
    notif_updates: Boolean(safeRow.notif_updates),
    is_verified: Boolean(safeRow.is_verified),
    is_pro: Boolean(safeRow.is_pro),
    is_premium: Boolean(safeRow.is_premium),
  };
}

function hydrateEntityRow(config, row) {
  if (!row) return null;
  const next = { ...row };
  for (const key of config.jsonFields) next[key] = safeJsonParse(next[key], []);
  for (const key of config.booleanFields) next[key] = Boolean(next[key]);
  return next;
}

function getSessionToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

function getSessionUser(req) {
  const token = getSessionToken(req);
  if (!token) return null;
  const row = db.prepare(`
    SELECT u.*
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `).get(token);
  if (!row) return null;
  db.prepare('UPDATE sessions SET last_seen = ? WHERE token = ?').run(now(), token);
  return sanitizeUser(row);
}

function requireAuth(req, res) {
  const user = getSessionUser(req);
  if (!user) {
    sendJson(res, 401, { message: 'Nicht angemeldet.' });
    return null;
  }
  return user;
}

function issueSession(userId) {
  const token = randomUUID();
  const timestamp = now();
  db.prepare('INSERT INTO sessions (token, user_id, created_date, last_seen) VALUES (?, ?, ?, ?)').run(token, userId, timestamp, timestamp);
  return token;
}

function normalizeUserPatch(input) {
  const allowed = [
    'full_name', 'bio', 'skills', 'profile_image', 'location_district', 'location_lat',
    'location_lng', 'phone', 'hide_helped', 'hide_phone', 'notif_new_tasks',
    'notif_messages', 'notif_updates', 'is_pro', 'is_premium', 'boost_credits',
  ];
  const patch = {};
  for (const key of allowed) {
    if (key in input) patch[key] = input[key];
  }
  if ('skills' in patch && !Array.isArray(patch.skills)) patch.skills = [];
  return patch;
}

function persistUserPatch(userId, patch) {
  const next = { ...patch };
  if ('skills' in next) next.skills = JSON.stringify(next.skills);
  for (const key of ['hide_helped', 'hide_phone', 'notif_new_tasks', 'notif_messages', 'notif_updates', 'is_pro', 'is_premium']) {
    if (key in next) next[key] = next[key] ? 1 : 0;
  }
  const entries = Object.entries(next);
  if (entries.length) {
    db.prepare(`UPDATE users SET ${entries.map(([key]) => `${key} = ?`).join(', ')} WHERE id = ?`).run(...entries.map(([, value]) => value), userId);
  }
  return sanitizeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(userId));
}

function normalizeEntityPayload(name, input) {
  const config = entityConfig[name];
  const next = {};
  for (const field of config.writableFields) {
    if (field in input) next[field] = input[field];
  }
  for (const field of config.jsonFields) {
    if (field in next) next[field] = JSON.stringify(next[field] || []);
  }
  for (const field of config.booleanFields) {
    if (field in next) next[field] = next[field] ? 1 : 0;
  }
  return next;
}

function listEntities(name, url) {
  const config = entityConfig[name];
  const params = url.searchParams;
  const filters = [...params.entries()].filter(([key]) => !['sort', 'limit'].includes(key));
  const whereSql = filters.length ? `WHERE ${filters.map(([key]) => `${key} = ?`).join(' AND ')}` : '';

  let orderSql = '';
  const sort = params.get('sort');
  if (sort && /^[a-z_]+$/i.test(sort.replace(/^-/, ''))) {
    orderSql = `ORDER BY ${sort.replace(/^-/, '')} ${sort.startsWith('-') ? 'DESC' : 'ASC'}`;
  }

  const limit = Math.min(Number(params.get('limit') || '0') || 0, 500);
  const limitSql = limit ? `LIMIT ${limit}` : '';

  const rows = db.prepare(`SELECT * FROM ${config.table} ${whereSql} ${orderSql} ${limitSql}`).all(...filters.map(([, value]) => value));
  return rows.map((row) => hydrateEntityRow(config, row));
}

async function handleAuthRegister(req, res) {
  const body = await readJson(req);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const fullName = String(body.full_name || '').trim();

  if (!email || !password || !fullName) return sendJson(res, 400, { message: 'Bitte fülle alle Felder aus.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return sendJson(res, 400, { message: 'Bitte gib eine gültige E-Mail-Adresse ein.' });
  if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    return sendJson(res, 400, { message: 'Passwort erfüllt nicht die Mindestanforderungen.' });
  }
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) return sendJson(res, 409, { message: 'Diese E-Mail ist bereits registriert.' });

  const id = randomUUID();
  const timestamp = now();
  db.prepare(`
    INSERT INTO users (
      id, email, password_hash, full_name, bio, skills, profile_image, location_district,
      location_lat, location_lng, phone, hide_helped, hide_phone, notif_new_tasks,
      notif_messages, notif_updates, is_verified, is_pro, is_premium, boost_credits,
      consent_agb, consent_datenschutz, created_date
    ) VALUES (?, ?, ?, ?, '', '[]', '', '', NULL, NULL, '', 0, 0, 1, 1, 1, 0, 0, 0, 0, ?, ?, ?)
  `).run(id, email, hashPassword(password), fullName, timestamp, timestamp, timestamp);

  const token = issueSession(id);
  sendJson(res, 201, { token, user: sanitizeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(id)) });
}

async function handleAuthLogin(req, res) {
  const body = await readJson(req);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (!row || !verifyPassword(password, row.password_hash)) {
    return sendJson(res, 401, { message: 'E-Mail oder Passwort falsch.' });
  }

  sendJson(res, 200, { token: issueSession(row.id), user: sanitizeUser(row) });
}

async function handleAuthUpdateMe(req, res) {
  const user = requireAuth(req, res);
  if (!user) return;
  const body = await readJson(req);
  sendJson(res, 200, persistUserPatch(user.id, normalizeUserPatch(body)));
}

function handleAccountExport(req, res) {
  const user = requireAuth(req, res);
  if (!user) return;
  sendJson(res, 200, {
    user,
    tasks: db.prepare('SELECT * FROM tasks WHERE created_by = ? OR assigned_to = ? ORDER BY created_date DESC').all(user.email, user.email).map((row) => hydrateEntityRow(entityConfig.Task, row)),
    reviews: db.prepare('SELECT * FROM reviews WHERE reviewer_email = ? OR reviewed_email = ? ORDER BY created_date DESC').all(user.email, user.email).map((row) => hydrateEntityRow(entityConfig.Review, row)),
    messages: db.prepare('SELECT * FROM messages WHERE sender_email = ? OR receiver_email = ? ORDER BY created_date DESC').all(user.email, user.email).map((row) => hydrateEntityRow(entityConfig.ChatMessage, row)),
  });
}

function handleAccountDelete(req, res) {
  const user = requireAuth(req, res);
  if (!user) return;
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
  db.prepare('DELETE FROM messages WHERE sender_email = ? OR receiver_email = ?').run(user.email, user.email);
  db.prepare('DELETE FROM reviews WHERE reviewer_email = ? OR reviewed_email = ?').run(user.email, user.email);
  db.prepare('DELETE FROM tasks WHERE created_by = ? OR assigned_to = ?').run(user.email, user.email);
  db.prepare('DELETE FROM users WHERE id = ?').run(user.id);
  sendJson(res, 200, { success: true });
}

async function handleEntityCreate(req, res, name) {
  const user = requireAuth(req, res);
  if (!user) return;
  const config = entityConfig[name];
  const body = await readJson(req);
  const payload = normalizeEntityPayload(name, body);
  const timestamp = now();
  const basePayload = { id: randomUUID(), created_date: timestamp, updated_date: timestamp, ...payload };

  if (name === 'Task') {
    basePayload.created_by = user.email;
    basePayload.creator_name = user.full_name;
    basePayload.creator_phone = user.phone || '';
    basePayload.creator_hide_phone = user.hide_phone ? 1 : 0;
    basePayload.status = basePayload.status || 'offen';
  }

  const columns = Object.keys(basePayload);
  db.prepare(`INSERT INTO ${config.table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`).run(...Object.values(basePayload));
  sendJson(res, 201, hydrateEntityRow(config, db.prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(basePayload.id)));
}

async function handleEntityUpdate(req, res, name, id) {
  const user = requireAuth(req, res);
  if (!user) return;
  const config = entityConfig[name];
  const body = await readJson(req);
  const patch = { ...normalizeEntityPayload(name, body), updated_date: now() };
  const entries = Object.entries(patch);
  if (entries.length) {
    db.prepare(`UPDATE ${config.table} SET ${entries.map(([key]) => `${key} = ?`).join(', ')} WHERE id = ?`).run(...entries.map(([, value]) => value), id);
  }
  const row = db.prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id);
  if (!row) return sendJson(res, 404, { message: 'Nicht gefunden.' });
  sendJson(res, 200, hydrateEntityRow(config, row));
}

function handleEntityDelete(req, res, name, id) {
  const user = requireAuth(req, res);
  if (!user) return;
  db.prepare(`DELETE FROM ${entityConfig[name].table} WHERE id = ?`).run(id);
  sendJson(res, 200, { success: true });
}

const server = createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') return sendJson(res, 200, { ok: true });

    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const path = url.pathname;

    if (req.method === 'GET' && path === '/api/health') return sendJson(res, 200, { ok: true, db: DB_PATH });
    if (req.method === 'POST' && path === '/api/auth/register') return handleAuthRegister(req, res);
    if (req.method === 'POST' && path === '/api/auth/login') return handleAuthLogin(req, res);
    if (req.method === 'GET' && path === '/api/auth/me') {
      const user = requireAuth(req, res);
      if (user) sendJson(res, 200, user);
      return;
    }
    if (req.method === 'PATCH' && path === '/api/auth/me') return handleAuthUpdateMe(req, res);
    if (req.method === 'POST' && path === '/api/auth/logout') {
      const token = getSessionToken(req);
      if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
      return sendJson(res, 200, { success: true });
    }
    if (req.method === 'GET' && path === '/api/account/export') return handleAccountExport(req, res);
    if (req.method === 'DELETE' && path === '/api/account') return handleAccountDelete(req, res);

    const entityMatch = path.match(/^\/api\/entities\/([A-Za-z]+)(?:\/([^/]+))?$/);
    if (entityMatch) {
      const [, entityName, entityId] = entityMatch;
      if (!entityConfig[entityName]) return sendJson(res, 404, { message: 'Unbekannte Entity.' });
      if (req.method === 'GET' && !entityId) return sendJson(res, 200, listEntities(entityName, url));
      if (req.method === 'GET' && entityId) {
        const row = db.prepare(`SELECT * FROM ${entityConfig[entityName].table} WHERE id = ?`).get(entityId);
        return row ? sendJson(res, 200, hydrateEntityRow(entityConfig[entityName], row)) : sendJson(res, 404, { message: 'Nicht gefunden.' });
      }
      if (req.method === 'POST' && !entityId) return handleEntityCreate(req, res, entityName);
      if (req.method === 'PATCH' && entityId) return handleEntityUpdate(req, res, entityName, entityId);
      if (req.method === 'DELETE' && entityId) return handleEntityDelete(req, res, entityName, entityId);
    }

    sendJson(res, 404, { message: 'Route nicht gefunden.' });
  } catch (error) {
    sendJson(res, 500, { message: error.message || 'Serverfehler.' });
  }
});

server.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});

// ── HilfeNebenan Local Data Store ─────────────────────────────────────────────
// Uses localStorage for persistence (Demo/Prototype)

import { v4 as uuidv4 } from 'uuid';

function load(key) {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); }
  catch { return []; }
}
function loadObj(key, fallback = null) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}
function save(key, data) { localStorage.setItem(key, JSON.stringify(data)); }
function now() { return new Date().toISOString(); }

// ── Password Hashing (SHA-256 + Salt via Web Crypto API) ─────────────────────
async function generateSalt() {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const data = encoder.encode(salt + password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ── Session Configuration ────────────────────────────────────────────────────
const SESSION_KEY = 'hn_session';
const USERS_KEY   = 'hn_users';
const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

// ── Rate Limiting (in-memory, resets on page reload) ─────────────────────────
const loginAttempts = new Map();
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;

function checkRateLimit(email) {
  const key = email.toLowerCase();
  const record = loginAttempts.get(key);
  if (!record) return true;
  if (Date.now() - record.firstAttempt > LOGIN_LOCKOUT_MS) {
    loginAttempts.delete(key);
    return true;
  }
  return record.count < MAX_LOGIN_ATTEMPTS;
}

function recordLoginAttempt(email) {
  const key = email.toLowerCase();
  const record = loginAttempts.get(key);
  if (!record || Date.now() - record.firstAttempt > LOGIN_LOCKOUT_MS) {
    loginAttempts.set(key, { count: 1, firstAttempt: Date.now() });
  } else {
    record.count++;
  }
}

function clearLoginAttempts(email) {
  loginAttempts.delete(email.toLowerCase());
}

function sanitizeString(str, maxLength = 500) {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, maxLength);
}

function isValidSession(session) {
  if (!session || !session.userId || !session.loginTime) return false;
  const elapsed = Date.now() - new Date(session.loginTime).getTime();
  return elapsed < SESSION_MAX_AGE_MS;
}

const ALLOWED_PROFILE_FIELDS = [
  'bio', 'skills', 'profile_image', 'location_district',
  'location_lat', 'location_lng', 'phone',
];

// ── Auth ───────────────────────────────────────────────────────────────────────
export const auth = {
  me() {
    const session = loadObj(SESSION_KEY);
    if (!isValidSession(session)) {
      localStorage.removeItem(SESSION_KEY);
      return Promise.reject({ status: 401 });
    }
    const users = load(USERS_KEY);
    const user = users.find(u => u.id === session.userId);
    if (!user) return Promise.reject({ status: 401 });
    const { password_hash, password_salt, ...safeUser } = user;
    return Promise.resolve(safeUser);
  },
  async register({ email, password, full_name }) {
    const users = load(USERS_KEY);
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return Promise.reject({ message: 'Registrierung fehlgeschlagen. Bitte versuche es erneut oder melde dich an.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Promise.reject({ message: 'Bitte gib eine gültige E-Mail-Adresse ein.' });
    }
    const cleanName = sanitizeString(full_name, 100);
    if (!cleanName) {
      return Promise.reject({ message: 'Bitte gib einen gültigen Namen ein.' });
    }
    if (password.length < 8 || password.length > 128 || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
      return Promise.reject({ message: 'Passwort erfüllt nicht die Mindestanforderungen.' });
    }
    const salt = await generateSalt();
    const hash = await hashPassword(password, salt);
    const user = {
      id: uuidv4(),
      email: email.toLowerCase().trim().slice(0, 254),
      password_hash: hash,
      password_salt: salt,
      full_name: cleanName,
      bio: '',
      skills: [],
      profile_image: '',
      location_district: '',
      location_lat: null,
      location_lng: null,
      phone: '',
      is_verified: false,
      is_pro: false,
      is_premium: false,
      boost_credits: 0,
      consent_agb: now(),
      consent_datenschutz: now(),
      created_date: now(),
    };
    users.push(user);
    save(USERS_KEY, users);
    save(SESSION_KEY, { userId: user.id, loginTime: now() });
    const { password_hash: _h, password_salt: _s, ...safeUser } = user;
    return Promise.resolve(safeUser);
  },
  async login({ email, password }) {
    if (!checkRateLimit(email)) {
      return Promise.reject({ message: 'Zu viele Anmeldeversuche. Bitte warte 15 Minuten.' });
    }
    const users = load(USERS_KEY);
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      recordLoginAttempt(email);
      return Promise.reject({ message: 'E-Mail oder Passwort falsch.' });
    }
    let passwordMatch = false;
    if (user.password_hash && user.password_salt) {
      const hash = await hashPassword(password, user.password_salt);
      passwordMatch = hash === user.password_hash;
    } else if (user.password) {
      passwordMatch = user.password === password;
      if (passwordMatch) {
        const salt = await generateSalt();
        const hash = await hashPassword(password, salt);
        const idx = users.findIndex(u => u.id === user.id);
        users[idx].password_hash = hash;
        users[idx].password_salt = salt;
        delete users[idx].password;
        save(USERS_KEY, users);
      }
    }
    if (!passwordMatch) {
      recordLoginAttempt(email);
      return Promise.reject({ message: 'E-Mail oder Passwort falsch.' });
    }
    clearLoginAttempts(email);
    save(SESSION_KEY, { userId: user.id, loginTime: now() });
    const { password_hash: _h, password_salt: _s, password: _p, ...safeUser } = user;
    return Promise.resolve(safeUser);
  },
  updateMe(data) {
    const session = loadObj(SESSION_KEY);
    if (!isValidSession(session)) return Promise.reject({ status: 401 });
    const users = load(USERS_KEY);
    const idx = users.findIndex(u => u.id === session.userId);
    if (idx === -1) return Promise.reject({ status: 401 });
    const safeData = {};
    for (const key of ALLOWED_PROFILE_FIELDS) {
      if (key in data) {
        if (typeof data[key] === 'string') {
          safeData[key] = sanitizeString(data[key], key === 'bio' ? 1000 : 200);
        } else if (key === 'skills' && Array.isArray(data[key])) {
          safeData[key] = data[key].filter(s => typeof s === 'string').map(s => sanitizeString(s, 100)).slice(0, 20);
        } else if ((key === 'location_lat' || key === 'location_lng') && (typeof data[key] === 'number' || data[key] === null)) {
          safeData[key] = data[key];
        }
      }
    }
    users[idx] = { ...users[idx], ...safeData };
    save(USERS_KEY, users);
    const { password_hash: _h, password_salt: _s, password: _p, ...safeUser } = users[idx];
    return Promise.resolve(safeUser);
  },
  logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = '/';
  },
  isLoggedIn() {
    const session = loadObj(SESSION_KEY);
    return isValidSession(session);
  },
};

// ── Helper: get current user ID from session ────────────────────────────────
function getCurrentUserId() {
  const session = loadObj(SESSION_KEY);
  if (!isValidSession(session)) return null;
  return session.userId;
}

function getCurrentUserEmail() {
  const userId = getCurrentUserId();
  if (!userId) return null;
  const users = load(USERS_KEY);
  const user = users.find(u => u.id === userId);
  return user?.email || null;
}

// ── Generic entity factory ────────────────────────────────────────────────────
function makeEntity(storageKey) {
  return {
    filter(conditions = {}, sortField, limit) {
      let items = load(storageKey);
      for (const [key, val] of Object.entries(conditions)) {
        items = items.filter(i => i[key] === val);
      }
      if (sortField) {
        const desc = sortField.startsWith('-');
        const field = desc ? sortField.slice(1) : sortField;
        items.sort((a, b) => {
          if (a[field] < b[field]) return desc ? 1 : -1;
          if (a[field] > b[field]) return desc ? -1 : 1;
          return 0;
        });
      }
      if (limit) items = items.slice(0, limit);
      return Promise.resolve(items);
    },
    get(id) {
      const items = load(storageKey);
      return Promise.resolve(items.find(i => i.id === id) || null);
    },
    create(data) {
      const items = load(storageKey);
      const userEmail = getCurrentUserEmail();
      if (!userEmail) return Promise.reject(new Error('Nicht eingeloggt'));
      const newItem = {
        id: uuidv4(),
        created_date: now(),
        updated_date: now(),
        created_by: userEmail,
        ...data,
      };
      items.push(newItem);
      save(storageKey, items);
      return Promise.resolve(newItem);
    },
    update(id, data) {
      const items = load(storageKey);
      const idx = items.findIndex(i => i.id === id);
      if (idx === -1) return Promise.reject(new Error('Not found'));
      const userEmail = getCurrentUserEmail();
      if (!userEmail) return Promise.reject(new Error('Nicht eingeloggt'));
      const item = items[idx];
      const isOwner = item.created_by === userEmail;
      const isAssigned = item.assigned_to === userEmail;
      if (!isOwner && !isAssigned) {
        return Promise.reject(new Error('Keine Berechtigung'));
      }
      items[idx] = { ...items[idx], ...data, updated_date: now() };
      save(storageKey, items);
      return Promise.resolve(items[idx]);
    },
    delete(id) {
      const items = load(storageKey);
      const item = items.find(i => i.id === id);
      if (!item) return Promise.reject(new Error('Not found'));
      const userEmail = getCurrentUserEmail();
      if (!userEmail || item.created_by !== userEmail) {
        return Promise.reject(new Error('Keine Berechtigung'));
      }
      save(storageKey, items.filter(i => i.id !== id));
      return Promise.resolve({ success: true });
    },
  };
}

export const entities = {
  Task: makeEntity('hn_tasks'),
  Review: makeEntity('hn_reviews'),
  ChatMessage: makeEntity('hn_messages'),
};

// ── File upload (base64 – demo only) ──────────────────────────────────────────
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const integrations = {
  Core: {
    UploadFile({ file }) {
      if (file.size > MAX_FILE_SIZE) {
        return Promise.reject(new Error('Datei zu groß. Max. 5 MB erlaubt.'));
      }
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return Promise.reject(new Error('Nur JPEG, PNG, WebP und GIF Dateien sind erlaubt.'));
      }
      const ext = file.name?.split('.').pop()?.toLowerCase();
      const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
      if (ext && !allowedExtensions.includes(ext)) {
        return Promise.reject(new Error('Ungültige Dateiendung.'));
      }
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve({ file_url: e.target.result });
        reader.readAsDataURL(file);
      });
    },
  },
};

// ── Location helpers ───────────────────────────────────────────────────────────
export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

export function requestLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject('Geolocation nicht unterstützt');
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      err => reject(err.message)
    );
  });
}

// ── Monetization ──────────────────────────────────────────────────────────────
export const pricing = {
  BOOST_PRICE_EUR: 1.99,
  PRO_PRICE_EUR: 4.99,
  PREMIUM_PRICE_EUR: 9.99,
  COMMISSION_PCT: 5,
};

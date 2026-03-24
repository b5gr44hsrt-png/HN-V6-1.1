// ── HilfeNebenan Local Data Store ─────────────────────────────────────────────
// Uses localStorage for persistence (Demo/Prototype)
// ⚠️ PRODUCTION TODO: Replace with real backend API + PostgreSQL + bcrypt hashing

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

// ── Auth ───────────────────────────────────────────────────────────────────────
const SESSION_KEY = 'hn_session';
const USERS_KEY   = 'hn_users';

export const auth = {
  me() {
    const session = loadObj(SESSION_KEY);
    if (!session) return Promise.reject({ status: 401 });
    const users = load(USERS_KEY);
    const user = users.find(u => u.id === session.userId);
    if (!user) return Promise.reject({ status: 401 });
    return Promise.resolve(user);
  },
  register({ email, password, full_name }) {
    const users = load(USERS_KEY);
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return Promise.reject({ message: 'Diese E-Mail ist bereits registriert.' });
    }
    // Validate email format
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Promise.reject({ message: 'Bitte gib eine gültige E-Mail-Adresse ein.' });
    }
    // Password strength check (mirrors frontend)
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
      return Promise.reject({ message: 'Passwort erfüllt nicht die Mindestanforderungen.' });
    }
    const user = {
      id: uuidv4(),
      email: email.toLowerCase().trim(),
      // ⚠️ PRODUCTION: Hash with bcrypt/argon2 server-side — NEVER store plaintext!
      password,
      full_name: full_name.trim(),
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
      consent_agb: now(),        // DSGVO: record when user accepted AGB
      consent_datenschutz: now(),
      created_date: now(),
    };
    users.push(user);
    save(USERS_KEY, users);
    save(SESSION_KEY, { userId: user.id });
    return Promise.resolve(user);
  },
  login({ email, password }) {
    const users = load(USERS_KEY);
    const user = users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!user) return Promise.reject({ message: 'E-Mail oder Passwort falsch.' });
    save(SESSION_KEY, { userId: user.id, loginTime: now() });
    return Promise.resolve(user);
  },
  updateMe(data) {
    const session = loadObj(SESSION_KEY);
    if (!session) return Promise.reject({ status: 401 });
    const users = load(USERS_KEY);
    const idx = users.findIndex(u => u.id === session.userId);
    if (idx === -1) return Promise.reject({ status: 401 });
    users[idx] = { ...users[idx], ...data };
    save(USERS_KEY, users);
    return Promise.resolve(users[idx]);
  },
  logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = '/';
  },
  isLoggedIn() {
    return !!loadObj(SESSION_KEY);
  },
};

// ── Generic entity factory ─────────────────────────────────────────────────────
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
      const session = loadObj(SESSION_KEY);
      const users = load(USERS_KEY);
      const user = session ? users.find(u => u.id === session.userId) : null;
      const newItem = {
        id: uuidv4(),
        created_date: now(),
        updated_date: now(),
        created_by: user?.email || 'anonymous',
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
      items[idx] = { ...items[idx], ...data, updated_date: now() };
      save(storageKey, items);
      return Promise.resolve(items[idx]);
    },
    delete(id) {
      save(storageKey, load(storageKey).filter(i => i.id !== id));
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
// PRODUCTION TODO: Upload to S3/Cloudinary with virus scan
export const integrations = {
  Core: {
    UploadFile({ file }) {
      // Limit file size to 5MB in demo
      if (file.size > 5 * 1024 * 1024) {
        return Promise.reject(new Error('Datei zu groß. Max. 5 MB erlaubt.'));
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

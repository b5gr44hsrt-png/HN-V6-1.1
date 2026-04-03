const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/$/, '');
const SESSION_TOKEN_KEY = 'hn_api_token';
const LEGACY_USERS_KEY = 'hn_users';

function getSessionToken() {
  return localStorage.getItem(SESSION_TOKEN_KEY);
}

function setSessionToken(token) {
  if (token) localStorage.setItem(SESSION_TOKEN_KEY, token);
}

function clearSessionToken() {
  localStorage.removeItem(SESSION_TOKEN_KEY);
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function safeParseResponse(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function loadLegacyUsers() {
  try {
    const raw = JSON.parse(localStorage.getItem(LEGACY_USERS_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function toRequestError(response, data) {
  if (data && typeof data === 'object' && 'message' in data) return data;
  if (typeof data === 'string' && data.trim()) {
    return { status: response.status, message: data.trim() };
  }

  if (response.status === 0) {
    return { status: 0, message: 'Die API ist derzeit nicht erreichbar.' };
  }

  return {
    status: response.status,
    message: `Request fehlgeschlagen (${response.status}).`,
  };
}

async function api(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (auth) {
    const token = getSessionToken();
    if (!token) throw { status: 401, message: 'Nicht angemeldet.' };
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw { status: 0, message: 'Die API ist derzeit nicht erreichbar.' };
  }

  const text = await response.text();
  const data = safeParseResponse(text);

  if (response.status === 401) {
    clearSessionToken();
  }

  if (!response.ok) {
    throw toRequestError(response, data);
  }

  return data;
}

function buildLegacyUserPatch(legacyUser) {
  const patch = {
    bio: legacyUser.bio || '',
    skills: Array.isArray(legacyUser.skills) ? legacyUser.skills : [],
    profile_image: legacyUser.profile_image || '',
    location_district: legacyUser.location_district || '',
    location_lat: legacyUser.location_lat ?? null,
    location_lng: legacyUser.location_lng ?? null,
    phone: legacyUser.phone || '',
    hide_helped: Boolean(legacyUser.hide_helped),
    hide_phone: Boolean(legacyUser.hide_phone),
    notif_new_tasks: legacyUser.notif_new_tasks ?? true,
    notif_messages: legacyUser.notif_messages ?? true,
    notif_updates: legacyUser.notif_updates ?? true,
    is_verified: Boolean(legacyUser.is_verified),
    is_pro: Boolean(legacyUser.is_pro),
    is_premium: Boolean(legacyUser.is_premium),
    boost_credits: Number.isFinite(Number(legacyUser.boost_credits)) ? Number(legacyUser.boost_credits) : 0,
  };

  return Object.fromEntries(
    Object.entries(patch).filter(([, value]) => value !== undefined)
  );
}

async function tryLegacyLoginMigration(creds) {
  const legacyUser = loadLegacyUsers().find(
    (user) =>
      normalizeEmail(user.email) === normalizeEmail(creds.email) &&
      user.password === creds.password
  );

  if (!legacyUser) return null;

  let result;
  try {
    result = await api('/auth/register', {
      method: 'POST',
      body: {
        email: normalizeEmail(legacyUser.email),
        password: creds.password,
        full_name: String(legacyUser.full_name || legacyUser.email || 'Nutzer').trim(),
      },
    });
  } catch (error) {
    if (error?.status === 409) return null;
    throw error;
  }

  setSessionToken(result.token);

  const patch = buildLegacyUserPatch(legacyUser);
  if (!Object.keys(patch).length) return result.user;

  return api('/auth/me', { method: 'PATCH', body: patch, auth: true });
}

export const auth = {
  async me() {
    return api('/auth/me', { auth: true });
  },
  async register(data) {
    const result = await api('/auth/register', {
      method: 'POST',
      body: {
        ...data,
        email: normalizeEmail(data.email),
      },
    });
    setSessionToken(result.token);
    return result.user;
  },
  async login(creds) {
    const normalizedCreds = {
      ...creds,
      email: normalizeEmail(creds.email),
    };

    try {
      const result = await api('/auth/login', { method: 'POST', body: normalizedCreds });
      setSessionToken(result.token);
      return result.user;
    } catch (error) {
      if (error?.status === 401) {
        const migratedUser = await tryLegacyLoginMigration(normalizedCreds);
        if (migratedUser) return migratedUser;
      }
      throw error;
    }
  },
  async updateMe(data) {
    return api('/auth/me', { method: 'PATCH', body: data, auth: true });
  },
  async exportData() {
    return api('/account/export', { auth: true });
  },
  async deleteAccount() {
    return api('/account', { method: 'DELETE', auth: true });
  },
  async logout() {
    try {
      await api('/auth/logout', { method: 'POST', auth: true });
    } catch {
      // Clear local state even if the API is currently unavailable.
    }
    clearSessionToken();
    window.location.href = '/';
  },
  isLoggedIn() {
    return !!getSessionToken();
  },
};

function makeEntity(entityName) {
  return {
    filter(conditions = {}, sortField, limit) {
      const params = new URLSearchParams();
      Object.entries(conditions).forEach(([key, value]) => {
        if (value !== undefined && value !== null) params.set(key, String(value));
      });
      if (sortField) params.set('sort', sortField);
      if (limit) params.set('limit', String(limit));
      const query = params.toString();
      return api(`/entities/${entityName}${query ? `?${query}` : ''}`);
    },
    get(id) {
      return api(`/entities/${entityName}/${id}`);
    },
    create(data) {
      return api(`/entities/${entityName}`, { method: 'POST', body: data, auth: true });
    },
    update(id, data) {
      return api(`/entities/${entityName}/${id}`, { method: 'PATCH', body: data, auth: true });
    },
    delete(id) {
      return api(`/entities/${entityName}/${id}`, { method: 'DELETE', auth: true });
    },
  };
}

export const entities = {
  Task: makeEntity('Task'),
  Review: makeEntity('Review'),
  ChatMessage: makeEntity('ChatMessage'),
};

export const integrations = {
  Core: {
    UploadFile({ file }) {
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

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function requestLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject('Geolocation nicht unterstützt');
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err.message)
    );
  });
}

export const pricing = {
  BOOST_PRICE_EUR: 1.99,
  PRO_PRICE_EUR: 4.99,
  PREMIUM_PRICE_EUR: 9.99,
  COMMISSION_PCT: 5,
};

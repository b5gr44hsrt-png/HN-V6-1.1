import { first, run, nowIso } from './db.js';
import { HttpError } from './json.js';

export function safeJsonParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function parseCookies(request) {
  const cookieHeader = request.headers.get('cookie') || '';
  const cookies = {};

  for (const chunk of cookieHeader.split(';')) {
    const trimmed = chunk.trim();
    if (!trimmed) continue;
    const separator = trimmed.indexOf('=');
    if (separator === -1) continue;
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim();
    cookies[key] = decodeURIComponent(value);
  }

  return cookies;
}

export function getSessionToken(request) {
  const bearer = request.headers.get('authorization') || '';
  if (bearer.startsWith('Bearer ')) {
    return bearer.slice(7);
  }

  return parseCookies(request).hn_session || null;
}

export function sanitizeUserRow(row) {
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

export async function requireSession(request, env) {
  const token = getSessionToken(request);
  if (!token) {
    throw new HttpError('Nicht angemeldet.', 401);
  }

  const row = await first(
    env,
    `
      SELECT u.*
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token = ?
    `,
    token
  );

  if (!row) {
    throw new HttpError('Nicht angemeldet.', 401);
  }

  await run(env, 'UPDATE sessions SET last_seen = ? WHERE token = ?', nowIso(), token);
  return sanitizeUserRow(row);
}

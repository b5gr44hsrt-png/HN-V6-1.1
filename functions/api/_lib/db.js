import { HttpError } from './json.js';

export function nowIso() {
  return new Date().toISOString();
}

export function requireDb(env) {
  if (!env?.DB) {
    throw new HttpError('D1 binding "DB" fehlt.', 500);
  }

  return env.DB;
}

export async function first(env, sql, ...params) {
  const db = requireDb(env);
  return db.prepare(sql).bind(...params).first();
}

export async function all(env, sql, ...params) {
  const db = requireDb(env);
  const result = await db.prepare(sql).bind(...params).all();
  return result.results || [];
}

export async function run(env, sql, ...params) {
  const db = requireDb(env);
  return db.prepare(sql).bind(...params).run();
}

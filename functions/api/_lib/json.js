export class HttpError extends Error {
  constructor(message, status = 400, extra = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.extra = extra;
  }
}

export function json(payload, init = {}) {
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(payload), { ...init, headers });
}

export function jsonError(status, message, extra = {}) {
  return json({ message, ...extra }, { status });
}

export async function readJson(request) {
  const text = await request.text();
  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError('Invalid JSON', 400);
  }
}

export function handleError(error) {
  if (error instanceof HttpError) {
    return jsonError(error.status, error.message, error.extra);
  }

  return jsonError(500, error?.message || 'Serverfehler.');
}

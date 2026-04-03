import { first } from './_lib/db.js';
import { handleError, json, jsonError } from './_lib/json.js';

function buildAllowedHeader() {
  return {
    Allow: 'GET, POST, PATCH, DELETE, OPTIONS',
  };
}

export async function onRequest(context) {
  const { request, env } = context;

  try {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: buildAllowedHeader(),
      });
    }

    const url = new URL(request.url);
    const apiPath = url.pathname.replace(/^\/api\/?/, '');

    if ((request.method === 'GET' || request.method === 'HEAD') && (apiPath === '' || apiPath === 'health')) {
      const probe = await first(env, 'SELECT 1 AS ok');

      return json({
        ok: true,
        runtime: 'cloudflare-pages-functions',
        d1: probe?.ok === 1,
        databaseBinding: 'DB',
        time: new Date().toISOString(),
      });
    }

    return jsonError(
      501,
      'Cloudflare API scaffold vorhanden, aber diese Route ist noch nicht auf D1 portiert.',
      {
        method: request.method,
        path: `/api/${apiPath}`,
      }
    );
  } catch (error) {
    return handleError(error);
  }
}

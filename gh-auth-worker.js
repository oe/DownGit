// Cloudflare Worker for /gh-auth token exchange
// Recommended: store CLIENT_ID / CLIENT_SECRET in Worker Secrets (env) rather than hardcoding.

const ALLOWED_ORIGINS = new Set([
  'https://downgit.evecalm.com'
]);

const APP_KEYS = {
  downGit: {
    client_id: 'YOUR GITHUB APP ID',
    client_secret: 'YOUR GITHUB APP SECRET'
  }
};

addEventListener('fetch', (event) => {
  event.respondWith(handleRequest(event.request));
});

function jsonResponse(payload, status = 200, origin = '') {
  const headers = {
    'content-type': 'application/json;charset=UTF-8'
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers['access-control-allow-origin'] = origin;
    headers['vary'] = 'Origin';
  }
  return new Response(JSON.stringify(payload), { status, headers });
}

/**
 * Respond to the request
 * @param {Request} request
 */
async function handleRequest(request) {
  const origin = request.headers.get('Origin') || '';

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'access-control-allow-origin': ALLOWED_ORIGINS.has(origin) ? origin : 'https://downgit.evecalm.com',
        'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': 'Content-Type',
        'vary': 'Origin'
      }
    });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ code: 405, message: 'method not allowed' }, 405, origin);
  }

  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return jsonResponse({ code: 403, message: 'origin not allowed' }, 403);
  }

  let params = null;
  try {
    params = await request.json();
  } catch (e) {}

  if (!params || !APP_KEYS[params.appName] || !params.code) {
    return jsonResponse({ code: 1, message: 'invalid request or github app not found' }, 400, origin);
  }

  const body = Object.assign({}, APP_KEYS[params.appName], {
    code: params.code
  });
  if (params.redirect_uri) body.redirect_uri = params.redirect_uri;
  if (params.state) body.state = params.state;

  const result = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body)
  }).then((res) => res.json());

  return jsonResponse(result, 200, origin);
}

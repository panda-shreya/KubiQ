/**
 * vercel.js — Vercel service entrypoint for `api`
 *
 * A plain Node `http` server (no framework wrapper) that delegates every
 * endpoint to the ROUTES table in ./routes.js. Vercel's Node server runtime
 * captures the first `http.Server#listen()` call and dispatches requests to it,
 * so this works the same way locally (`node src/vercel.js`) and on Vercel.
 *
 * Routes are served at both `/v1/*` and `/api/v1/*` because Vercel forwards the
 * original public path (`/api/v1/...`) to the service.
 */

import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { ROUTES } from './routes.js';

const MAX_BODY_BYTES = 1_000_000;

const CORS_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'content-type',
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    ...CORS_HEADERS,
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
  });
  res.end(body);
}

function sendError(res, statusCode, requestId, code, message, details) {
  const error = { code, message, requestId };
  if (Array.isArray(details) && details.length > 0) {
    error.details = details;
  }
  sendJson(res, statusCode, { error });
}

function normalizeRoutePath(pathname) {
  if (pathname === '/api' || pathname === '/api/') return '/';
  if (pathname.startsWith('/api/v1')) return pathname.replace(/^\/api/, '');
  return pathname;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    if (req.method === 'GET' || req.method === 'HEAD') {
      resolve({});
      return;
    }

    let size = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Payload too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf-8');
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body.'));
      }
    });

    req.on('error', () => reject(new Error('Failed to read request body.')));
  });
}

async function handleRequest(req, res) {
  const requestId = req.headers['x-vercel-id'] || randomUUID();

  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS_HEADERS);
    res.end();
    return;
  }

  const url = new URL(req.url || '/', 'http://localhost');
  const routePath = normalizeRoutePath(url.pathname);

  const route = ROUTES.find((r) => r.method === req.method && r.path === routePath);
  if (!route) {
    sendError(res, 404, requestId, 'NOT_FOUND', 'Route not found.');
    return;
  }

  let body = {};
  if (req.method === 'POST') {
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendError(res, 400, requestId, 'BAD_REQUEST', err.message);
      return;
    }
  }

  let sent = false;
  const ctx = {
    url,
    requestId,
    sendJson: (code, payload) => {
      if (sent) return;
      sent = true;
      sendJson(res, code, payload);
    },
    sendError: (code, errCode, message, details) => {
      if (sent) return;
      sent = true;
      sendError(res, code, requestId, errCode, message, details);
    },
  };

  try {
    await route.handler(body, ctx);
  } catch (err) {
    console.error('[api]', err);
    ctx.sendError(
      500,
      'INTERNAL_ERROR',
      err instanceof Error ? err.message : 'Unexpected server error.',
    );
    return;
  }

  if (!sent) {
    ctx.sendError(500, 'INTERNAL_ERROR', 'Handler returned no response.');
  }
}

const server = createServer((req, res) => {
  handleRequest(req, res).catch((err) => {
    console.error('[api]', err);
    if (!res.headersSent) {
      sendError(res, 500, randomUUID(), 'INTERNAL_ERROR', 'Unexpected server error.');
    } else {
      res.end();
    }
  });
});

const port = Number(process.env.PORT ?? process.env.API_PORT ?? 3000);
server.listen(port, '0.0.0.0');

export default server;

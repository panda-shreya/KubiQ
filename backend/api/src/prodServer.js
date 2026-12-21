/**
 * prodServer.js — Unified production server for Render (and Docker deployments)
 *
 * Serves both the built Vite frontend (`frontend/dist`) and the backend API
 * (`ROUTES` from `./routes.js`) from a single Node.js HTTP server on `PORT`.
 *
 * - Requests to `/api/*` or `/v1/*` are dispatched to the API route table.
 * - All other `GET`/`HEAD` requests serve static assets from `frontend/dist`,
 *   falling back to `frontend/dist/index.html` for client-side SPA routes.
 */

import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROUTES } from './routes.js';

const moduleDir = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(moduleDir, '..', '..', '..', 'frontend', 'dist');
const indexHtmlPath = resolve(distDir, 'index.html');

const PORT = Number(process.env.PORT ?? 10000);
const HOST = '0.0.0.0';
const MAX_BODY_BYTES = 1_000_000;

const CORS_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'content-type',
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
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

function isApiPath(pathname) {
  return (
    pathname === '/api' ||
    pathname === '/api/' ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/v1/')
  );
}

function normalizeApiPath(pathname) {
  if (pathname === '/api' || pathname === '/api/') {
    return '/';
  }
  if (pathname === '/api/nxn-solve') {
    return '/v1/cube/solve';
  }
  if (pathname.startsWith('/api/v1')) {
    return pathname.replace(/^\/api/, '');
  }
  return pathname;
}

function readJsonBody(req) {
  return new Promise((resolveBody, rejectBody) => {
    if (req.method === 'GET' || req.method === 'HEAD') {
      resolveBody({});
      return;
    }

    let size = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        rejectBody(new Error('Payload too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolveBody({});
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf-8');
      if (!raw.trim()) {
        resolveBody({});
        return;
      }
      try {
        resolveBody(JSON.parse(raw));
      } catch {
        rejectBody(new Error('Invalid JSON body.'));
      }
    });

    req.on('error', () => rejectBody(new Error('Failed to read request body.')));
  });
}

async function handleApiRequest(req, res, url) {
  const requestId = randomUUID();

  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS_HEADERS);
    res.end();
    return;
  }

  const routePath = normalizeApiPath(url.pathname);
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

function serveStaticFile(req, res, filePath, cacheControl) {
  const ext = extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const data = readFileSync(filePath);
  res.writeHead(200, {
    'content-type': contentType,
    'content-length': data.length,
    'cache-control': cacheControl,
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  res.end(data);
}

function handleStaticRequest(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendError(res, 405, randomUUID(), 'METHOD_NOT_ALLOWED', 'Method not allowed.');
    return;
  }

  if (!existsSync(indexHtmlPath)) {
    sendError(
      res,
      503,
      randomUUID(),
      'FRONTEND_NOT_BUILT',
      'Frontend build output (frontend/dist/index.html) not found.',
    );
    return;
  }

  let decodedPath = '/';
  try {
    decodedPath = decodeURIComponent(url.pathname);
  } catch {
    decodedPath = '/';
  }

  const relativePath = decodedPath.replace(/^\/+/, '');
  const candidate = resolve(distDir, relativePath);

  if (
    relativePath &&
    candidate.startsWith(distDir + sep) &&
    existsSync(candidate) &&
    statSync(candidate).isFile()
  ) {
    const cacheControl = relativePath.startsWith('assets/')
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=3600';
    serveStaticFile(req, res, candidate, cacheControl);
    return;
  }

  serveStaticFile(req, res, indexHtmlPath, 'no-cache');
}

const server = createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');

  if (isApiPath(url.pathname)) {
    handleApiRequest(req, res, url).catch((err) => {
      console.error('[api]', err);
      if (!res.headersSent) {
        sendError(res, 500, randomUUID(), 'INTERNAL_ERROR', 'Unexpected server error.');
      } else {
        res.end();
      }
    });
    return;
  }

  try {
    handleStaticRequest(req, res, url);
  } catch (err) {
    console.error('[static]', err);
    if (!res.headersSent) {
      sendError(res, 500, randomUUID(), 'INTERNAL_ERROR', 'Failed to serve static asset.');
    } else {
      res.end();
    }
  }
});

server.listen(PORT, HOST, () => {
  console.log(`KUBIQ production server listening on http://${HOST}:${PORT}`);
});

export default server;

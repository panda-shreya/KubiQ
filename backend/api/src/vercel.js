/**
 * vercel.js — Vercel Node.js service entrypoint for `api`
 *
 * Uses the Web Standard fetch handler interface so Vercel Services can invoke
 * this service directly while delegating all endpoint logic to the existing
 * ROUTES table in ./routes.js.
 */

import { randomUUID } from 'node:crypto';
import { ROUTES } from './routes.js';

const MAX_BODY_BYTES = 1_000_000;

const CORS_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'content-type',
};

function jsonResponse(statusCode, payload) {
  return new Response(JSON.stringify(payload), {
    status: statusCode,
    headers: {
      ...CORS_HEADERS,
      'content-type': 'application/json; charset=utf-8',
    },
  });
}

function errorResponse(statusCode, requestId, code, message, details) {
  const error = { code, message, requestId };
  if (Array.isArray(details) && details.length > 0) {
    error.details = details;
  }
  return jsonResponse(statusCode, { error });
}

function normalizeRoutePath(pathname) {
  if (pathname === '/api' || pathname === '/api/') {
    return '/';
  }
  if (pathname.startsWith('/api/v1')) {
    return pathname.replace(/^\/api/, '');
  }
  return pathname;
}

async function readJsonBody(request) {
  if (request.method === 'GET' || request.method === 'HEAD') {
    return {};
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader && Number(contentLengthHeader) > MAX_BODY_BYTES) {
    throw new Error('Payload too large.');
  }

  const raw = await request.text();
  if (!raw) {
    return {};
  }
  if (Buffer.byteLength(raw, 'utf-8') > MAX_BODY_BYTES) {
    throw new Error('Payload too large.');
  }

  try {
    return JSON.parse(raw);
  } catch {
    throw new Error('Invalid JSON body.');
  }
}

export default {
  async fetch(request) {
    const requestId = request.headers.get('x-vercel-id') || randomUUID();

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url, 'http://localhost');
    const routePath = normalizeRoutePath(url.pathname);

    const route = ROUTES.find(
      (r) => r.method === request.method && r.path === routePath,
    );

    if (!route) {
      return errorResponse(404, requestId, 'NOT_FOUND', 'Route not found.');
    }

    let body = {};
    if (request.method === 'POST') {
      try {
        body = await readJsonBody(request);
      } catch (err) {
        return errorResponse(
          400,
          requestId,
          'BAD_REQUEST',
          err instanceof Error ? err.message : 'Invalid request body.',
        );
      }
    }

    let response = null;
    const ctx = {
      url,
      requestId,
      sendJson: (code, payload) => {
        response = jsonResponse(code, payload);
      },
      sendError: (code, errCode, message, details) => {
        response = errorResponse(code, requestId, errCode, message, details);
      },
    };

    try {
      await route.handler(body, ctx);
    } catch (err) {
      console.error('[api]', err);
      return errorResponse(
        500,
        requestId,
        'INTERNAL_ERROR',
        err instanceof Error ? err.message : 'Unexpected server error.',
      );
    }

    return response ?? errorResponse(500, requestId, 'INTERNAL_ERROR', 'Handler returned no response.');
  },
};

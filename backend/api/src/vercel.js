/**
 * vercel.js — Vercel Fastify service entrypoint for `api`
 *
 * Vercel auto-detects `backend/api` as a Fastify service because `fastify` is
 * listed in `backend/api/package.json`. This entrypoint boots a genuine Fastify
 * server calling `fastify.listen(...)` while delegating all endpoint logic to
 * the existing ROUTES table in ./routes.js (no Prisma/DB dependency).
 */

import { randomUUID } from 'node:crypto';
import Fastify from 'fastify';
import { ROUTES } from './routes.js';

const MAX_BODY_BYTES = 1_000_000;

const CORS_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'content-type',
};

const fastify = Fastify({
  logger: false,
  bodyLimit: MAX_BODY_BYTES,
});

function buildErrorPayload(requestId, code, message, details) {
  const error = { code, message, requestId };
  if (Array.isArray(details) && details.length > 0) {
    error.details = details;
  }
  return { error };
}

// Match server.js: empty JSON bodies become `{}`, invalid JSON produces 400.
fastify.addContentTypeParser('application/json', { parseAs: 'string' }, (_request, raw, done) => {
  if (!raw || raw.trim() === '') {
    done(null, {});
    return;
  }
  try {
    done(null, JSON.parse(raw));
  } catch {
    const err = new Error('Invalid JSON body.');
    err.statusCode = 400;
    done(err);
  }
});

fastify.addHook('onSend', async (_request, reply, payload) => {
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    reply.header(key, value);
  }
  return payload;
});

fastify.options('/*', async (_request, reply) => {
  return reply.code(204).send();
});

function registerRoute(method, path, handler) {
  fastify.route({
    method,
    url: path,
    handler: async (request, reply) => {
      const requestId = request.headers['x-vercel-id'] || randomUUID();
      const url = new URL(request.url, 'http://localhost');
      const body = request.method === 'POST' ? (request.body ?? {}) : {};

      let sent = false;
      const ctx = {
        url,
        requestId,
        sendJson: (code, payload) => {
          if (sent) return;
          sent = true;
          reply.code(code).type('application/json; charset=utf-8').send(payload);
        },
        sendError: (code, errCode, message, details) => {
          if (sent) return;
          sent = true;
          reply
            .code(code)
            .type('application/json; charset=utf-8')
            .send(buildErrorPayload(requestId, errCode, message, details));
        },
      };

      try {
        await handler(body, ctx);
      } catch (err) {
        console.error('[api]', err);
        if (!sent) {
          sent = true;
          reply
            .code(500)
            .type('application/json; charset=utf-8')
            .send(
              buildErrorPayload(
                requestId,
                'INTERNAL_ERROR',
                err instanceof Error ? err.message : 'Unexpected server error.',
              ),
            );
        }
        return reply;
      }

      if (!sent) {
        sent = true;
        reply
          .code(500)
          .type('application/json; charset=utf-8')
          .send(buildErrorPayload(requestId, 'INTERNAL_ERROR', 'Handler returned no response.'));
      }

      return reply;
    },
  });
}

for (const route of ROUTES) {
  if (route.path === '/') {
    registerRoute(route.method, '/', route.handler);
    registerRoute(route.method, '/api', route.handler);
    registerRoute(route.method, '/api/', route.handler);
  } else {
    registerRoute(route.method, route.path, route.handler);
    registerRoute(route.method, `/api${route.path}`, route.handler);
  }
}

fastify.setNotFoundHandler((request, reply) => {
  const requestId = request.headers['x-vercel-id'] || randomUUID();
  reply
    .code(404)
    .type('application/json; charset=utf-8')
    .send(buildErrorPayload(requestId, 'NOT_FOUND', 'Route not found.'));
});

fastify.setErrorHandler((error, request, reply) => {
  const requestId = request.headers['x-vercel-id'] || randomUUID();
  const statusCode = error?.statusCode;
  if (statusCode === 400 || statusCode === 413) {
    reply
      .code(statusCode)
      .type('application/json; charset=utf-8')
      .send(
        buildErrorPayload(
          requestId,
          'BAD_REQUEST',
          statusCode === 413 ? 'Payload too large.' : (error.message || 'Invalid request body.'),
        ),
      );
    return;
  }

  console.error('[api]', error);
  reply
    .code(500)
    .type('application/json; charset=utf-8')
    .send(
      buildErrorPayload(
        requestId,
        'INTERNAL_ERROR',
        error instanceof Error ? error.message : 'Unexpected server error.',
      ),
    );
});

const port = Number(process.env.PORT ?? process.env.API_PORT ?? 3000);
// Listen on the underlying Node server (after routes are ready) instead of
// `fastify.listen()`. Vercel's server-capture runtime intercepts the first
// `http.Server#listen()` without binding a port, and Fastify 4's own listen
// wrapper would then crash reading the (null) bound address.
fastify
  .ready()
  .then(() => {
    fastify.server.listen(port, '0.0.0.0');
  })
  .catch((err) => {
    console.error('[api] startup failed:', err);
    process.exitCode = 1;
  });

export default fastify;

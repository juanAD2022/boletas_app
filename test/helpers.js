import { once } from 'node:events';
import { createApp } from '../src/app.js';
import { openDatabase, seedDatabase } from '../src/db/index.js';

export const ADMIN = { username: 'Operario', password: 'Caliventas' };
export const SESSION_SECRET = 'secreto-de-test';

/**
 * Levanta la app en un puerto efímero con una base en memoria propia del test.
 * Cada test parte de un estado limpio, sin tocar boletas.db.
 */
export async function startTestServer({ admin = ADMIN, now, maxPerCedula } = {}) {
  const db = openDatabase(':memory:');
  seedDatabase(db, { admin, now });

  const app = createApp({ db, sessionSecret: SESSION_SECRET, maxPerCedula });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    db,
    baseUrl,
    async close() {
      await new Promise((resolve) => server.close(resolve));
      db.close();
    }
  };
}

export async function login(baseUrl, credentials = ADMIN) {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(credentials)
  });

  const setCookie = response.headers.getSetCookie?.() ?? [];
  const rawCookie = setCookie.length > 0 ? setCookie[0] : null;
  const cookie = rawCookie ? rawCookie.split(';')[0] : null;
  return { response, cookie, rawCookie, body: await response.json() };
}

/** fetch con cookie de sesión opcional. */
export function apiFetch(baseUrl, path, { cookie, method = 'GET', body } = {}) {
  const headers = {};
  if (cookie) headers.cookie = cookie;
  if (body !== undefined) headers['content-type'] = 'application/json';

  return fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

export async function firstEvent(baseUrl, cookie) {
  const response = await apiFetch(baseUrl, '/api/events', { cookie });
  const events = await response.json();
  return events[0];
}

export function salePayload(eventId, overrides = {}) {
  return {
    firstName: 'Ana',
    lastName: 'Gómez',
    cedula: '10203040',
    eventId,
    quantity: 1,
    paymentMethod: 'debito',
    ...overrides
  };
}

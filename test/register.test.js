import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, test } from 'node:test';

import {
  ADMIN,
  apiFetch,
  firstEvent,
  login,
  salePayload,
  startTestServer
} from './helpers.js';

async function register(baseUrl, credentials) {
  const response = await apiFetch(baseUrl, '/api/auth/register', {
    method: 'POST',
    body: credentials
  });
  return { response, body: await response.json() };
}

function countUsers(db, username) {
  const sql = username
    ? 'SELECT COUNT(*) AS count FROM users WHERE username = ?'
    : 'SELECT COUNT(*) AS count FROM users';
  const row = username ? db.prepare(sql).get(username) : db.prepare(sql).get();
  return Number(row.count);
}

/** Requisito S8/S8a: autorregistro público con acceso operativo inmediato. */
describe('Registro de operarios', () => {
  let server;
  let baseUrl;

  beforeEach(async () => {
    server = await startTestServer();
    baseUrl = server.baseUrl;
  });

  afterEach(async () => {
    await server.close();
  });

  test('registra una cuenta válida sin devolver secretos ni abrir sesión', async () => {
    const username = 'Nuevo_Operario-1';
    const password = 'ClaveSegura123';
    const { response, body } = await register(baseUrl, {
      username: `  ${username}  `,
      password
    });

    assert.equal(response.status, 201);
    assert.deepEqual(body, { created: true, username });
    assert.equal(response.headers.getSetCookie().length, 0, 'el alta no debe abrir sesión');
    assert.equal(JSON.stringify(body).includes(password), false);
    assert.equal('password' in body, false);
    assert.equal('password_hash' in body, false);

    const row = dbUser(server.db, username);
    assert.ok(row, 'la cuenta debe quedar persistida');
    assert.notEqual(row.password_hash, password);
    assert.match(row.password_hash, /^scrypt\$/);

    const session = await apiFetch(baseUrl, '/api/auth/session');
    assert.deepEqual(await session.json(), { authenticated: false });
  });

  test('acepta usuarios de exactamente 3 y 32 caracteres', async () => {
    for (const username of ['abc', 'a'.repeat(32)]) {
      const { response } = await register(baseUrl, { username, password: 'ClaveSegura123' });
      assert.equal(response.status, 201);
    }
    assert.equal(countUsers(server.db), 3);
  });

  test('rechaza un usuario duplicado con 409 y no crea otra fila', async () => {
    const credentials = { username: 'OperarioNuevo', password: 'ClaveSegura123' };
    assert.equal((await register(baseUrl, credentials)).response.status, 201);

    const { response, body } = await register(baseUrl, credentials);
    assert.equal(response.status, 409);
    assert.equal(body.field, 'username');
    assert.match(body.error, /ya está registrado/);
    assert.equal(response.headers.getSetCookie().length, 0);
    assert.equal(countUsers(server.db, credentials.username), 1);
    assert.equal(countUsers(server.db), 2);
  });

  test('rechaza usuarios cortos, largos, con espacios o caracteres inválidos', async () => {
    const casos = [
      { username: 'ab', message: /entre 3 y 32/ },
      { username: 'a'.repeat(33), message: /entre 3 y 32/ },
      { username: 'nombre con espacios', message: /solo puede contener/ },
      { username: 'nombre!', message: /solo puede contener/ }
    ];

    for (const { username, message } of casos) {
      const { response, body } = await register(baseUrl, {
        username,
        password: 'ClaveSegura123'
      });
      assert.equal(response.status, 400, `debe rechazar ${username}`);
      assert.equal(body.field, 'username');
      assert.match(body.error, message);
    }

    assert.equal(countUsers(server.db), 1, 'ningún alta rechazada debe guardarse');
  });

  test('rechaza una contraseña de menos de 8 caracteres sin guardar la cuenta', async () => {
    const { response, body } = await register(baseUrl, {
      username: 'OperarioNuevo',
      password: '1234567'
    });

    assert.equal(response.status, 400);
    assert.equal(body.field, 'password');
    assert.match(body.error, /al menos 8 caracteres/);
    assert.equal(countUsers(server.db, 'OperarioNuevo'), 0);
  });

  test('rechaza campos vacíos identificando el campo faltante', async () => {
    const casos = [
      { input: { username: '', password: 'ClaveSegura123' }, field: 'username' },
      { input: { username: 'OperarioNuevo', password: '' }, field: 'password' }
    ];

    for (const { input, field } of casos) {
      const { response, body } = await register(baseUrl, input);
      assert.equal(response.status, 400);
      assert.equal(body.field, field);
      assert.match(body.error, /obligatorio/);
    }

    assert.equal(countUsers(server.db), 1);
  });

  test('la cuenta creada puede iniciar sesión y recibe cookie', async () => {
    const credentials = { username: 'OperarioNuevo', password: 'ClaveSegura123' };
    assert.equal((await register(baseUrl, credentials)).response.status, 201);

    const { response, cookie, body } = await login(baseUrl, credentials);
    assert.equal(response.status, 200);
    assert.deepEqual(body, { authenticated: true, username: credentials.username });
    assert.match(cookie, /^boletas\.sid=/);
  });

  test('la cuenta nueva lee las mismas ventas y cédulas que Operario', async () => {
    const credentials = { username: 'OperarioNuevo', password: 'ClaveSegura123' };
    assert.equal((await register(baseUrl, credentials)).response.status, 201);

    const adminSession = await login(baseUrl, ADMIN);
    const event = await firstEvent(baseUrl, adminSession.cookie);
    const sale = await apiFetch(baseUrl, '/api/sales', {
      cookie: adminSession.cookie,
      method: 'POST',
      body: salePayload(event.id, { cedula: '10908008' })
    });
    assert.equal(sale.status, 201);

    const newSession = await login(baseUrl, credentials);
    const adminSales = await apiFetch(baseUrl, '/api/sales', { cookie: adminSession.cookie });
    const newSales = await apiFetch(baseUrl, '/api/sales', { cookie: newSession.cookie });

    assert.equal(adminSales.status, 200);
    assert.equal(newSales.status, 200);
    const adminBody = await adminSales.json();
    const newBody = await newSales.json();
    assert.deepEqual(newBody, adminBody);
    assert.equal(newBody.length, 1);
    assert.equal(newBody[0].cedula, '10908008');
  });

  test('el sexto intento desde la misma IP recibe 429 y otra instancia empieza limpia', async () => {
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      const { response } = await register(baseUrl, {
        username: `Limite${attempt}`,
        password: 'ClaveSegura123'
      });
      assert.equal(response.status, 201, `el intento ${attempt} debe entrar en la ventana`);
    }

    const rejected = await register(baseUrl, {
      username: 'Limite6',
      password: 'ClaveSegura123'
    });
    assert.equal(rejected.response.status, 429);
    assert.match(rejected.body.error, /Demasiados intentos de registro/);
    assert.equal(countUsers(server.db), 6);
    assert.equal(countUsers(server.db, 'Limite6'), 0);

    const otherServer = await startTestServer();
    try {
      const isolated = await register(otherServer.baseUrl, {
        username: 'Limite6',
        password: 'ClaveSegura123'
      });
      assert.equal(isolated.response.status, 201, 'el límite no debe ser global al módulo');
    } finally {
      await otherServer.close();
    }
  });
});

function dbUser(db, username) {
  return db.prepare('SELECT username, password_hash FROM users WHERE username = ?').get(username);
}

import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';

import { ADMIN, apiFetch, login, startTestServer } from './helpers.js';

/**
 * Requisito S5: prueba automática del login.
 * Cubre credenciales válidas, contraseña incorrecta, usuario inexistente,
 * campos vacíos y que una ruta protegida rechace la petición sin sesión.
 */
describe('Login', () => {
  let server;
  let baseUrl;

  before(async () => {
    server = await startTestServer();
    baseUrl = server.baseUrl;
  });

  after(async () => {
    await server.close();
  });

  test('acepta Operario / Caliventas y devuelve 200 con cookie de sesión', async () => {
    const { response, cookie, body } = await login(baseUrl, ADMIN);

    assert.equal(response.status, 200);
    assert.deepEqual(body, { authenticated: true, username: 'Operario' });
    assert.ok(cookie, 'el login debe entregar una cookie de sesión');
    assert.match(cookie, /^boletas\.sid=/);
  });

  test('rechaza contraseña incorrecta con 401 y no abre sesión', async () => {
    const { response, cookie, body } = await login(baseUrl, {
      username: 'Operario',
      password: 'caliventas'
    });

    assert.equal(response.status, 401);
    assert.equal(body.error, 'Usuario o contraseña incorrectos');
    assert.equal(cookie, null, 'un login fallido no debe entregar cookie de sesión');
  });

  test('rechaza un usuario inexistente con 401', async () => {
    const { response, body } = await login(baseUrl, {
      username: 'Administrador',
      password: 'Caliventas'
    });

    assert.equal(response.status, 401);
    assert.equal(body.error, 'Usuario o contraseña incorrectos');
  });

  test('rechaza campos vacíos con 400 sin consultar credenciales', async () => {
    const sinUsuario = await login(baseUrl, { username: '', password: 'Caliventas' });
    assert.equal(sinUsuario.response.status, 400);
    assert.equal(sinUsuario.body.error, 'Usuario y contraseña son obligatorios');

    const sinPassword = await login(baseUrl, { username: 'Operario', password: '' });
    assert.equal(sinPassword.response.status, 400);
    assert.equal(sinPassword.body.error, 'Usuario y contraseña son obligatorios');
  });

  test('una ruta protegida responde 401 sin sesión iniciada', async () => {
    const response = await apiFetch(baseUrl, '/api/sales');

    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { error: 'Sesión no iniciada' });
  });

  test('con sesión iniciada la ruta protegida responde 200', async () => {
    const { cookie } = await login(baseUrl, ADMIN);
    const response = await apiFetch(baseUrl, '/api/sales', { cookie });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), []);
  });

  test('/api/auth/session refleja el estado de la sesión', async () => {
    const anonima = await apiFetch(baseUrl, '/api/auth/session');
    assert.deepEqual(await anonima.json(), { authenticated: false });

    const { cookie } = await login(baseUrl, ADMIN);
    const autenticada = await apiFetch(baseUrl, '/api/auth/session', { cookie });
    assert.deepEqual(await autenticada.json(), { authenticated: true, username: 'Operario' });
  });

  test('logout destruye la sesión y vuelve a bloquear las rutas protegidas', async () => {
    const { cookie } = await login(baseUrl, ADMIN);
    assert.equal((await apiFetch(baseUrl, '/api/sales', { cookie })).status, 200);

    const logout = await apiFetch(baseUrl, '/api/auth/logout', { method: 'POST', cookie });
    assert.equal(logout.status, 204);

    // La cookie de sesión debe borrarse con su nombre real, no con otro.
    const cookieDeBorrado = (logout.headers.getSetCookie?.() ?? []).join('; ');
    assert.match(cookieDeBorrado, /boletas\.sid=;/);

    const sesion = await apiFetch(baseUrl, '/api/auth/session', { cookie });
    assert.deepEqual(await sesion.json(), { authenticated: false });

    const protegida = await apiFetch(baseUrl, '/api/sales', { cookie });
    assert.equal(protegida.status, 401);
  });

  test('Recordarme extiende la cookie a 30 días y sin marcarlo vence con la jornada', async () => {
    // express-session escribe el vencimiento como Expires, no como Max-Age.
    function milisegundosHastaVencer(rawCookie) {
      const coincidencia = /Expires=([^;]+)/.exec(rawCookie ?? '');
      return coincidencia ? Date.parse(coincidencia[1]) - Date.now() : null;
    }

    const unDia = 24 * 60 * 60 * 1000;

    const conRecordarme = await login(baseUrl, { ...ADMIN, remember: true });
    assert.equal(conRecordarme.response.status, 200);
    assert.match(conRecordarme.rawCookie, /HttpOnly/i);

    const treintaDias = milisegundosHastaVencer(conRecordarme.rawCookie);
    assert.ok(treintaDias > 29 * unDia, `esperaba ~30 días, obtuvo ${treintaDias} ms`);

    const sinRecordarme = await login(baseUrl, ADMIN);
    const ochoHoras = milisegundosHastaVencer(sinRecordarme.rawCookie);
    assert.ok(ochoHoras <= 8 * 60 * 60 * 1000 + 60_000, `esperaba ~8 horas, obtuvo ${ochoHoras} ms`);
    assert.ok(ochoHoras < 29 * unDia);
  });

  test('la contraseña no viaja ni se devuelve en texto plano', async () => {
    const { body } = await login(baseUrl, ADMIN);
    const serializado = JSON.stringify(body);

    assert.equal(serializado.includes('Caliventas'), false);
    assert.equal('password' in body, false);
  });
});

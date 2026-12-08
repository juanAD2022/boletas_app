import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';

import { ADMIN, apiFetch, firstEvent, login, salePayload, startTestServer } from './helpers.js';

const CEDULA = '10203040';

async function countSales(db) {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM sales').get();
  return Number(count);
}

/**
 * Requisito S3 y S3a: el formulario registra nombre, apellido, cédula, evento,
 * cantidad y medio de pago, y ninguna cédula puede acumular más de 3 boletas.
 */
describe('Ventas', () => {
  let server;
  let baseUrl;
  let cookie;
  let event;

  before(async () => {
    server = await startTestServer();
    baseUrl = server.baseUrl;
    cookie = (await login(baseUrl, ADMIN)).cookie;
    event = await firstEvent(baseUrl, cookie);
  });

  after(async () => {
    await server.close();
  });

  test('expone al menos 3 conciertos próximos y los 3 medios de pago', async () => {
    const eventos = await (await apiFetch(baseUrl, '/api/events', { cookie })).json();
    assert.ok(eventos.length >= 3, 'debe haber mínimo 3 conciertos');
    for (const concierto of eventos) {
      assert.equal(concierto.eventDate >= new Date().toISOString().slice(0, 10), true);
      assert.ok(concierto.name);
      assert.ok(concierto.imageUrl);
    }

    const medios = await (await apiFetch(baseUrl, '/api/payment-methods', { cookie })).json();
    assert.deepEqual(
      medios.map((medio) => medio.code),
      ['debito', 'credito', 'punto_venta']
    );
  });

  test('registra una compra válida con el total calculado', async () => {
    const response = await apiFetch(baseUrl, '/api/sales', {
      cookie,
      method: 'POST',
      body: salePayload(event.id, { cedula: '10901001', quantity: 2 })
    });
    const sale = await response.json();

    assert.equal(response.status, 201);
    assert.equal(sale.cedula, '10901001');
    assert.equal(sale.quantity, 2);
    assert.equal(sale.eventName, event.name);
    assert.equal(sale.paymentMethodLabel, 'Tarjeta débito');
    assert.equal(sale.totalCents, event.priceCents * 2);
  });

  test('acumula el límite por cédula entre compras distintas: 2 + 2 se rechaza', async () => {
    const primera = await apiFetch(baseUrl, '/api/sales', {
      cookie,
      method: 'POST',
      body: salePayload(event.id, { cedula: CEDULA, quantity: 2 })
    });
    assert.equal(primera.status, 201);

    const segunda = await apiFetch(baseUrl, '/api/sales', {
      cookie,
      method: 'POST',
      body: salePayload(event.id, { cedula: CEDULA, quantity: 2 })
    });
    const error = await segunda.json();

    assert.equal(segunda.status, 409);
    assert.equal(error.max, 3);
    assert.equal(error.used, 2);
    assert.equal(error.remaining, 1);
    assert.match(error.error, /máximo es 3 por cédula/);
    assert.equal(await countSales(server.db), 2, 'la compra rechazada no debe guardarse');
  });

  test('permite completar exactamente 3 boletas y rechaza la cuarta', async () => {
    const cedula = '10902002';
    const tres = await apiFetch(baseUrl, '/api/sales', {
      cookie,
      method: 'POST',
      body: salePayload(event.id, { cedula, quantity: 3 })
    });
    assert.equal(tres.status, 201);

    const cuarta = await apiFetch(baseUrl, '/api/sales', {
      cookie,
      method: 'POST',
      body: salePayload(event.id, { cedula, quantity: 1 })
    });
    assert.equal(cuarta.status, 409);
    assert.equal((await cuarta.json()).remaining, 0);
  });

  test('cédulas distintas son independientes', async () => {
    const respuesta = await apiFetch(baseUrl, '/api/sales', {
      cookie,
      method: 'POST',
      body: salePayload(event.id, { cedula: '10903003', quantity: 3 })
    });
    assert.equal(respuesta.status, 201);
  });

  test('rechaza cantidades fuera de 1..3 sin guardar nada', async () => {
    const antes = await countSales(server.db);

    for (const quantity of [0, 4, -1, 2.5, 'dos']) {
      const response = await apiFetch(baseUrl, '/api/sales', {
        cookie,
        method: 'POST',
        body: salePayload(event.id, { cedula: '10904004', quantity })
      });
      assert.equal(response.status, 400, `quantity=${quantity} debe rechazarse`);
    }

    assert.equal(await countSales(server.db), antes);
  });

  test('rechaza cédula, nombres, evento y medio de pago inválidos', async () => {
    const casos = [
      { ...salePayload(event.id), cedula: '' },
      { ...salePayload(event.id), cedula: 'ABC123' },
      { ...salePayload(event.id), firstName: '' },
      { ...salePayload(event.id), lastName: '   ' },
      { ...salePayload(99999) },
      { ...salePayload(event.id), paymentMethod: 'bitcoin' }
    ];

    for (const body of casos) {
      const response = await apiFetch(baseUrl, '/api/sales', { cookie, method: 'POST', body });
      assert.equal(response.status, 400, `debe rechazar ${JSON.stringify(body)}`);
    }
  });

  test('dos compras simultáneas de la misma cédula no superan el límite', async () => {
    const cedula = '10905005';
    const peticiones = [1, 2].map(() =>
      apiFetch(baseUrl, '/api/sales', {
        cookie,
        method: 'POST',
        body: salePayload(event.id, { cedula, quantity: 2 })
      })
    );

    const respuestas = await Promise.all(peticiones);
    const codigos = respuestas.map((r) => r.status).sort();

    assert.deepEqual(codigos, [201, 409]);

    const { total } = server.db
      .prepare('SELECT COALESCE(SUM(quantity), 0) AS total FROM sales WHERE cedula = ?')
      .get(cedula);
    assert.equal(Number(total) <= 3, true, 'la cédula no puede terminar con más de 3 boletas');
  });

  test('informa las boletas acumuladas y disponibles por cédula', async () => {
    const cedula = '10906006';
    await apiFetch(baseUrl, '/api/sales', {
      cookie,
      method: 'POST',
      body: salePayload(event.id, { cedula, quantity: 1 })
    });

    const response = await apiFetch(baseUrl, `/api/sales/usage/${cedula}`, { cookie });
    assert.deepEqual(await response.json(), { cedula, used: 1, remaining: 2 });
  });

  test('la compra registrada aparece en el panel de compras', async () => {
    const cedula = '10907007';
    await apiFetch(baseUrl, '/api/sales', {
      cookie,
      method: 'POST',
      body: salePayload(event.id, { cedula, quantity: 1, firstName: 'Bruno', lastName: 'Díaz' })
    });

    const ventas = await (await apiFetch(baseUrl, '/api/sales', { cookie })).json();
    const encontrada = ventas.find((venta) => venta.cedula === cedula);

    assert.ok(encontrada, 'la compra debe aparecer en el panel');
    assert.equal(encontrada.firstName, 'Bruno');
    assert.equal(encontrada.lastName, 'Díaz');
    assert.equal(encontrada.quantity, 1);
  });
});

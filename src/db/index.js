import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { hashPassword } from '../services/auth.js';

const SCHEMA = readFileSync(join(import.meta.dirname, 'schema.sql'), 'utf8');

const PAYMENT_METHODS = [
  { code: 'debito', label: 'Tarjeta débito' },
  { code: 'credito', label: 'Tarjeta de crédito' },
  { code: 'punto_venta', label: 'Punto de venta en físico' }
];

/**
 * Conciertos de ejemplo. Las fechas se calculan al momento del seed para que
 * siempre sean próximas, sin importar cuándo se instale el proyecto.
 */
const CONCERTS = [
  {
    name: 'Noche de Rock Sinfónico',
    venue: 'Arena Central',
    offsetDays: 21,
    priceCents: 120000,
    imageUrl: '/assets/concert-1.svg'
  },
  {
    name: 'Festival del Pacífico',
    venue: 'Estadio del Norte',
    offsetDays: 35,
    priceCents: 95000,
    imageUrl: '/assets/concert-2.svg'
  },
  {
    name: 'Bohemia de Medianoche',
    venue: 'Teatro Metropolitano',
    offsetDays: 48,
    priceCents: 150000,
    imageUrl: '/assets/concert-3.svg'
  },
  {
    name: 'Electro Andino',
    venue: 'Coliseo Sur',
    offsetDays: 62,
    priceCents: 80000,
    imageUrl: '/assets/concert-4.svg'
  }
];

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(date, days) {
  const copy = new Date(date.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

/**
 * Abre la base, aplica el esquema y devuelve la conexión.
 * Acepta ':memory:' para los tests.
 */
export function openDatabase(path) {
  if (path !== ':memory:') {
    mkdirSync(dirname(path), { recursive: true });
  }

  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON');
  db.exec('PRAGMA journal_mode = WAL');
  db.exec(SCHEMA);
  return db;
}

/**
 * Datos iniciales: usuario operario, medios de pago y conciertos próximos.
 * Es idempotente: no duplica filas si se ejecuta más de una vez.
 */
export function seedDatabase(db, { now = new Date(), admin } = {}) {
  const createdAt = new Date(now).toISOString();

  const insertMethod = db.prepare(
    'INSERT OR IGNORE INTO payment_methods (code, label) VALUES (?, ?)'
  );
  for (const method of PAYMENT_METHODS) {
    insertMethod.run(method.code, method.label);
  }

  if (admin?.username && admin?.password) {
    db.prepare(
      'INSERT OR IGNORE INTO users (username, password_hash, created_at) VALUES (?, ?, ?)'
    ).run(admin.username, hashPassword(admin.password), createdAt);
  }

  const { count: eventCount } = db.prepare('SELECT COUNT(*) AS count FROM events').get();
  if (eventCount === 0) {
    const insertEvent = db.prepare(
      'INSERT INTO events (name, event_date, venue, image_url, price_cents) VALUES (?, ?, ?, ?, ?)'
    );
    for (const concert of CONCERTS) {
      insertEvent.run(
        concert.name,
        isoDate(addDays(new Date(now), concert.offsetDays)),
        concert.venue,
        concert.imageUrl,
        concert.priceCents
      );
    }
  }

  return {
    paymentMethods: PAYMENT_METHODS.length,
    events: Number(eventCount) === 0 ? CONCERTS.length : 0
  };
}

/**
 * Ejecuta `fn` dentro de una transacción con lock de escritura inmediato.
 * `BEGIN IMMEDIATE` es lo que evita que dos compras simultáneas lean el mismo
 * acumulado de boletas y las dos pasen la validación.
 */
export function transaction(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // Si el rollback falla, se propaga el error original.
    }
    throw error;
  }
}

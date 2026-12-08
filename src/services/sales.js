import { transaction } from '../db/index.js';
import { findEventById } from './events.js';

export const MAX_TICKETS_PER_CEDULA = 3;
export const MAX_TICKETS_PER_PURCHASE = 3;

const CEDULA_PATTERN = /^\d{5,12}$/;

export class ValidationError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'ValidationError';
    this.details = details;
  }
}

export class TicketLimitError extends Error {
  constructor({ cedula, used, requested, max }) {
    const remaining = Math.max(0, max - used);
    super(
      `La cédula ${cedula} ya registró ${used} boleta(s); el máximo es ${max} por cédula.`
    );
    this.name = 'TicketLimitError';
    this.cedula = cedula;
    this.used = used;
    this.requested = requested;
    this.max = max;
    this.remaining = remaining;
  }
}

function requireText(value, field, label, maxLength = 60) {
  const text = String(value ?? '').trim();
  if (text === '') {
    throw new ValidationError(`El campo ${label} es obligatorio`, { field });
  }
  if (text.length > maxLength) {
    throw new ValidationError(`El campo ${label} no puede superar ${maxLength} caracteres`, {
      field
    });
  }
  return text;
}

function requireQuantity(value) {
  const quantity = Number(value);
  if (!Number.isInteger(quantity)) {
    throw new ValidationError('La cantidad de boletas debe ser un número entero', {
      field: 'quantity'
    });
  }
  if (quantity < 1 || quantity > MAX_TICKETS_PER_PURCHASE) {
    throw new ValidationError(
      `La cantidad de boletas debe estar entre 1 y ${MAX_TICKETS_PER_PURCHASE}`,
      { field: 'quantity' }
    );
  }
  return quantity;
}

export function validateSaleInput(input = {}) {
  const firstName = requireText(input.firstName, 'firstName', 'nombre');
  const lastName = requireText(input.lastName, 'lastName', 'apellido');

  const cedula = String(input.cedula ?? '').trim();
  if (cedula === '') {
    throw new ValidationError('El campo cédula es obligatorio', { field: 'cedula' });
  }
  if (!CEDULA_PATTERN.test(cedula)) {
    throw new ValidationError('La cédula debe tener entre 5 y 12 dígitos', { field: 'cedula' });
  }

  const eventId = Number(input.eventId);
  if (!Number.isInteger(eventId) || eventId < 1) {
    throw new ValidationError('Tenés que seleccionar un evento', { field: 'eventId' });
  }

  const quantity = requireQuantity(input.quantity);
  const paymentMethod = requireText(
    input.paymentMethod,
    'paymentMethod',
    'medio de pago',
    40
  );

  return { firstName, lastName, cedula, eventId, quantity, paymentMethod };
}

/**
 * Registra una compra aplicando la regla de negocio: una cédula no puede
 * acumular más de `maxPerCedula` boletas sumando todas sus compras.
 *
 * La validación, la lectura del acumulado y el insert ocurren dentro de una
 * única transacción (BEGIN IMMEDIATE), así dos compras simultáneas de la misma
 * cédula no pueden pasar las dos.
 */
export function createSale(db, input, { now = new Date(), maxPerCedula = MAX_TICKETS_PER_CEDULA } = {}) {
  const data = validateSaleInput(input);

  return transaction(db, () => {
    const event = findEventById(db, data.eventId);
    if (!event) {
      throw new ValidationError('El evento seleccionado no existe', { field: 'eventId' });
    }

    const method = db
      .prepare('SELECT code FROM payment_methods WHERE code = ?')
      .get(data.paymentMethod);
    if (!method) {
      throw new ValidationError('El medio de pago seleccionado no es válido', {
        field: 'paymentMethod'
      });
    }

    const { total } = db
      .prepare('SELECT COALESCE(SUM(quantity), 0) AS total FROM sales WHERE cedula = ?')
      .get(data.cedula);
    const used = Number(total);

    if (used + data.quantity > maxPerCedula) {
      throw new TicketLimitError({
        cedula: data.cedula,
        used,
        requested: data.quantity,
        max: maxPerCedula
      });
    }

    const totalCents = Number(event.priceCents) * data.quantity;
    const result = db
      .prepare(
        `INSERT INTO sales
           (event_id, first_name, last_name, cedula, quantity, payment_method,
            unit_price_cents, total_cents, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        data.eventId,
        data.firstName,
        data.lastName,
        data.cedula,
        data.quantity,
        data.paymentMethod,
        Number(event.priceCents),
        totalCents,
        new Date(now).toISOString()
      );

    return getSaleById(db, Number(result.lastInsertRowid));
  });
}

export function getSaleById(db, id) {
  return (
    db
      .prepare(
        `SELECT
           s.id,
           s.event_id       AS eventId,
           e.name           AS eventName,
           s.first_name     AS firstName,
           s.last_name      AS lastName,
           s.cedula,
           s.quantity,
           s.payment_method AS paymentMethod,
           pm.label         AS paymentMethodLabel,
           s.unit_price_cents AS unitPriceCents,
           s.total_cents    AS totalCents,
           s.created_at     AS createdAt
         FROM sales s
         JOIN events e           ON e.id = s.event_id
         JOIN payment_methods pm ON pm.code = s.payment_method
         WHERE s.id = ?`
      )
      .get(id) ?? null
  );
}

/**
 * Compras registradas, de la más reciente a la más antigua: es el panel que la
 * pestaña de compra muestra como "área" de la información.
 */
export function listSales(db) {
  return db
    .prepare(
      `SELECT
         s.id,
         s.event_id       AS eventId,
         e.name           AS eventName,
         s.first_name     AS firstName,
         s.last_name      AS lastName,
         s.cedula,
         s.quantity,
         s.payment_method AS paymentMethod,
         pm.label         AS paymentMethodLabel,
         s.unit_price_cents AS unitPriceCents,
         s.total_cents    AS totalCents,
         s.created_at     AS createdAt
       FROM sales s
       JOIN events e           ON e.id = s.event_id
       JOIN payment_methods pm ON pm.code = s.payment_method
       ORDER BY s.id DESC`
    )
    .all();
}

/**
 * Boletas ya registradas para una cédula, para que la interfaz pueda avisar
 * cuántas le quedan antes de enviar el formulario.
 */
export function ticketsUsedByCedula(db, cedula) {
  const { total } = db
    .prepare('SELECT COALESCE(SUM(quantity), 0) AS total FROM sales WHERE cedula = ?')
    .get(String(cedula ?? '').trim());
  return Number(total);
}

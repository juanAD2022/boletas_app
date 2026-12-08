/**
 * Consultas de eventos y medios de pago.
 */

const EVENT_COLUMNS = `
  id,
  name,
  event_date  AS eventDate,
  venue,
  image_url   AS imageUrl,
  price_cents AS priceCents
`;

/**
 * Conciertos con fecha igual o posterior a hoy, del más próximo al más lejano.
 */
export function listUpcomingEvents(db, { today = new Date() } = {}) {
  const todayIso = new Date(today).toISOString().slice(0, 10);
  return db
    .prepare(`SELECT ${EVENT_COLUMNS} FROM events WHERE event_date >= ? ORDER BY event_date ASC`)
    .all(todayIso);
}

export function findEventById(db, id) {
  return db.prepare(`SELECT ${EVENT_COLUMNS} FROM events WHERE id = ?`).get(id) ?? null;
}

export function listPaymentMethods(db) {
  return db.prepare('SELECT code, label FROM payment_methods ORDER BY rowid ASC').all();
}

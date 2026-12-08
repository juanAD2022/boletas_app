/**
 * Cliente HTTP compartido por login y la ventana principal.
 * Centraliza el manejo de errores de la API y el formato de moneda y fechas.
 */

export class ApiError extends Error {
  constructor(message, { status = 0, body = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

/**
 * @param {string} path ruta relativa, por ejemplo '/api/sales'
 * @param {{method?: string, body?: unknown, redirectOnUnauthorized?: boolean}} options
 */
export async function api(path, { method = 'GET', body, redirectOnUnauthorized = true } = {}) {
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  if (response.status === 204) return null;

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && redirectOnUnauthorized) {
      window.location.replace('/index.html');
      throw new ApiError('Sesión no iniciada', { status: 401, body: payload });
    }
    throw new ApiError(payload?.error ?? 'No se pudo completar la operación', {
      status: response.status,
      body: payload
    });
  }

  return payload;
}

const currency = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0
});

export function formatCurrency(cents) {
  return currency.format(Number(cents) / 100);
}

const longDate = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'long',
  timeZone: 'UTC'
});

export function formatEventDate(isoDate) {
  return longDate.format(new Date(`${isoDate}T00:00:00Z`));
}

const shortDateTime = new Intl.DateTimeFormat('es-CO', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false
});

export function formatTimestamp(isoDate) {
  return shortDateTime.format(new Date(isoDate));
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return entities[character];
  });
}

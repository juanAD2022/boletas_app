import { RegistrationError } from './services/auth.js';
import { TicketLimitError, ValidationError } from './services/sales.js';

/**
 * Traduce los errores de negocio a respuestas HTTP. Cualquier error no
 * contemplado se registra y se devuelve como 500 sin filtrar detalles internos.
 */
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof ValidationError) {
    return res.status(400).json({
      error: error.message,
      field: error.details?.field ?? null
    });
  }

  if (error instanceof RegistrationError) {
    const status = error.reason === 'duplicate' ? 409 : 400;
    return res.status(status).json({
      error: error.message,
      field: error.details?.field ?? null
    });
  }

  if (error instanceof TicketLimitError) {
    return res.status(409).json({
      error: error.message,
      field: 'quantity',
      used: error.used,
      requested: error.requested,
      max: error.max,
      remaining: error.remaining
    });
  }

  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es JSON válido' });
  }

  console.error('[error]', error);
  return res.status(500).json({ error: 'Error interno del servidor' });
}

export function notFoundHandler(req, res) {
  res.status(404).json({ error: 'Recurso no encontrado' });
}

import { Router } from 'express';

import { listPaymentMethods, listUpcomingEvents } from '../services/events.js';
import { createSale, listSales, ticketsUsedByCedula } from '../services/sales.js';

/**
 * Rutas de negocio. Todas requieren sesión iniciada (ver src/app.js).
 */
export function createApiRouter({ db, maxPerCedula }) {
  const router = Router();

  router.get('/events', (req, res) => {
    res.json(listUpcomingEvents(db));
  });

  router.get('/payment-methods', (req, res) => {
    res.json(listPaymentMethods(db));
  });

  router.get('/sales', (req, res) => {
    res.json(listSales(db));
  });

  router.post('/sales', (req, res, next) => {
    try {
      const sale = createSale(db, req.body ?? {}, { maxPerCedula });
      res.status(201).json(sale);
    } catch (error) {
      next(error);
    }
  });

  /**
   * Boletas acumuladas por cédula: permite avisar antes de enviar el formulario
   * cuántas boletas le quedan disponibles a esa persona.
   */
  router.get('/sales/usage/:cedula', (req, res) => {
    const used = ticketsUsedByCedula(db, req.params.cedula);
    res.json({ cedula: req.params.cedula, used, remaining: Math.max(0, maxPerCedula - used) });
  });

  return router;
}

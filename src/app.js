import express from 'express';
import session from 'express-session';

import { config } from './config.js';
import { errorHandler, notFoundHandler } from './errors.js';
import { requireAuth } from './middleware/requireAuth.js';
import { createApiRouter } from './routes/api.js';
import { createAuthRouter } from './routes/auth.js';

/**
 * Crea la aplicación Express sin abrir el puerto, para que los tests puedan
 * levantarla en un puerto efímero y con una base de datos propia.
 */
export function createApp({
  db,
  sessionSecret = config.sessionSecret,
  publicDir = config.publicDir,
  maxPerCedula = config.maxTicketsPerCedula
} = {}) {
  if (!db) throw new Error('createApp necesita una conexión a la base de datos');

  const app = express();
  app.disable('x-powered-by');

  app.use(express.json({ limit: '64kb' }));
  app.use(
    session({
      name: config.sessionCookieName,
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        // En desarrollo la app corre por HTTP; con HTTPS conviene secure: true.
        secure: false,
        maxAge: 8 * 60 * 60 * 1000
      }
    })
  );

  app.use(express.static(publicDir, { extensions: ['html'] }));

  app.use('/api/auth', createAuthRouter({ db }));
  app.use('/api', requireAuth, createApiRouter({ db, maxPerCedula }));

  app.use('/api', notFoundHandler);
  app.use(errorHandler);

  return app;
}

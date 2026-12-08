import { Router } from 'express';

import { authenticate } from '../services/auth.js';

/** Sesión extendida cuando el operario marca "Recordarme" (30 días). */
export const REMEMBERED_SESSION_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Rutas de autenticación. La sesión es del lado del servidor: el navegador solo
 * recibe una cookie httpOnly con el identificador.
 */
export function createAuthRouter({ db }) {
  const router = Router();

  router.post('/login', (req, res) => {
    const { username, password, remember } = req.body ?? {};

    if (String(username ?? '').trim() === '' || String(password ?? '') === '') {
      return res.status(400).json({
        error: 'Usuario y contraseña son obligatorios',
        field: 'username'
      });
    }

    const user = authenticate(db, username, password);
    if (!user) {
      return res.status(401).json({
        error: 'Usuario o contraseña incorrectos',
        field: 'password'
      });
    }

    if (remember === true) {
      req.session.cookie.maxAge = REMEMBERED_SESSION_MS;
    }

    req.session.user = user;
    return res.status(200).json({ authenticated: true, username: user.username });
  });

  router.post('/logout', (req, res, next) => {
    req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie('connect.sid');
      return res.status(204).end();
    });
  });

  router.get('/session', (req, res) => {
    const user = req.session?.user;
    return res.status(200).json(
      user ? { authenticated: true, username: user.username } : { authenticated: false }
    );
  });

  return router;
}

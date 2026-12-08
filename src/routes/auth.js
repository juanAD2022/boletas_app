import { Router } from 'express';

import { config } from '../config.js';
import { authenticate, registerUser } from '../services/auth.js';

/** Sesión extendida cuando el operario marca "Recordarme" (30 días). */
export const REMEMBERED_SESSION_MS = 30 * 24 * 60 * 60 * 1000;

const REGISTRATION_WINDOW_MS = 10 * 60 * 1000;
const MAX_REGISTRATION_ATTEMPTS = 5;

/**
 * Rutas de autenticación. La sesión es del lado del servidor: el navegador solo
 * recibe una cookie httpOnly con el identificador.
 */
export function createAuthRouter({ db }) {
  const router = Router();
  // El estado pertenece a esta app: otra instancia (u otro test) empieza limpia.
  const registrationAttempts = new Map();

  router.post('/register', (req, res, next) => {
    const now = Date.now();
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';

    for (const [ip, attempt] of registrationAttempts) {
      if (now - attempt.startedAt >= REGISTRATION_WINDOW_MS) registrationAttempts.delete(ip);
    }

    const attempt = registrationAttempts.get(clientIp);
    if (attempt?.count >= MAX_REGISTRATION_ATTEMPTS) {
      return res.status(429).json({
        error: 'Demasiados intentos de registro. Esperá 10 minutos e intentá nuevamente.'
      });
    }

    if (attempt) {
      attempt.count += 1;
    } else {
      registrationAttempts.set(clientIp, { startedAt: now, count: 1 });
    }

    try {
      const user = registerUser(db, req.body ?? {});
      return res.status(201).json({ created: true, username: user.username });
    } catch (error) {
      return next(error);
    }
  });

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
      // La cookie debe limpiarse con el nombre real de la sesión.
      res.clearCookie(config.sessionCookieName);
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

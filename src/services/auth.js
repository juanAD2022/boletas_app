import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
const USERNAME_PATTERN = /^[A-Za-z0-9._-]+$/;

export class RegistrationError extends Error {
  constructor(message, { field = null, reason = 'validation' } = {}) {
    super(message);
    this.name = 'RegistrationError';
    this.details = { field };
    this.reason = reason;
  }
}

/**
 * Deriva un hash scrypt con salt aleatorio. Formato almacenado:
 * `scrypt$<salt-hex>$<key-hex>`.
 */
export function hashPassword(password) {
  const salt = randomBytes(SALT_LENGTH).toString('hex');
  const key = scryptSync(String(password), salt, KEY_LENGTH).toString('hex');
  return `scrypt$${salt}$${key}`;
}

/**
 * Compara una contraseña en texto plano contra el hash almacenado usando
 * comparación de tiempo constante.
 */
export function verifyPassword(password, stored) {
  const parts = String(stored ?? '').split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;

  const [, salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  let expected;
  try {
    expected = Buffer.from(keyHex, 'hex');
  } catch {
    return false;
  }
  if (expected.length === 0) return false;

  const actual = scryptSync(String(password), salt, expected.length);
  return timingSafeEqual(expected, actual);
}

/**
 * Crea una cuenta operativa validando y normalizando las credenciales.
 * La capa HTTP decide cómo traducir RegistrationError y no se abre sesión aquí.
 */
export function registerUser(db, input = {}, { now = new Date() } = {}) {
  const username = String(input?.username ?? '').trim();
  const password = String(input?.password ?? '');

  if (username === '') {
    throw new RegistrationError('El campo usuario es obligatorio', { field: 'username' });
  }
  if (username.length < 3 || username.length > 32) {
    throw new RegistrationError('El usuario debe tener entre 3 y 32 caracteres', {
      field: 'username'
    });
  }
  if (!USERNAME_PATTERN.test(username)) {
    throw new RegistrationError(
      'El usuario solo puede contener letras, números, puntos, guiones y guiones bajos',
      { field: 'username' }
    );
  }
  if (password === '') {
    throw new RegistrationError('El campo contraseña es obligatorio', { field: 'password' });
  }
  if (password.length < 8) {
    throw new RegistrationError('La contraseña debe tener al menos 8 caracteres', {
      field: 'password'
    });
  }

  const duplicate = () =>
    new RegistrationError('El nombre de usuario ya está registrado', {
      field: 'username',
      reason: 'duplicate'
    });

  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) throw duplicate();

  try {
    db.prepare('INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, ?)').run(
      username,
      hashPassword(password),
      new Date(now).toISOString()
    );
  } catch (error) {
    // El UNIQUE de la base sigue siendo la garantía si dos altas coinciden.
    if (String(error?.message).includes('UNIQUE constraint failed: users.username')) {
      throw duplicate();
    }
    throw error;
  }

  return { username };
}

/**
 * Valida credenciales contra la tabla users.
 * Devuelve el usuario público o null si el usuario no existe o la clave no coincide.
 */
export function authenticate(db, username, password) {
  const normalized = String(username ?? '').trim();
  if (normalized === '') return null;

  const row = db
    .prepare('SELECT id, username, password_hash FROM users WHERE username = ?')
    .get(normalized);

  if (!row) return null;
  if (!verifyPassword(String(password ?? ''), row.password_hash)) return null;

  return { id: row.id, username: row.username };
}

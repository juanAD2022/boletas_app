import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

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

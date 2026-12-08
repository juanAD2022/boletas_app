import { rm } from 'node:fs/promises';

/**
 * Cada corrida de Playwright arranca con una base limpia, para que las pruebas
 * no dependan de compras registradas en corridas anteriores.
 */
export default async function globalSetup() {
  await rm('.playwright', { recursive: true, force: true });
}

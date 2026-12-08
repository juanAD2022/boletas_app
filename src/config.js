import { join } from 'node:path';

const root = join(import.meta.dirname, '..');

/**
 * Configuración central. Los valores sensibles se pueden pisar por variables
 * de entorno; los que quedan por defecto existen para que el proyecto arranque
 * sin configuración previa en un entorno de desarrollo o de evaluación.
 */
export const config = {
  port: Number(process.env.PORT ?? 3000),
  databasePath: process.env.DATABASE_PATH ?? join(root, 'boletas.db'),
  sessionSecret: process.env.SESSION_SECRET ?? 'clave-de-desarrollo-cambiar-en-produccion',
  sessionCookieName: 'boletas.sid',
  admin: {
    username: process.env.ADMIN_USERNAME ?? 'Operario',
    password: process.env.ADMIN_PASSWORD ?? 'Caliventas'
  },
  maxTicketsPerCedula: 3,
  publicDir: join(root, 'public')
};

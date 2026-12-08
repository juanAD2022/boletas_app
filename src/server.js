import { createApp } from './app.js';
import { config } from './config.js';
import { openDatabase, seedDatabase } from './db/index.js';

const db = openDatabase(config.databasePath);
const seeded = seedDatabase(db, { admin: config.admin });

const app = createApp({ db });

const server = app.listen(config.port, () => {
  const url = `http://localhost:${config.port}`;
  console.log(`App de boletas escuchando en ${url}`);
  console.log(`  Base de datos: ${config.databasePath}`);
  if (seeded.events > 0) console.log(`  Seed: ${seeded.events} conciertos cargados`);
});

function shutdown(signal) {
  console.log(`\n${signal} recibido, cerrando...`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

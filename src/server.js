/**
 * Punto de entrada. Orden de arranque (cualquier fallo detiene el proceso):
 *   1. Configuración  2. Base de datos  3. Migraciones (con verificación de checksum)
 *   4. Datos demo si la base está vacía  5. Servidor HTTP
 */
import http from 'node:http';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { createLogger } from './core/logger.js';
import { openDatabase } from './database/connection.js';
import { migrate } from './database/migrator.js';
import { seedDemoData } from './database/seed/index.js';

const config = loadConfig();
const logger = createLogger(config.logLevel);

try {
  const db = openDatabase(config.dbPath);
  const applied = migrate(db);
  if (applied.length) logger.info(`Migraciones aplicadas: ${applied.join(', ')}`);
  if (seedDemoData(db)) logger.info('Base de datos vacía: se cargaron los datos de demostración.');

  const { handle } = createApp({ db, config, logger });
  http.createServer(handle).listen(config.port, () => {
    logger.info(`CampusIA corriendo en http://localhost:${config.port}`);
  });
} catch (err) {
  logger.error(`No se pudo iniciar CampusIA: ${err.message}`);
  process.exitCode = 1;
}

/**
 * Configuración centralizada. Todas las variables de entorno se leen AQUÍ
 * y en ningún otro archivo. Valores inválidos detienen el arranque.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

function readPort(raw) {
  if (raw === undefined || raw === '') return 3000;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error(`PORT inválido: "${raw}"`);
  return port;
}

/**
 * @param {NodeJS.ProcessEnv} env
 */
export function loadConfig(env = process.env) {
  return Object.freeze({
    port: readPort(env.PORT),
    dbPath: env.DB_PATH || path.join(ROOT, 'data', 'lms.db'),
    publicDir: path.join(ROOT, 'public'),
    logLevel: env.LOG_LEVEL || 'info',
    sessionDays: 7,
    quizPassScore: 70,
  });
}

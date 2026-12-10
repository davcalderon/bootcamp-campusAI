/**
 * Ejecutor de migraciones SQL versionadas.
 *
 * Reglas (verificadas en cada arranque):
 *  - Los archivos se llaman NNN_descripcion.sql y se aplican en orden.
 *  - Una migración aplicada NUNCA se edita ni se borra: se guarda su checksum
 *    y si cambia, la aplicación se niega a arrancar.
 *  - Para cambiar el esquema, crea una migración nueva.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { transaction } from './connection.js';

export const MIGRATIONS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'migrations');
const NAME_RE = /^\d{3}_[a-z0-9_]+\.sql$/;

export class MigrationError extends Error {
  constructor(message) { super(message); this.name = 'MigrationError'; }
}

function checksum(sql) {
  return createHash('sha256').update(sql.replace(/\r\n/g, '\n')).digest('hex');
}

/**
 * Aplica las migraciones pendientes.
 * @param {import('node:sqlite').DatabaseSync} db
 * @param {string} [dir]
 * @returns {string[]} nombres de las migraciones aplicadas en esta ejecución
 */
export function migrate(db, dir = MIGRATIONS_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name TEXT PRIMARY KEY,
    checksum TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`);

  const sqlFiles = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  const invalid = sqlFiles.filter((f) => !NAME_RE.test(f));
  if (invalid.length) throw new MigrationError(`Nombre de migración inválido: ${invalid.join(', ')} (formato: 001_descripcion.sql)`);

  const numbers = sqlFiles.map((f) => f.slice(0, 3));
  const dup = numbers.find((n, i) => numbers.indexOf(n) !== i);
  if (dup) throw new MigrationError(`Hay dos migraciones con el número ${dup}`);

  const applied = new Map(db.prepare('SELECT name, checksum FROM schema_migrations').all().map((r) => [r.name, r.checksum]));
  for (const name of applied.keys()) {
    if (!sqlFiles.includes(name)) throw new MigrationError(`La migración ${name} ya fue aplicada pero el archivo no existe. No borres migraciones aplicadas.`);
  }

  const ran = [];
  for (const file of sqlFiles) {
    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    const sum = checksum(sql);
    if (applied.has(file)) {
      if (applied.get(file) !== sum) {
        throw new MigrationError(`La migración ${file} fue modificada después de aplicarse. Revierte el cambio y crea una migración nueva.`);
      }
      continue;
    }
    transaction(db, () => {
      db.exec(sql);
      db.prepare('INSERT INTO schema_migrations (name, checksum) VALUES (?, ?)').run(file, sum);
    });
    ran.push(file);
  }
  return ran;
}

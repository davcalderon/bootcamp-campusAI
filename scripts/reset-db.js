// Borra la base de datos local; al volver a iniciar se recrea con los datos demo.
import fs from 'node:fs';
import { loadConfig } from '../src/config.js';

const { dbPath } = loadConfig();
try {
  for (const suffix of ['', '-wal', '-shm']) fs.rmSync(dbPath + suffix, { force: true });
  console.log(`Base de datos eliminada (${dbPath}). Ejecuta "npm start" para recrearla con datos demo.`);
} catch (err) {
  if (err.code !== 'EBUSY' && err.code !== 'EPERM') throw err;
  console.error('No se pudo borrar la base de datos: está en uso. Detén el servidor (Ctrl+C) y vuelve a ejecutar "npm run db:reset".');
  process.exitCode = 1;
}

/**
 * Levanta una instancia aislada de la app para cada archivo de test:
 * base de datos en memoria + migraciones + datos demo + servidor en un
 * puerto libre. Nada se comparte entre archivos de test.
 */
import http from 'node:http';
import { createApp } from '../../src/app.js';
import { loadConfig } from '../../src/config.js';
import { createLogger } from '../../src/core/logger.js';
import { openDatabase } from '../../src/database/connection.js';
import { migrate } from '../../src/database/migrator.js';
import { DEMO_USERS, seedDemoData } from '../../src/database/seed/index.js';
import { TestClient } from './test-client.js';

export async function startTestApp({ seed = true } = {}) {
  const db = openDatabase(':memory:');
  migrate(db);
  if (seed) seedDemoData(db);
  const config = { ...loadConfig({}), logLevel: 'silent' };
  const app = createApp({ db, config, logger: createLogger('silent') });
  const server = http.createServer(app.handle);
  await new Promise((resolve) => server.listen(0, resolve));
  const baseUrl = `http://localhost:${server.address().port}`;

  return {
    db,
    baseUrl,
    router: app.router,
    services: app.services,
    /** Cliente HTTP anónimo. */
    client: () => new TestClient(baseUrl),
    /** Cliente con sesión iniciada como un usuario demo: 'student' | 'instructor' | 'admin'. */
    async loginAs(role) {
      const c = new TestClient(baseUrl);
      const { email, password } = DEMO_USERS[role];
      const res = await c.post('/api/auth/login', { email, password });
      if (res.status !== 200) throw new Error(`No se pudo iniciar sesión como ${role}: ${res.body.error}`);
      return c;
    },
    async close() {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
      db.close();
    },
  };
}

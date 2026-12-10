import assert from 'node:assert/strict';
import { it } from 'node:test';

it('al recargar una ruta privada con sesión activa, conserva la sesión y muestra la página', { timeout: 2000 }, async (t) => {
  const nav = Promise.withResolvers();
  const page = Promise.withResolvers();
  const elements = {
    nav: { set innerHTML(html) { nav.resolve(html); } },
    app: { set innerHTML(html) { page.resolve(html); } },
    'search-form': {},
    'modal-root': {},
  };
  globalThis.document = { getElementById: (id) => elements[id], querySelector: () => null };
  globalThis.location = { hash: '#/mi-aprendizaje' };
  globalThis.window = { addEventListener() {}, scrollTo() {} };
  t.after(() => {
    delete globalThis.document;
    delete globalThis.location;
    delete globalThis.window;
  });
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url === '/api/me') return Response.json({ user: { id: 1, name: 'Ana Estudiante', email: 'ana@example.test', role: 'student' } });
    if (url === '/api/my/courses') return Response.json([]);
    throw new Error(`Solicitud inesperada: ${url}`);
  });

  await import('../../public/js/main.js');

  assert.match(await nav.promise, /href="#\/mi-aprendizaje"/);
  assert.equal(location.hash, '#/mi-aprendizaje');
  assert.match(await page.promise, /<h1>Mi aprendizaje<\/h1>/);
});

import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createUser } from '../helpers/factories.js';
import { startTestApp } from '../helpers/test-app.js';

describe('admin', () => {
  let app;
  before(async () => { app = await startTestApp(); });
  after(() => app.close());

  it('solo el admin accede', async () => {
    assert.equal((await (await app.loginAs('instructor')).get('/api/admin/users')).status, 403);
    assert.equal((await app.client().get('/api/admin/stats')).status, 401);
  });

  it('devuelve métricas y usuarios', async () => {
    const admin = await app.loginAs('admin');
    const stats = (await admin.get('/api/admin/stats')).body;
    assert.equal(stats.courses, 3);
    assert.ok((await admin.get('/api/admin/users')).body.length >= 3);
  });

  it('cambia roles, pero no el propio ni a un rol inexistente', async () => {
    const admin = await app.loginAs('admin');
    const u = await createUser(app);
    assert.equal((await admin.put(`/api/admin/users/${u.user.id}`, { role: 'instructor' })).status, 200);
    assert.equal((await u.get('/api/instructor/courses')).status, 200);
    assert.equal((await admin.put(`/api/admin/users/${u.user.id}`, { role: 'superadmin' })).status, 400);
    const me = (await admin.get('/api/me')).body.user;
    assert.equal((await admin.put(`/api/admin/users/${me.id}`, { role: 'student' })).status, 400);
    assert.equal((await admin.put('/api/admin/users/99999', { role: 'student' })).status, 404);
  });
});

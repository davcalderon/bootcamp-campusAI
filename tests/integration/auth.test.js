import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { startTestApp } from '../helpers/test-app.js';

describe('auth', () => {
  let app;
  before(async () => { app = await startTestApp(); });
  after(() => app.close());

  it('registra un estudiante, inicia sesión y devuelve /api/me', async () => {
    const c = app.client();
    const reg = await c.post('/api/auth/register', { name: 'Ana Prueba', email: 'ANA@test.local', password: 'secreta123' });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.user.role, 'student');
    assert.equal(reg.body.user.email, 'ana@test.local');
    assert.match(reg.headers.get('set-cookie'), /HttpOnly/);
    const me = await c.get('/api/me');
    assert.equal(me.body.user.name, 'Ana Prueba');
  });

  it('no permite registrarse con un correo existente', async () => {
    const res = await app.client().post('/api/auth/register', { name: 'Otra', email: 'estudiante@campusia.local', password: 'secreta123' });
    assert.equal(res.status, 409);
  });

  it('valida nombre, correo y contraseña', async () => {
    const c = app.client();
    assert.equal((await c.post('/api/auth/register', { name: 'A', email: 'a@b.co', password: 'secreta123' })).status, 400);
    assert.equal((await c.post('/api/auth/register', { name: 'Ana', email: 'no-correo', password: 'secreta123' })).status, 400);
    assert.equal((await c.post('/api/auth/register', { name: 'Ana', email: 'x@b.co', password: 'corta' })).status, 400);
  });

  it('rechaza credenciales incorrectas con 401', async () => {
    const res = await app.client().post('/api/auth/login', { email: 'estudiante@campusia.local', password: 'mala' });
    assert.equal(res.status, 401);
  });

  it('logout invalida la sesión', async () => {
    const c = await app.loginAs('student');
    await c.post('/api/auth/logout');
    assert.equal((await c.get('/api/me')).body.user, null);
  });

  it('una cookie inventada no autentica', async () => {
    const c = app.client();
    c.cookie = 'sid=inventada';
    assert.equal((await c.get('/api/my/courses')).status, 401);
  });

  it('actualiza el nombre y cambia la contraseña verificando la actual', async () => {
    const c = app.client();
    await c.post('/api/auth/register', { name: 'Perfil', email: 'perfil@test.local', password: 'secreta123' });
    assert.equal((await c.put('/api/me', { name: 'Perfil', current_password: 'mala', new_password: 'nueva12345' })).status, 400);
    assert.equal((await c.put('/api/me', { name: 'Perfil Nuevo', current_password: 'secreta123', new_password: 'nueva12345' })).status, 200);
    assert.equal((await app.client().post('/api/auth/login', { email: 'perfil@test.local', password: 'nueva12345' })).status, 200);
  });

  it('las peticiones que modifican datos exigen JSON (protección CSRF)', async () => {
    const res = await app.client().post('/api/auth/login', 'email=a', { contentType: 'application/x-www-form-urlencoded' });
    assert.equal(res.status, 415);
  });

  it('JSON malformado devuelve 400', async () => {
    assert.equal((await app.client().post('/api/auth/login', '{malo')).status, 400);
  });

  it('una ruta inexistente devuelve 404', async () => {
    assert.equal((await app.client().get('/api/no-existe')).status, 404);
  });
});

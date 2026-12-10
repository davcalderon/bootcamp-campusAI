import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createCourse, createUser, enroll } from '../helpers/factories.js';
import { startTestApp } from '../helpers/test-app.js';

describe('discussions (foro)', () => {
  let app;
  let instructor;
  let courseId;
  before(async () => {
    app = await startTestApp();
    instructor = await createUser(app, { role: 'instructor' });
    ({ courseId } = await createCourse(instructor));
  });
  after(() => app.close());

  it('solo inscritos y gestores pueden leer y publicar', async () => {
    const outsider = await createUser(app);
    assert.equal((await outsider.get(`/api/courses/${courseId}/discussions`)).status, 403);
    assert.equal((await outsider.post(`/api/courses/${courseId}/discussions`, { body: 'Hola' })).status, 403);
  });

  it('publica hilos y respuestas (los hilos más nuevos primero)', async () => {
    const student = await createUser(app);
    await enroll(student, courseId);
    const t1 = (await student.post(`/api/courses/${courseId}/discussions`, { body: 'Primer hilo' })).body.id;
    await student.post(`/api/courses/${courseId}/discussions`, { body: 'Segundo hilo' });
    await instructor.post(`/api/courses/${courseId}/discussions`, { body: 'Respuesta', parent_id: t1 });
    const threads = (await student.get(`/api/courses/${courseId}/discussions`)).body;
    assert.equal(threads[0].body, 'Segundo hilo');
    const first = threads.find((t) => t.id === t1);
    assert.equal(first.replies.length, 1);
    assert.equal(first.replies[0].author_role, 'instructor');
  });

  it('no permite responder a una respuesta ni mensajes vacíos', async () => {
    const student = await createUser(app);
    await enroll(student, courseId);
    const t = (await student.post(`/api/courses/${courseId}/discussions`, { body: 'Hilo' })).body.id;
    const r = (await student.post(`/api/courses/${courseId}/discussions`, { body: 'Resp', parent_id: t })).body.id;
    assert.equal((await student.post(`/api/courses/${courseId}/discussions`, { body: 'Anidada', parent_id: r })).status, 400);
    assert.equal((await student.post(`/api/courses/${courseId}/discussions`, { body: ' ' })).status, 400);
  });

  it('cada quien borra lo suyo; el instructor modera todo', async () => {
    const a = await createUser(app);
    const b = await createUser(app);
    await enroll(a, courseId);
    await enroll(b, courseId);
    const post = (await a.post(`/api/courses/${courseId}/discussions`, { body: 'De A' })).body.id;
    assert.equal((await b.delete(`/api/discussions/${post}`)).status, 403);
    assert.equal((await instructor.delete(`/api/discussions/${post}`)).status, 200);
  });
});

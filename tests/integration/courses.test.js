import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createCourse, createUser } from '../helpers/factories.js';
import { startTestApp } from '../helpers/test-app.js';

describe('courses: catálogo', () => {
  let app;
  before(async () => { app = await startTestApp(); });
  after(() => app.close());

  it('lista los cursos publicados sin sesión', async () => {
    const res = await app.client().get('/api/courses');
    assert.equal(res.status, 200);
    assert.ok(res.body.length >= 3);
    assert.ok(res.body.every((c) => c.published === 1));
    assert.ok(res.body.every((c) => c.enrolled === false));
  });

  it('busca por texto y filtra por categoría', async () => {
    const q = await app.client().get('/api/courses?q=pandas');
    assert.deepEqual(q.body.map((c) => c.title), ['Python para análisis de datos']);
    const cat = await app.client().get(`/api/courses?category=${encodeURIComponent('Productividad')}`);
    assert.equal(cat.body.length, 1);
  });

  it('marca los cursos inscritos y su progreso', async () => {
    const student = await app.loginAs('student');
    const ai = (await student.get('/api/courses')).body.find((c) => c.title.includes('Inteligencia'));
    assert.equal(ai.enrolled, true);
    assert.equal(ai.progress, 25);
  });

  it('expone las categorías publicadas', async () => {
    const res = await app.client().get('/api/categories');
    assert.deepEqual(res.body, ['Datos', 'Inteligencia Artificial', 'Productividad']);
  });
});

describe('courses: gestión', () => {
  let app;
  let instructor;
  before(async () => {
    app = await startTestApp();
    instructor = await createUser(app, { role: 'instructor' });
  });
  after(() => app.close());

  it('un instructor crea un curso (201) que nace como borrador por defecto', async () => {
    const res = await instructor.post('/api/courses', { title: 'Nuevo curso' });
    assert.equal(res.status, 201);
    const catalog = await app.client().get('/api/courses?q=Nuevo curso');
    assert.equal(catalog.body.length, 0);
  });

  it('un curso borrador es invisible (404) para otros, pero visible para su instructor', async () => {
    const { courseId } = await createCourse(instructor, { published: false });
    assert.equal((await (await app.loginAs('student')).get(`/api/courses/${courseId}`)).status, 404);
    assert.equal((await instructor.get(`/api/courses/${courseId}`)).status, 200);
  });

  it('un estudiante no puede crear cursos', async () => {
    const student = await app.loginAs('student');
    assert.equal((await student.post('/api/courses', { title: 'Hack' })).status, 403);
  });

  it('valida el título', async () => {
    assert.equal((await instructor.post('/api/courses', { title: 'ab' })).status, 400);
  });

  it('solo el instructor dueño o un admin pueden editar o borrar', async () => {
    const { courseId } = await createCourse(instructor);
    const other = await createUser(app, { role: 'instructor' });
    assert.equal((await other.put(`/api/courses/${courseId}`, { title: 'Robado' })).status, 403);
    assert.equal((await other.delete(`/api/courses/${courseId}`)).status, 403);
    const admin = await app.loginAs('admin');
    assert.equal((await admin.put(`/api/courses/${courseId}`, { title: 'Editado por admin', published: true })).status, 200);
    assert.equal((await instructor.delete(`/api/courses/${courseId}`)).status, 200);
    assert.equal((await instructor.get(`/api/courses/${courseId}`)).status, 404);
  });

  it('el panel del instructor solo muestra sus cursos; el admin ve todos', async () => {
    const mine = await instructor.get('/api/instructor/courses');
    assert.ok(mine.body.every((c) => c.instructor_id === instructor.user.id));
    const admin = await app.loginAs('admin');
    assert.ok((await admin.get('/api/instructor/courses')).body.length > mine.body.length);
  });

  it('ids inválidos devuelven 400 y cursos inexistentes 404', async () => {
    assert.equal((await app.client().get('/api/courses/abc')).status, 400);
    assert.equal((await app.client().get('/api/courses/99999')).status, 404);
  });
});

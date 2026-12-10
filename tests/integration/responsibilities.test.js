import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { SUBMISSION, completeContent, createCourse, createUser, enroll } from '../helpers/factories.js';
import { startTestApp } from '../helpers/test-app.js';

describe('responsibilities (post-ruta)', () => {
  let app;
  let instructor;
  before(async () => {
    app = await startTestApp();
    instructor = await createUser(app, { role: 'instructor' });
  });
  after(() => app.close());

  async function studentWithFinishedContent(spec = { lessons: 1, responsibilities: 2 }) {
    const course = await createCourse(instructor, spec);
    const student = await createUser(app);
    await enroll(student, course.courseId);
    await completeContent(student, course.courseId);
    return { ...course, student };
  }

  it('están bloqueadas hasta completar todo el contenido', async () => {
    const { courseId, lessonIds, responsibilityIds } = await createCourse(instructor, { lessons: 2, responsibilities: 1 });
    const student = await createUser(app);
    await enroll(student, courseId);
    await student.post(`/api/lessons/${lessonIds[0]}/complete`);
    const view = await student.get(`/api/courses/${courseId}/responsibilities`);
    assert.equal(view.body.unlocked, false);
    assert.equal((await student.post(`/api/responsibilities/${responsibilityIds[0]}/submit`, SUBMISSION)).status, 403);
  });

  it('se desbloquean al completar el contenido y se pueden entregar', async () => {
    const { courseId, responsibilityIds, student } = await studentWithFinishedContent();
    const view = await student.get(`/api/courses/${courseId}/responsibilities`);
    assert.equal(view.body.unlocked, true);
    assert.ok(view.body.contentCompletedAt);
    assert.equal((await student.post(`/api/responsibilities/${responsibilityIds[0]}/submit`, SUBMISSION)).status, 200);
    const after = await student.get(`/api/courses/${courseId}/responsibilities`);
    assert.equal(after.body.items[0].status, 'pending');
    assert.equal(after.body.stats.pending, 1);
  });

  it('valida la entrega (mínimo 20 caracteres, enlace http/https)', async () => {
    const { responsibilityIds, student } = await studentWithFinishedContent();
    assert.equal((await student.post(`/api/responsibilities/${responsibilityIds[0]}/submit`, { content: 'corta' })).status, 400);
    assert.equal((await student.post(`/api/responsibilities/${responsibilityIds[0]}/submit`, { content: SUBMISSION.content, link: 'javascript:x' })).status, 400);
  });

  it('el instructor solicita cambios (feedback obligatorio), el estudiante reenvía y se aprueba', async () => {
    const { courseId, responsibilityIds, student } = await studentWithFinishedContent({ lessons: 1, responsibilities: 1 });
    await student.post(`/api/responsibilities/${responsibilityIds[0]}/submit`, SUBMISSION);
    const [sub] = (await instructor.get(`/api/instructor/submissions?course=${courseId}`)).body;
    assert.equal((await instructor.post(`/api/submissions/${sub.id}/review`, { status: 'changes_requested' })).status, 400);
    await instructor.post(`/api/submissions/${sub.id}/review`, { status: 'changes_requested', feedback: 'Agrega métricas' });
    let view = (await student.get(`/api/courses/${courseId}/responsibilities`)).body;
    assert.equal(view.items[0].status, 'changes_requested');
    assert.equal(view.items[0].feedback, 'Agrega métricas');

    await student.post(`/api/responsibilities/${responsibilityIds[0]}/submit`, { content: 'Versión corregida con métricas de impacto.' });
    view = (await student.get(`/api/courses/${courseId}/responsibilities`)).body;
    assert.equal(view.items[0].status, 'pending');

    await instructor.post(`/api/submissions/${sub.id}/review`, { status: 'approved', feedback: 'Bien' });
    assert.equal((await student.post(`/api/responsibilities/${responsibilityIds[0]}/submit`, SUBMISSION)).status, 400);
  });

  it('los filtros de revisión funcionan y un estudiante no puede revisar', async () => {
    const { responsibilityIds, student } = await studentWithFinishedContent({ lessons: 1, responsibilities: 1 });
    await student.post(`/api/responsibilities/${responsibilityIds[0]}/submit`, SUBMISSION);
    assert.equal((await student.get('/api/instructor/submissions')).status, 403);
    const pending = (await instructor.get('/api/instructor/submissions?status=pending')).body;
    assert.ok(pending.length >= 1);
    assert.ok(pending.every((s) => s.status === 'pending'));
    assert.equal((await student.post(`/api/submissions/${pending[0].id}/review`, { status: 'approved' })).status, 403);
  });

  it('un instructor no ve ni revisa entregas de cursos ajenos', async () => {
    const { responsibilityIds, student } = await studentWithFinishedContent({ lessons: 1, responsibilities: 1 });
    await student.post(`/api/responsibilities/${responsibilityIds[0]}/submit`, SUBMISSION);
    const other = await createUser(app, { role: 'instructor' });
    assert.equal((await other.get('/api/instructor/submissions')).body.length, 0);
    const [sub] = (await instructor.get('/api/instructor/submissions')).body;
    assert.equal((await other.post(`/api/submissions/${sub.id}/review`, { status: 'approved' })).status, 403);
  });

  it('el instructor gestiona responsabilidades: crear, editar, mover, borrar', async () => {
    const { courseId, responsibilityIds } = await createCourse(instructor, { responsibilities: 2 });
    assert.equal((await instructor.put(`/api/responsibilities/${responsibilityIds[0]}`, { title: 'Editada', due_days: 3 })).status, 200);
    await instructor.post(`/api/responsibilities/${responsibilityIds[1]}/move`, { dir: -1 });
    let full = (await instructor.get(`/api/instructor/courses/${courseId}/full`)).body;
    assert.deepEqual(full.responsibilities.map((r) => r.id), [responsibilityIds[1], responsibilityIds[0]]);
    assert.equal(full.responsibilities[1].title, 'Editada');
    await instructor.delete(`/api/responsibilities/${responsibilityIds[1]}`);
    full = (await instructor.get(`/api/instructor/courses/${courseId}/full`)).body;
    assert.equal(full.responsibilities.length, 1);
    assert.equal((await instructor.post(`/api/courses/${courseId}/responsibilities`, { title: '' })).status, 400);
  });
});

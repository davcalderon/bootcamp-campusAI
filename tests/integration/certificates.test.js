import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { SUBMISSION, completeContent, createCourse, createUser, enroll } from '../helpers/factories.js';
import { startTestApp } from '../helpers/test-app.js';

describe('certificates', () => {
  let app;
  let instructor;
  before(async () => {
    app = await startTestApp();
    instructor = await createUser(app, { role: 'instructor' });
  });
  after(() => app.close());

  async function approveAll(courseId) {
    for (const s of (await instructor.get(`/api/instructor/submissions?course=${courseId}`)).body) {
      await instructor.post(`/api/submissions/${s.id}/review`, { status: 'approved' });
    }
  }

  it('un curso sin responsabilidades certifica al completar el contenido', async () => {
    const { courseId } = await createCourse(instructor, { lessons: 1 });
    const student = await createUser(app);
    await enroll(student, courseId);
    await completeContent(student, courseId);
    assert.match((await student.get(`/api/courses/${courseId}`)).body.certificate.code, /^CIA-/);
  });

  it('con responsabilidades, solo certifica cuando TODAS están aprobadas', async () => {
    const { courseId, responsibilityIds } = await createCourse(instructor, { lessons: 1, responsibilities: 2 });
    const student = await createUser(app);
    await enroll(student, courseId);
    await completeContent(student, courseId);
    await student.post(`/api/responsibilities/${responsibilityIds[0]}/submit`, SUBMISSION);
    await approveAll(courseId);
    assert.equal((await student.get(`/api/courses/${courseId}`)).body.certificate, null);
    await student.post(`/api/responsibilities/${responsibilityIds[1]}/submit`, SUBMISSION);
    await approveAll(courseId);
    assert.ok((await student.get(`/api/courses/${courseId}`)).body.certificate);
  });

  it('eliminar la única responsabilidad pendiente certifica a quien ya cumplía el resto', async () => {
    const { courseId, responsibilityIds } = await createCourse(instructor, { lessons: 1, responsibilities: 2 });
    const student = await createUser(app);
    await enroll(student, courseId);
    await completeContent(student, courseId);
    await student.post(`/api/responsibilities/${responsibilityIds[0]}/submit`, SUBMISSION);
    await approveAll(courseId);
    await instructor.delete(`/api/responsibilities/${responsibilityIds[1]}`);
    assert.ok((await student.get(`/api/courses/${courseId}`)).body.certificate);
  });

  it('cualquiera puede verificar un certificado por su código (sin distinguir mayúsculas)', async () => {
    const { courseId } = await createCourse(instructor, { lessons: 1, title: 'Curso Certificable' });
    const student = await createUser(app, { name: 'Persona Certificada' });
    await enroll(student, courseId);
    await completeContent(student, courseId);
    const { code } = (await student.get(`/api/courses/${courseId}`)).body.certificate;
    const res = await app.client().get(`/api/certificates/${code.toLowerCase()}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.student_name, 'Persona Certificada');
    assert.equal(res.body.course_title, 'Curso Certificable');
    assert.equal((await app.client().get('/api/certificates/CIA-FALSO')).status, 404);
  });

  it('no se puede cancelar la inscripción de un curso certificado', async () => {
    const { courseId } = await createCourse(instructor, { lessons: 1 });
    const student = await createUser(app);
    await enroll(student, courseId);
    await completeContent(student, courseId);
    assert.equal((await student.delete(`/api/courses/${courseId}/enroll`)).status, 409);
  });
});

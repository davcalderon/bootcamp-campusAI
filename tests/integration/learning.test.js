import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createCourse, createUser, enroll, question } from '../helpers/factories.js';
import { startTestApp } from '../helpers/test-app.js';

describe('learning', () => {
  let app;
  let instructor;
  before(async () => {
    app = await startTestApp();
    instructor = await createUser(app, { role: 'instructor' });
  });
  after(() => app.close());

  it('para ver una lección hay que estar inscrito', async () => {
    const { courseId, lessonIds } = await createCourse(instructor);
    const student = await createUser(app);
    assert.equal((await student.get(`/api/lessons/${lessonIds[0]}`)).status, 403);
    await enroll(student, courseId);
    assert.equal((await student.get(`/api/lessons/${lessonIds[0]}`)).status, 200);
  });

  it('sin sesión no se puede inscribir', async () => {
    const { courseId } = await createCourse(instructor);
    assert.equal((await app.client().post(`/api/courses/${courseId}/enroll`)).status, 401);
  });

  it('inscribirse dos veces es idempotente', async () => {
    const { courseId } = await createCourse(instructor);
    const student = await createUser(app);
    await enroll(student, courseId);
    await enroll(student, courseId);
    assert.equal((await student.get('/api/my/courses')).body.length, 1);
  });

  it('el estudiante inscrito puede abrir cualquier lección del curso (navegación libre)', async () => {
    const { courseId, lessonIds } = await createCourse(instructor, { lessons: 3 });
    const student = await createUser(app);
    await enroll(student, courseId);
    const last = await student.get(`/api/lessons/${lessonIds[2]}`);
    assert.equal(last.status, 200);
    assert.equal((await student.post(`/api/lessons/${lessonIds[2]}/complete`)).status, 200);
  });

  it('completar lecciones actualiza el progreso y al 100% marca el curso como completado', async () => {
    const { courseId, lessonIds } = await createCourse(instructor, { lessons: 2 });
    const student = await createUser(app);
    await enroll(student, courseId);
    const first = await student.post(`/api/lessons/${lessonIds[0]}/complete`);
    assert.deepEqual(first.body.progress, { total: 2, done: 1, percent: 50, finished: false });
    const second = await student.post(`/api/lessons/${lessonIds[1]}/complete`);
    assert.equal(second.body.progress.finished, true);
    const my = (await student.get('/api/my/courses')).body[0];
    assert.equal(my.progress.percent, 100);
  });

  it('un quiz no se completa con /complete', async () => {
    const { courseId, quizIds } = await createCourse(instructor, { lessons: 0, quizzes: [{ questions: [question(1)] }] });
    const student = await createUser(app);
    await enroll(student, courseId);
    assert.equal((await student.post(`/api/lessons/${quizIds[0]}/complete`)).status, 400);
  });

  for (const { actor, role, managesCourse } of [
    { actor: 'el estudiante inscrito', role: 'student', managesCourse: false },
    { actor: 'el instructor ajeno inscrito', role: 'instructor', managesCourse: false },
    { actor: 'el instructor dueño', role: 'owner', managesCourse: true },
    { actor: 'el administrador', role: 'admin', managesCourse: true },
  ]) {
    const visibility = managesCourse ? 'recibe' : 'no recibe';
    it(`${actor} ${visibility} la clave al abrir el quiz`, async () => {
      const questions = [question(1), question(2)];
      const { courseId, quizIds } = await createCourse(instructor, { lessons: 0, quizzes: [{ questions }] });
      const client = role === 'owner' ? instructor : await createUser(app, { role });
      if (!managesCourse) await enroll(client, courseId);

      const res = await client.get(`/api/lessons/${quizIds[0]}`);
      assert.equal(res.status, 200);
      assert.deepEqual(res.body.questions.map((q) => [q.question, q.options]), questions.map((q) => [q.question, q.options]));
      res.body.questions.forEach((q, i) => {
        for (const field of ['correct_index', 'explanation']) {
          assert.equal(Object.hasOwn(q, field), managesCourse, `${actor} ${visibility} el campo ${field}`);
          if (managesCourse) assert.equal(q[field], questions[i][field]);
        }
      });
    });
  }

  for (const { correct, score, passed } of [
    { correct: 7, score: 70, passed: true },
    { correct: 6, score: 60, passed: false },
  ]) {
    const result = passed ? 'aprueba y completa' : 'reprueba y no completa';
    it(`con ${score} % ${result} la lección del quiz`, async () => {
      const questions = Array.from({ length: 10 }, () => question(0));
      const { courseId, quizIds } = await createCourse(instructor, { lessons: 0, quizzes: [{ questions }] });
      const student = await createUser(app);
      await enroll(student, courseId);

      const answers = questions.map((_, i) => (i < correct ? 0 : 1));
      const res = await student.post(`/api/lessons/${quizIds[0]}/quiz`, { answers });
      assert.equal(res.status, 200);
      assert.equal(res.body.score, score);
      assert.equal(res.body.passed, passed, `El resultado de aprobación con ${score} % no coincide`);
      assert.equal(res.body.progress.finished, passed);
      const lesson = await student.get(`/api/lessons/${quizIds[0]}`);
      assert.equal(lesson.status, 200);
      assert.equal(lesson.body.completed, passed);
    });
  }

  it('un quiz con todas las respuestas correctas se aprueba y cuenta como lección completada', async () => {
    const { courseId, quizIds } = await createCourse(instructor, { lessons: 0, quizzes: [{ questions: [question(1), question(2)] }] });
    const student = await createUser(app);
    await enroll(student, courseId);
    const res = await student.post(`/api/lessons/${quizIds[0]}/quiz`, { answers: [1, 2] });
    assert.equal(res.status, 200);
    assert.equal(res.body.score, 100);
    assert.equal(res.body.passed, true);
    assert.equal(res.body.progress.finished, true);
  });

  it('un quiz reprobado no completa la lección y devuelve la retroalimentación', async () => {
    const questions = [question(0), question(0), question(0)];
    const { courseId, quizIds } = await createCourse(instructor, { lessons: 0, quizzes: [{ questions }] });
    const student = await createUser(app);
    await enroll(student, courseId);
    const res = await student.post(`/api/lessons/${quizIds[0]}/quiz`, { answers: [0, 1, 1] });
    assert.equal(res.body.score, 33);
    assert.equal(res.body.passed, false);
    assert.deepEqual(res.body.results.map((r) => r.correct), [true, false, false]);
    assert.ok(res.body.results.every((r) => r.correct_index === 0));
    assert.deepEqual(res.body.results.map((r) => r.explanation), questions.map((q) => q.explanation));
    const lesson = await student.get(`/api/lessons/${quizIds[0]}`);
    assert.equal(lesson.body.completed, false);
    assert.equal(lesson.body.attempts, 1);
    assert.equal(lesson.body.bestScore, 33);
  });

  it('exige responder todas las preguntas del quiz', async () => {
    const { courseId, quizIds } = await createCourse(instructor, { lessons: 0, quizzes: [{ questions: [question(0), question(0)] }] });
    const student = await createUser(app);
    await enroll(student, courseId);
    assert.equal((await student.post(`/api/lessons/${quizIds[0]}/quiz`, { answers: [0] })).status, 400);
    assert.equal((await student.post(`/api/lessons/${quizIds[0]}/quiz`, { answers: [0, null] })).status, 400);
  });

  it('el instructor ve el progreso de sus estudiantes; otros instructores no', async () => {
    const { courseId, lessonIds } = await createCourse(instructor, { lessons: 2 });
    const student = await createUser(app);
    await enroll(student, courseId);
    await student.post(`/api/lessons/${lessonIds[0]}/complete`);
    const list = await instructor.get(`/api/instructor/courses/${courseId}/students`);
    assert.equal(list.body.length, 1);
    assert.equal(list.body[0].progress.percent, 50);
    const other = await createUser(app, { role: 'instructor' });
    assert.equal((await other.get(`/api/instructor/courses/${courseId}/students`)).status, 403);
  });

  it('cancelar la inscripción quita el curso de "mi aprendizaje"', async () => {
    const { courseId } = await createCourse(instructor);
    const student = await createUser(app);
    await enroll(student, courseId);
    assert.equal((await student.delete(`/api/courses/${courseId}/enroll`)).status, 200);
    assert.equal((await student.get('/api/my/courses')).body.length, 0);
  });
});

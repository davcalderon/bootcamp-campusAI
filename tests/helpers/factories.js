/**
 * Factories de datos de prueba. Crean todo a través de la API (como lo haría
 * un usuario real), salvo el rol, que se fija directo en la base.
 * Usa valores únicos para que los tests sean independientes entre sí.
 */
import assert from 'node:assert/strict';
import { TestClient } from './test-client.js';

let counter = 0;
const unique = () => `${Date.now().toString(36)}${(counter++).toString(36)}`;

function ok(res, expected = [200, 201]) {
  assert.ok(expected.includes(res.status), `Respuesta inesperada ${res.status}: ${JSON.stringify(res.body)}`);
  return res.body;
}

/** Registra un usuario nuevo y devuelve un cliente con su sesión. */
export async function createUser(app, { role = 'student', name } = {}) {
  const client = new TestClient(app.baseUrl);
  const id = unique();
  const body = ok(await client.post('/api/auth/register', { name: name || `Usuario ${id}`, email: `u${id}@test.local`, password: 'password123' }));
  if (role !== 'student') {
    app.db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, body.user.id);
    client.user = { ...body.user, role };
  }
  return client;
}

/**
 * Crea un curso publicado con contenido.
 * @param {TestClient} instructor
 * @param {{lessons?: number, quizzes?: Array<{questions: Array}>, responsibilities?: number, published?: boolean}} spec
 */
export async function createCourse(instructor, { lessons = 1, quizzes = [], responsibilities = 0, published = true, title } = {}) {
  const { id: courseId } = ok(await instructor.post('/api/courses', { title: title || `Curso ${unique()}`, published, category: 'Pruebas' }));
  const { id: moduleId } = ok(await instructor.post(`/api/courses/${courseId}/modules`, { title: 'Módulo 1' }));
  const lessonIds = [];
  for (let i = 0; i < lessons; i++) {
    lessonIds.push(ok(await instructor.post(`/api/modules/${moduleId}/lessons`, { title: `Lectura ${i + 1}`, type: 'reading', content: 'Contenido' })).id);
  }
  const quizIds = [];
  for (const [i, quiz] of quizzes.entries()) {
    quizIds.push(ok(await instructor.post(`/api/modules/${moduleId}/lessons`, { title: `Quiz ${i + 1}`, type: 'quiz', questions: quiz.questions })).id);
  }
  const responsibilityIds = [];
  for (let i = 0; i < responsibilities; i++) {
    responsibilityIds.push(ok(await instructor.post(`/api/courses/${courseId}/responsibilities`, { title: `Responsabilidad ${i + 1}`, deliverable: 'Un enlace' })).id);
  }
  return { courseId, moduleId, lessonIds, quizIds, responsibilityIds };
}

/** Pregunta con `n` opciones donde la correcta es `correct`. */
export function question(correct = 0, n = 3) {
  return { question: `Pregunta ${unique()}`, options: Array.from({ length: n }, (_, i) => `Opción ${i + 1}`), correct_index: correct, explanation: 'Porque sí' };
}

export async function enroll(student, courseId) {
  return ok(await student.post(`/api/courses/${courseId}/enroll`));
}

/** Completa todas las lecturas y aprueba todos los quizzes (respondiendo bien). */
export async function completeContent(student, courseId, answerKey = {}) {
  const overview = ok(await student.get(`/api/courses/${courseId}`));
  for (const mod of overview.modules) {
    for (const lesson of mod.lessons) {
      if (lesson.completed) continue;
      if (lesson.type === 'quiz') {
        const answers = answerKey[lesson.id];
        assert.ok(answers, `Falta la clave de respuestas para el quiz ${lesson.id}`);
        ok(await student.post(`/api/lessons/${lesson.id}/quiz`, { answers }));
      } else {
        ok(await student.post(`/api/lessons/${lesson.id}/complete`));
      }
    }
  }
}

export const SUBMISSION = { content: 'Esta es mi entrega con suficiente detalle para revisar.', link: 'https://example.com/entrega' };

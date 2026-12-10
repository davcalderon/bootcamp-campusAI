import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { completeContent, createCourse, createUser, enroll } from '../helpers/factories.js';
import { startTestApp } from '../helpers/test-app.js';

describe('reviews (reseñas y calificaciones)', () => {
  let app;
  let instructor;
  before(async () => {
    app = await startTestApp();
    instructor = await createUser(app, { role: 'instructor', name: 'Profe Reseñas' });
  });
  after(() => app.close());

  /** Estudiante nuevo, inscrito y con el 100 % del contenido completado. */
  async function graduate(courseId, name) {
    const student = await createUser(app, { name });
    await enroll(student, courseId);
    await completeContent(student, courseId);
    return student;
  }

  const review = (client, courseId, body) => client.put(`/api/courses/${courseId}/reviews/me`, body);

  // ---- crear y actualizar ---------------------------------------------------
  it('el estudiante que terminó el curso crea su reseña (201) y aparece en la lista', async () => {
    const { courseId } = await createCourse(instructor);
    const student = await graduate(courseId, 'Ana Reseña');
    const res = await review(student, courseId, { rating: 5, comment: 'Excelente' });
    assert.equal(res.status, 201);
    assert.equal(res.body.rating, 5);
    assert.equal(res.body.comment, 'Excelente');

    const list = await app.client().get(`/api/courses/${courseId}/reviews`);
    assert.equal(list.status, 200);
    assert.equal(list.body.count, 1);
    assert.equal(list.body.average, 5);
    const [item] = list.body.items;
    assert.equal(item.author, 'Ana Reseña');
    assert.equal(item.rating, 5);
    assert.equal(item.comment, 'Excelente');
    assert.ok(item.created_at && item.updated_at);
  });

  it('repetir el PUT actualiza la reseña existente (200) sin crear duplicados', async () => {
    const { courseId } = await createCourse(instructor);
    const student = await graduate(courseId);
    assert.equal((await review(student, courseId, { rating: 2, comment: 'Regular' })).status, 201);
    const res = await review(student, courseId, { rating: 4, comment: 'Mejor de lo que pensé' });
    assert.equal(res.status, 200);
    const list = (await app.client().get(`/api/courses/${courseId}/reviews`)).body;
    assert.equal(list.count, 1);
    assert.equal(list.items[0].rating, 4);
    assert.equal(list.items[0].comment, 'Mejor de lo que pensé');
  });

  it('el comentario es opcional (queda vacío)', async () => {
    const { courseId } = await createCourse(instructor);
    const student = await graduate(courseId);
    const res = await review(student, courseId, { rating: 3 });
    assert.equal(res.status, 201);
    assert.equal(res.body.comment, '');
  });

  // ---- permisos ---------------------------------------------------------------
  it('sin sesión no se puede reseñar (401)', async () => {
    const { courseId } = await createCourse(instructor);
    assert.equal((await review(app.client(), courseId, { rating: 5 })).status, 401);
  });

  it('el estudiante inscrito que no terminó el curso recibe 403 "Completa el curso para calificarlo"', async () => {
    const { courseId } = await createCourse(instructor, { lessons: 2 });
    const student = await createUser(app);
    await enroll(student, courseId);
    const res = await review(student, courseId, { rating: 5 });
    assert.equal(res.status, 403);
    assert.equal(res.body.error, 'Completa el curso para calificarlo');
  });

  it('quien no está inscrito no puede reseñar (403)', async () => {
    const { courseId } = await createCourse(instructor);
    const student = await createUser(app);
    const res = await review(student, courseId, { rating: 5 });
    assert.equal(res.status, 403);
    assert.equal(res.body.error, 'Completa el curso para calificarlo');
  });

  it('solo un estudiante puede reseñar: un admin inscrito que terminó el curso recibe 403', async () => {
    const { courseId } = await createCourse(instructor);
    const admin = await createUser(app, { role: 'admin' });
    await enroll(admin, courseId);
    await completeContent(admin, courseId);
    const res = await review(admin, courseId, { rating: 5 });
    assert.equal(res.status, 403);
    assert.equal(res.body.error, 'Solo los estudiantes pueden calificar cursos');
    assert.equal((await app.client().get(`/api/courses/${courseId}/reviews`)).body.count, 0);
  });

  it('un instructor que terminó el curso de otro instructor tampoco puede reseñarlo (403)', async () => {
    const { courseId } = await createCourse(instructor);
    const otherInstructor = await createUser(app, { role: 'instructor' });
    await enroll(otherInstructor, courseId);
    await completeContent(otherInstructor, courseId);
    assert.equal((await review(otherInstructor, courseId, { rating: 5 })).status, 403);
  });

  it('el dueño del curso no lo reseña aunque un admin le cambie el rol a student (403)', async () => {
    const owner = await createUser(app, { role: 'instructor' });
    const { courseId } = await createCourse(owner);
    app.db.prepare("UPDATE users SET role = 'student' WHERE id = ?").run(owner.user.id);
    await enroll(owner, courseId);
    await completeContent(owner, courseId);
    const res = await review(owner, courseId, { rating: 5 });
    assert.equal(res.status, 403);
    assert.equal(res.body.error, 'No puedes calificar tu propio curso');
  });

  it('el instructor no puede reseñar su propio curso (403)', async () => {
    const { courseId } = await createCourse(instructor);
    assert.equal((await review(instructor, courseId, { rating: 5 })).status, 403);
  });

  // ---- recursos inexistentes e ids inválidos -----------------------------
  it('curso inexistente o no publicado: 404; id inválido: 400', async () => {
    const student = await createUser(app);
    assert.equal((await review(student, 999999, { rating: 5 })).status, 404);
    assert.equal((await app.client().get('/api/courses/999999/reviews')).status, 404);
    assert.equal((await review(student, 'abc', { rating: 5 })).status, 400);
    assert.equal((await app.client().get('/api/courses/abc/reviews')).status, 400);

    const { courseId } = await createCourse(instructor, { published: false });
    assert.equal((await app.client().get(`/api/courses/${courseId}/reviews`)).status, 404);
    assert.equal((await review(student, courseId, { rating: 5 })).status, 404);
    assert.equal((await instructor.get(`/api/courses/${courseId}/reviews`)).status, 200);
  });

  // ---- validaciones de entrada -------------------------------------------
  it('rating debe ser un entero de 1 a 5 (0, 6, 3.5, "cinco" o ausente → 400)', async () => {
    const { courseId } = await createCourse(instructor);
    const student = await graduate(courseId);
    for (const rating of [0, 6, 3.5, 'cinco', undefined, null, '4']) {
      const res = await review(student, courseId, { rating, comment: 'x' });
      assert.equal(res.status, 400, `rating ${JSON.stringify(rating)} debería dar 400`);
    }
    assert.equal((await app.client().get(`/api/courses/${courseId}/reviews`)).body.count, 0);
  });

  it('el comentario admite hasta 1000 caracteres (1001 → 400)', async () => {
    const { courseId } = await createCourse(instructor);
    const student = await graduate(courseId);
    assert.equal((await review(student, courseId, { rating: 4, comment: 'a'.repeat(1001) })).status, 400);
    assert.equal((await review(student, courseId, { rating: 4, comment: 'a'.repeat(1000) })).status, 201);
  });

  // ---- lista y promedio ----------------------------------------------------
  it('sin reseñas el promedio es null y la lista está vacía', async () => {
    const { courseId } = await createCourse(instructor);
    const res = await app.client().get(`/api/courses/${courseId}/reviews`);
    assert.deepEqual(res.body, { average: null, count: 0, items: [] });
  });

  it('el promedio se redondea a 1 decimal y las más recientes van primero', async () => {
    const { courseId } = await createCourse(instructor);
    for (const [name, rating] of [['Primera', 5], ['Segunda', 4], ['Tercera', 4]]) {
      assert.equal((await review(await graduate(courseId, name), courseId, { rating })).status, 201);
    }
    const res = (await app.client().get(`/api/courses/${courseId}/reviews`)).body;
    assert.equal(res.count, 3);
    assert.equal(res.average, 4.3);
    assert.deepEqual(res.items.map((i) => i.author), ['Tercera', 'Segunda', 'Primera']);
  });

  it('marca como "mine" solo la reseña del usuario actual y nunca expone correos', async () => {
    const { courseId } = await createCourse(instructor);
    const ana = await graduate(courseId, 'Ana');
    const beto = await graduate(courseId, 'Beto');
    await review(ana, courseId, { rating: 5 });
    await review(beto, courseId, { rating: 3 });

    const asAna = (await ana.get(`/api/courses/${courseId}/reviews`)).body;
    assert.deepEqual(asAna.items.map((i) => [i.author, i.mine]), [['Beto', false], ['Ana', true]]);
    const anonymous = (await app.client().get(`/api/courses/${courseId}/reviews`)).body;
    assert.ok(anonymous.items.every((i) => i.mine === false));
    assert.doesNotMatch(JSON.stringify(asAna), /@/);
    assert.ok(asAna.items.every((i) => !('user_id' in i) && !('email' in i)));
  });

  // ---- borrar la propia ------------------------------------------------------
  it('el autor borra su reseña; si no tiene, 404; sin sesión, 401', async () => {
    const { courseId } = await createCourse(instructor);
    const student = await graduate(courseId);
    await review(student, courseId, { rating: 2 });
    assert.equal((await app.client().delete(`/api/courses/${courseId}/reviews/me`)).status, 401);
    assert.equal((await student.delete(`/api/courses/${courseId}/reviews/me`)).status, 200);
    assert.equal((await app.client().get(`/api/courses/${courseId}/reviews`)).body.count, 0);
    assert.equal((await student.delete(`/api/courses/${courseId}/reviews/me`)).status, 404);
  });

  // ---- moderación ------------------------------------------------------------
  it('el instructor del curso y el admin moderan; otro instructor o un estudiante no (403)', async () => {
    const { courseId } = await createCourse(instructor);
    const author = await graduate(courseId);
    const other = await graduate(courseId);
    await review(author, courseId, { rating: 1, comment: 'spam' });
    await review(other, courseId, { rating: 4 });
    const ids = (await app.client().get(`/api/courses/${courseId}/reviews`)).body.items.map((i) => i.id);

    const otherInstructor = await createUser(app, { role: 'instructor' });
    assert.equal((await otherInstructor.delete(`/api/reviews/${ids[0]}`)).status, 403);
    assert.equal((await author.delete(`/api/reviews/${ids[0]}`)).status, 403);
    assert.equal((await app.client().delete(`/api/reviews/${ids[0]}`)).status, 401);

    assert.equal((await instructor.delete(`/api/reviews/${ids[0]}`)).status, 200);
    const admin = await app.loginAs('admin');
    assert.equal((await admin.delete(`/api/reviews/${ids[1]}`)).status, 200);
    assert.equal((await app.client().get(`/api/courses/${courseId}/reviews`)).body.count, 0);
  });

  it('moderar una reseña inexistente da 404 y un id inválido 400', async () => {
    assert.equal((await instructor.delete('/api/reviews/999999')).status, 404);
    assert.equal((await instructor.delete('/api/reviews/abc')).status, 400);
  });

  // ---- catálogo ------------------------------------------------------------
  it('el catálogo y la ficha del curso incluyen rating_average y rating_count', async () => {
    const { courseId } = await createCourse(instructor, { title: `Curso con reseñas ${Date.now()}` });
    await review(await graduate(courseId), courseId, { rating: 5 });
    await review(await graduate(courseId), courseId, { rating: 2 });

    const card = (await app.client().get('/api/courses')).body.find((c) => c.id === courseId);
    assert.equal(card.rating_average, 3.5);
    assert.equal(card.rating_count, 2);
    const detail = (await app.client().get(`/api/courses/${courseId}`)).body.course;
    assert.equal(detail.rating_average, 3.5);
    assert.equal(detail.rating_count, 2);

    const { courseId: empty } = await createCourse(instructor);
    const emptyCard = (await app.client().get('/api/courses')).body.find((c) => c.id === empty);
    assert.equal(emptyCard.rating_average, null);
    assert.equal(emptyCard.rating_count, 0);
  });

  it('borrar el curso borra sus reseñas (ON DELETE CASCADE)', async () => {
    const { courseId } = await createCourse(instructor);
    await review(await graduate(courseId), courseId, { rating: 5 });
    assert.equal((await instructor.delete(`/api/courses/${courseId}`)).status, 200);
    assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM reviews WHERE course_id = ?').get(courseId).n, 0);
  });
});

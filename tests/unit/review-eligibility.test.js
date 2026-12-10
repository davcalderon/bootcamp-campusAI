/** La ficha del curso muestra el formulario de reseña con las mismas reglas que ReviewService.upsertMine. */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { canReview } from '../../public/js/core/reviews.js';

const course = { instructor_id: 10 };
const finished = { finished: true };

describe('canReview (formulario de reseña en la ficha)', () => {
  it('lo ve un estudiante que terminó el curso', () => {
    assert.equal(canReview({ id: 1, role: 'student' }, course, finished), true);
  });

  it('no lo ve un estudiante que no terminó, ni un visitante', () => {
    assert.equal(canReview({ id: 1, role: 'student' }, course, { finished: false }), false);
    assert.equal(canReview({ id: 1, role: 'student' }, course, null), false);
    assert.equal(canReview(null, course, finished), false);
  });

  it('no lo ve un admin ni un instructor aunque hayan terminado', () => {
    assert.equal(canReview({ id: 2, role: 'admin' }, course, finished), false);
    assert.equal(canReview({ id: 3, role: 'instructor' }, course, finished), false);
  });

  it('no lo ve el dueño del curso aunque su rol haya cambiado a student', () => {
    assert.equal(canReview({ id: 10, role: 'student' }, course, finished), false);
  });
});

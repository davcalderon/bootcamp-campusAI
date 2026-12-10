/** Validación de reseñas. */
import { ValidationError } from '../../core/errors.js';
import * as v from '../../core/validation.js';

/**
 * rating: entero estricto de 1 a 5. No se usa v.integer porque no lanza error
 * (acotaría 6 → 5 o convertiría "4" en 4); la regla exige 400 en esos casos.
 */
export function parseReviewInput(body) {
  const { rating } = body;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ValidationError('La calificación debe ser un número entero de 1 a 5');
  }
  return { rating, comment: v.text(body.comment, { field: 'Comentario', max: 1000 }) };
}

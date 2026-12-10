/** Validación de responsabilidades post-ruta, entregas y revisiones. */
import { ValidationError } from '../../core/errors.js';
import * as v from '../../core/validation.js';

export const REVIEW_STATUSES = ['approved', 'changes_requested'];
export const SUBMISSION_FILTERS = ['pending', 'approved', 'changes_requested', 'all'];

export function parseResponsibilityInput(body) {
  return {
    title: v.text(body.title, { field: 'Título', required: true, max: 200 }),
    description: v.text(body.description, { field: 'Descripción', max: 10000 }),
    deliverable: v.text(body.deliverable, { field: 'Entregable', max: 2000 }),
    due_days: v.integer(body.due_days, { min: 1, max: 365, fallback: 14 }),
  };
}

export function parseSubmissionInput(body) {
  return {
    content: v.text(body.content, { field: 'Descripción de la entrega', required: true, min: 20, max: 20000 }),
    link: v.optionalUrl(body.link, 'Enlace'),
  };
}

export function parseReviewInput(body) {
  if (!REVIEW_STATUSES.includes(body.status)) throw new ValidationError('Estado de revisión inválido');
  return {
    status: body.status,
    feedback: v.text(body.feedback, { field: 'Retroalimentación', max: 5000, required: body.status === 'changes_requested' }),
  };
}

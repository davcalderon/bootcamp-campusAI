/** Validación de módulos, lecciones y preguntas de quiz. */
import { ValidationError } from '../../core/errors.js';
import * as v from '../../core/validation.js';

export const LESSON_TYPES = ['reading', 'video', 'quiz'];

export function parseModuleInput(body) {
  return { title: v.text(body.title, { field: 'Título', required: true, max: 200 }) };
}

export function parseLessonInput(body) {
  return {
    title: v.text(body.title, { field: 'Título', required: true, max: 200 }),
    type: v.oneOf(body.type, LESSON_TYPES, 'reading'),
    content: v.text(body.content, { field: 'Contenido', max: 100000 }),
    video_url: v.optionalUrl(body.video_url, 'URL del video'),
    duration_min: v.integer(body.duration_min, { min: 1, max: 600, fallback: 5 }),
  };
}

/** Un quiz necesita ≥1 pregunta, cada una con ≥2 opciones y una respuesta válida. */
export function parseQuestions(raw) {
  if (!Array.isArray(raw) || raw.length === 0) throw new ValidationError('Un quiz debe tener al menos una pregunta');
  return raw.map((q, i) => {
    const question = v.text(q?.question, { field: `Pregunta ${i + 1}`, required: true, max: 1000 });
    const options = (Array.isArray(q.options) ? q.options : []).map((o) => String(o ?? '').trim()).filter(Boolean);
    if (options.length < 2) throw new ValidationError(`La pregunta ${i + 1} necesita al menos 2 opciones`);
    const correct = v.integer(q.correct_index, { fallback: -1 });
    if (correct < 0 || correct >= options.length) throw new ValidationError(`La pregunta ${i + 1} tiene una respuesta correcta inválida`);
    return { question, options, correct_index: correct, explanation: v.text(q.explanation, { field: 'Explicación', max: 2000 }) };
  });
}

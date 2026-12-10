/** Validación y normalización de los datos de entrada de cursos. */
import * as v from '../../core/validation.js';

export const LEVELS = ['Principiante', 'Intermedio', 'Avanzado'];
export const DEFAULT_COLOR = '#4f46e5';

/** @returns {{title,subtitle,description,category,level,color,published}} */
export function parseCourseInput(body) {
  return {
    title: v.text(body.title, { field: 'Título', required: true, min: 3, max: 150 }),
    subtitle: v.text(body.subtitle, { field: 'Subtítulo', max: 300 }),
    description: v.text(body.description, { field: 'Descripción', max: 20000 }),
    category: v.text(body.category, { field: 'Categoría', max: 60 }) || 'General',
    level: v.oneOf(body.level, LEVELS, 'Principiante'),
    color: v.hexColor(body.color, DEFAULT_COLOR),
    published: body.published ? 1 : 0,
  };
}

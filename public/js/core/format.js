// Formateo de fechas, duraciones, etiquetas y pequeños componentes HTML reutilizables.
import { icon } from './icons.js';

export const fmtDate = (s) => (s ? new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('es', { year: 'numeric', month: 'long', day: 'numeric' }) : '');
export const fmtDateTime = (s) => (s ? new Date(s.replace(' ', 'T') + 'Z').toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' }) : '');
export const hours = (min) => (min >= 60 ? `${Math.round((min / 60) * 10) / 10} h` : `${min} min`);
export const initials = (name) => String(name || '?').split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
export const TYPE_ICON = { reading: icon('file', 14), video: icon('play', 14), quiz: icon('quiz', 14) };
export const TYPE_LABEL = { reading: 'Lectura', video: 'Video', quiz: 'Quiz' };
export const CAT_ICON = { 'Inteligencia Artificial': icon('cpu', 28), Datos: icon('chart', 28), Productividad: icon('zap', 28) };
export const DEFAULT_CAT_ICON = icon('book', 28);
export const STATUS = {
  pending: ['En revisión', ''],
  approved: ['Aprobada', 'ok'],
  changes_requested: ['Requiere cambios', 'warn'],
};
/** "4,3 (12 reseñas)" o "Sin reseñas". */
export const ratingText = (average, count) => (count
  ? `${Number(average).toLocaleString('es', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} (${count} ${count === 1 ? 'reseña' : 'reseñas'})`
  : 'Sin reseñas');
/** Cinco estrellas; las primeras `n` rellenas. Decorativas: el número va en texto aparte. */
export const stars = (n, size = 14) => `<span class="stars" aria-hidden="true">${[1, 2, 3, 4, 5]
  .map((i) => `<span class="${i <= n ? 'on' : ''}">${icon('star', size)}</span>`).join('')}</span>`;
export const ROLE_LABEL = { student: 'Estudiante', instructor: 'Instructor', admin: 'Administrador' };
export const progressBar = (pct, ok = false) => `<div class="progress ${ok || pct >= 100 ? 'ok' : ''}"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></div>`;
export const statusBadge = (s) => (s ? `<span class="badge ${STATUS[s][1]}">${STATUS[s][0]}</span>` : '<span class="badge gray">Sin entregar</span>');

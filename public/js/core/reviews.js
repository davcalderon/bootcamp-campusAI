// Reglas de reseñas que la interfaz necesita conocer. Módulo puro (sin DOM): se prueba en Node.
// Debe reflejar ReviewService.upsertMine; el backend es quien decide de verdad.

/**
 * ¿Mostrar el formulario de reseña?
 * @param {{id: number, role: string} | null} user
 * @param {{instructor_id: number}} course
 * @param {{finished?: boolean} | null} progress
 */
export function canReview(user, course, progress) {
  if (!user || user.id === course.instructor_id) return false;
  return user.role === 'student' && !!progress?.finished;
}

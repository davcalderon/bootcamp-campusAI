/**
 * Dominio interno (sin router): calcula el avance de un estudiante.
 * Lo consumen learning, courses, responsibilities y certificates.
 */
export class ProgressService {
  /** @param {import('./repository.js').ProgressRepository} repository */
  constructor(repository) { this.repo = repository; }

  isEnrolled(userId, courseId) {
    return !!this.repo.findEnrollment(userId, courseId);
  }

  enrollment(userId, courseId) {
    return this.repo.findEnrollment(userId, courseId);
  }

  enrolledUserIds(courseId) {
    return this.repo.enrolledUserIds(courseId);
  }

  /**
   * Avance en el contenido (lecciones + quizzes).
   * `finished` = el estudiante completó TODO el flujo del curso.
   */
  contentProgress(userId, courseId) {
    const { total, done } = this.repo.lessonCounts(userId, courseId);
    return { total, done, percent: total ? Math.round((done / total) * 100) : 0, finished: total > 0 && done >= total };
  }

  /** Estado de las responsabilidades post-ruta del estudiante. */
  responsibilityStats(userId, courseId) {
    const r = this.repo.responsibilityCounts(userId, courseId);
    return { total: r.total, approved: r.approved, pending: r.pending, changes: r.changes };
  }
}

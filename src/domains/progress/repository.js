/** Consultas de solo lectura sobre inscripción y avance. */
export class ProgressRepository {
  /** @param {import('node:sqlite').DatabaseSync} db */
  constructor(db) { this.db = db; }

  findEnrollment(userId, courseId) {
    return this.db.prepare('SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?').get(userId, courseId) || null;
  }

  enrolledUserIds(courseId) {
    return this.db.prepare('SELECT user_id FROM enrollments WHERE course_id = ?').all(courseId).map((r) => r.user_id);
  }

  lessonCounts(userId, courseId) {
    return this.db.prepare(`SELECT COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN lp.lesson_id IS NOT NULL THEN 1 ELSE 0 END), 0) AS done
      FROM lessons l JOIN modules m ON m.id = l.module_id
      LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
      WHERE m.course_id = ?`).get(userId, courseId);
  }

  responsibilityCounts(userId, courseId) {
    return this.db.prepare(`SELECT COUNT(r.id) AS total,
        COALESCE(SUM(CASE WHEN s.status = 'approved' THEN 1 ELSE 0 END), 0) AS approved,
        COALESCE(SUM(CASE WHEN s.status = 'pending' THEN 1 ELSE 0 END), 0) AS pending,
        COALESCE(SUM(CASE WHEN s.status = 'changes_requested' THEN 1 ELSE 0 END), 0) AS changes
      FROM responsibilities r LEFT JOIN submissions s ON s.responsibility_id = r.id AND s.user_id = ?
      WHERE r.course_id = ?`).get(userId, courseId);
  }
}

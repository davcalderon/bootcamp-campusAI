/** Acceso a datos del aprendizaje: inscripciones, temario, lecciones, intentos de quiz. */
export class LearningRepository {
  /** @param {import('node:sqlite').DatabaseSync} db */
  constructor(db) { this.db = db; }

  enroll(userId, courseId) {
    this.db.prepare('INSERT OR IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)').run(userId, courseId);
  }

  unenroll(userId, courseId) {
    this.db.prepare('DELETE FROM enrollments WHERE user_id = ? AND course_id = ?').run(userId, courseId);
  }

  markCourseCompleted(userId, courseId) {
    this.db.prepare("UPDATE enrollments SET completed_at = datetime('now') WHERE user_id = ? AND course_id = ? AND completed_at IS NULL").run(userId, courseId);
  }

  /** Módulos con sus lecciones y si el usuario las completó. */
  outline(courseId, userId) {
    const modules = this.db.prepare('SELECT id, title, position FROM modules WHERE course_id = ? ORDER BY position, id').all(courseId);
    const lessons = this.db.prepare(`SELECT l.id, l.title, l.type, l.duration_min,
        CASE WHEN lp.lesson_id IS NULL THEN 0 ELSE 1 END AS completed
      FROM lessons l LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
      WHERE l.module_id = ? ORDER BY l.position, l.id`);
    return modules.map((m) => ({ ...m, lessons: lessons.all(userId ?? -1, m.id) }));
  }

  findLesson(lessonId) {
    return this.db.prepare('SELECT l.*, m.course_id FROM lessons l JOIN modules m ON m.id = l.module_id WHERE l.id = ?').get(lessonId) || null;
  }

  questions(lessonId) {
    return this.db.prepare('SELECT * FROM quiz_questions WHERE lesson_id = ? ORDER BY position, id').all(lessonId)
      .map((q) => ({ ...q, options: JSON.parse(q.options) }));
  }

  isLessonCompleted(userId, lessonId) {
    return !!this.db.prepare('SELECT 1 FROM lesson_progress WHERE user_id = ? AND lesson_id = ?').get(userId, lessonId);
  }

  markLessonCompleted(userId, lessonId) {
    this.db.prepare('INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)').run(userId, lessonId);
  }

  attemptStats(userId, lessonId) {
    return this.db.prepare('SELECT MAX(score) AS best, COUNT(*) AS attempts FROM quiz_attempts WHERE user_id = ? AND lesson_id = ?').get(userId, lessonId);
  }

  insertAttempt({ userId, lessonId, score, answers, passed }) {
    this.db.prepare('INSERT INTO quiz_attempts (user_id, lesson_id, score, answers, passed) VALUES (?, ?, ?, ?, ?)')
      .run(userId, lessonId, score, JSON.stringify(answers), passed ? 1 : 0);
  }

  responsibilitySummaries(courseId) {
    return this.db.prepare('SELECT id, title, deliverable, due_days FROM responsibilities WHERE course_id = ? ORDER BY position, id').all(courseId);
  }

  enrolledStudents(courseId) {
    return this.db.prepare(`SELECT u.id, u.name, u.email, e.enrolled_at, e.completed_at FROM enrollments e JOIN users u ON u.id = e.user_id
      WHERE e.course_id = ? ORDER BY u.name`).all(courseId);
  }
}

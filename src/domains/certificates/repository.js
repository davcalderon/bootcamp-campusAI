/** Acceso a datos de certificados. */
export class CertificateRepository {
  /** @param {import('node:sqlite').DatabaseSync} db */
  constructor(db) { this.db = db; }

  findForUser(userId, courseId) {
    return this.db.prepare('SELECT code, issued_at FROM certificates WHERE user_id = ? AND course_id = ?').get(userId, courseId) || null;
  }

  insert(userId, courseId, code) {
    this.db.prepare('INSERT OR IGNORE INTO certificates (user_id, course_id, code) VALUES (?, ?, ?)').run(userId, courseId, code);
  }

  findPublicByCode(code) {
    return this.db.prepare(`SELECT ce.code, ce.issued_at, u.name AS student_name, co.title AS course_title, co.id AS course_id,
        co.color, i.name AS instructor_name,
        (SELECT COALESCE(SUM(l.duration_min), 0) FROM lessons l JOIN modules m ON m.id = l.module_id WHERE m.course_id = co.id) AS total_minutes,
        (SELECT COUNT(*) FROM responsibilities r WHERE r.course_id = co.id) AS responsibilities_count
      FROM certificates ce JOIN users u ON u.id = ce.user_id JOIN courses co ON co.id = ce.course_id JOIN users i ON i.id = co.instructor_id
      WHERE ce.code = ?`).get(code) || null;
  }
}

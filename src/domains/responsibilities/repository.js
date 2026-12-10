/** Acceso a datos de responsabilidades post-ruta y sus entregas. */
import { transaction } from '../../database/connection.js';

export class ResponsibilityRepository {
  /** @param {import('node:sqlite').DatabaseSync} db */
  constructor(db) { this.db = db; }

  findById(id) {
    return this.db.prepare('SELECT * FROM responsibilities WHERE id = ?').get(id) || null;
  }

  listWithSubmissions(courseId, userId) {
    return this.db.prepare(`SELECT r.*, s.id AS submission_id, s.content, s.link, s.status, s.feedback, s.submitted_at, s.reviewed_at
      FROM responsibilities r LEFT JOIN submissions s ON s.responsibility_id = r.id AND s.user_id = ?
      WHERE r.course_id = ? ORDER BY r.position, r.id`).all(userId, courseId);
  }

  create(courseId, f) {
    const position = this.db.prepare('SELECT COALESCE(MAX(position), -1) + 1 AS p FROM responsibilities WHERE course_id = ?').get(courseId).p;
    return Number(this.db.prepare(`INSERT INTO responsibilities (course_id, title, description, deliverable, due_days, position)
      VALUES (?, ?, ?, ?, ?, ?)`).run(courseId, f.title, f.description, f.deliverable, f.due_days, position).lastInsertRowid);
  }

  update(id, f) {
    this.db.prepare('UPDATE responsibilities SET title = ?, description = ?, deliverable = ?, due_days = ? WHERE id = ?')
      .run(f.title, f.description, f.deliverable, f.due_days, id);
  }

  delete(id) {
    this.db.prepare('DELETE FROM responsibilities WHERE id = ?').run(id);
  }

  move(id, dir) {
    const row = this.findById(id);
    const ids = this.db.prepare('SELECT id FROM responsibilities WHERE course_id = ? ORDER BY position, id').all(row.course_id).map((r) => r.id);
    const i = ids.indexOf(row.id);
    const j = i + (dir < 0 ? -1 : 1);
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    transaction(this.db, () => ids.forEach((rid, pos) => this.db.prepare('UPDATE responsibilities SET position = ? WHERE id = ?').run(pos, rid)));
  }

  findSubmission(responsibilityId, userId) {
    return this.db.prepare('SELECT * FROM submissions WHERE responsibility_id = ? AND user_id = ?').get(responsibilityId, userId) || null;
  }

  findSubmissionWithCourse(id) {
    return this.db.prepare('SELECT s.*, r.course_id FROM submissions s JOIN responsibilities r ON r.id = s.responsibility_id WHERE s.id = ?').get(id) || null;
  }

  insertSubmission(responsibilityId, userId, { content, link }) {
    this.db.prepare('INSERT INTO submissions (responsibility_id, user_id, content, link) VALUES (?, ?, ?, ?)').run(responsibilityId, userId, content, link);
  }

  resubmit(id, { content, link }) {
    this.db.prepare(`UPDATE submissions SET content = ?, link = ?, status = 'pending', submitted_at = datetime('now'), reviewed_at = NULL WHERE id = ?`)
      .run(content, link, id);
  }

  review(id, { status, feedback }, reviewerId) {
    this.db.prepare(`UPDATE submissions SET status = ?, feedback = ?, reviewed_at = datetime('now'), reviewer_id = ? WHERE id = ?`)
      .run(status, feedback, reviewerId, id);
  }

  /** @param {{status: string, instructorId: number|null, courseId: number}} filters */
  listSubmissions({ status, instructorId, courseId }) {
    const where = ['1 = 1'];
    const params = [];
    if (status !== 'all') { where.push('s.status = ?'); params.push(status); }
    if (instructorId !== null) { where.push('c.instructor_id = ?'); params.push(instructorId); }
    if (courseId) { where.push('c.id = ?'); params.push(courseId); }
    return this.db.prepare(`SELECT s.*, r.title AS responsibility_title, r.deliverable, c.id AS course_id, c.title AS course_title,
        u.name AS student_name, u.email AS student_email, rv.name AS reviewer_name
      FROM submissions s JOIN responsibilities r ON r.id = s.responsibility_id JOIN courses c ON c.id = r.course_id
      JOIN users u ON u.id = s.user_id LEFT JOIN users rv ON rv.id = s.reviewer_id
      WHERE ${where.join(' AND ')} ORDER BY s.submitted_at ASC, s.id ASC`).all(...params);
  }
}

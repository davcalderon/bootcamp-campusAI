/** Acceso a datos del foro de cada curso. */
export class DiscussionRepository {
  /** @param {import('node:sqlite').DatabaseSync} db */
  constructor(db) { this.db = db; }

  listByCourse(courseId) {
    return this.db.prepare(`SELECT d.*, u.name AS author, u.role AS author_role FROM discussions d JOIN users u ON u.id = d.user_id
      WHERE d.course_id = ? ORDER BY d.created_at, d.id`).all(courseId);
  }

  findById(id) {
    return this.db.prepare('SELECT * FROM discussions WHERE id = ?').get(id) || null;
  }

  findThread(id, courseId) {
    return this.db.prepare('SELECT id FROM discussions WHERE id = ? AND course_id = ? AND parent_id IS NULL').get(id, courseId) || null;
  }

  create({ courseId, userId, parentId, body }) {
    return Number(this.db.prepare('INSERT INTO discussions (course_id, user_id, parent_id, body) VALUES (?, ?, ?, ?)')
      .run(courseId, userId, parentId, body).lastInsertRowid);
  }

  delete(id) {
    this.db.prepare('DELETE FROM discussions WHERE id = ?').run(id);
  }
}

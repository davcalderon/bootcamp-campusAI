/** Acceso a datos de reseñas de cursos. */
export class ReviewRepository {
  /** @param {import('node:sqlite').DatabaseSync} db */
  constructor(db) { this.db = db; }

  /** Reseñas del curso, más recientes primero, con el nombre del autor (nunca el correo). */
  listByCourse(courseId) {
    return this.db.prepare(`SELECT r.id, r.user_id, r.rating, r.comment, r.created_at, r.updated_at, u.name AS author
      FROM reviews r JOIN users u ON u.id = r.user_id
      WHERE r.course_id = ? ORDER BY r.created_at DESC, r.id DESC`).all(courseId);
  }

  /** Promedio con 1 decimal (null si no hay reseñas) y cantidad. */
  summary(courseId) {
    return this.db.prepare(`SELECT ROUND(AVG(rating), 1) AS average, COUNT(*) AS count
      FROM reviews WHERE course_id = ?`).get(courseId);
  }

  findById(id) {
    return this.db.prepare('SELECT * FROM reviews WHERE id = ?').get(id) || null;
  }

  findByUser(courseId, userId) {
    return this.db.prepare('SELECT * FROM reviews WHERE course_id = ? AND user_id = ?').get(courseId, userId) || null;
  }

  create(courseId, userId, f) {
    return Number(this.db.prepare('INSERT INTO reviews (course_id, user_id, rating, comment) VALUES (?, ?, ?, ?)')
      .run(courseId, userId, f.rating, f.comment).lastInsertRowid);
  }

  update(id, f) {
    this.db.prepare("UPDATE reviews SET rating = ?, comment = ?, updated_at = datetime('now') WHERE id = ?")
      .run(f.rating, f.comment, id);
  }

  delete(id) {
    this.db.prepare('DELETE FROM reviews WHERE id = ?').run(id);
  }
}

/** Consultas de administración global. */
export class AdminRepository {
  /** @param {import('node:sqlite').DatabaseSync} db */
  constructor(db) { this.db = db; }

  listUsers() {
    return this.db.prepare(`SELECT u.id, u.name, u.email, u.role, u.created_at,
      (SELECT COUNT(*) FROM enrollments e WHERE e.user_id = u.id) AS enrollments,
      (SELECT COUNT(*) FROM certificates c WHERE c.user_id = u.id) AS certificates
      FROM users u ORDER BY u.id`).all();
  }

  updateRole(id, role) {
    return this.db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id).changes;
  }

  stats() {
    const n = (sql) => this.db.prepare(sql).get().n;
    return {
      users: n('SELECT COUNT(*) AS n FROM users'),
      courses: n('SELECT COUNT(*) AS n FROM courses'),
      enrollments: n('SELECT COUNT(*) AS n FROM enrollments'),
      completions: n('SELECT COUNT(*) AS n FROM enrollments WHERE completed_at IS NOT NULL'),
      pendingReviews: n("SELECT COUNT(*) AS n FROM submissions WHERE status = 'pending'"),
      certificates: n('SELECT COUNT(*) AS n FROM certificates'),
    };
  }
}

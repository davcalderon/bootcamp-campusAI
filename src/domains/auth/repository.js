/** Acceso a datos de usuarios y sesiones. Solo SQL, sin reglas de negocio. */
export class AuthRepository {
  /** @param {import('node:sqlite').DatabaseSync} db */
  constructor(db) { this.db = db; }

  findByEmail(email) {
    return this.db.prepare('SELECT * FROM users WHERE email = ?').get(email) || null;
  }

  findById(id) {
    return this.db.prepare('SELECT id, name, email, role, password_hash FROM users WHERE id = ?').get(id) || null;
  }

  create({ name, email, passwordHash, role = 'student' }) {
    return Number(this.db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run(name, email, passwordHash, role).lastInsertRowid);
  }

  updateName(id, name) {
    this.db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, id);
  }

  updatePasswordHash(id, passwordHash) {
    this.db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, id);
  }

  createSession(token, userId, expiresAt) {
    this.db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, expiresAt);
  }

  findUserBySession(token, now) {
    return this.db.prepare(`SELECT u.id, u.name, u.email, u.role FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token = ? AND s.expires_at > ?`).get(token, now) || null;
  }

  deleteSession(token) {
    this.db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  }

  deleteExpiredSessions(now) {
    this.db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
  }
}

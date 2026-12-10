/** Registro, inicio de sesión, sesiones y perfil. */
import { randomBytes } from 'node:crypto';
import { ConflictError, UnauthorizedError, ValidationError } from '../../core/errors.js';
import * as v from '../../core/validation.js';

const MIN_PASSWORD = 8;
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

export class AuthService {
  /**
   * @param {import('./repository.js').AuthRepository} repository
   * @param {{sessionDays: number, hashPassword: Function, verifyPassword: Function}} options
   */
  constructor(repository, { sessionDays, hashPassword, verifyPassword }) {
    this.repo = repository;
    this.sessionMs = sessionDays * 86_400_000;
    this.hash = hashPassword;
    this.verify = verifyPassword;
  }

  get sessionMaxAgeSeconds() { return this.sessionMs / 1000; }

  #startSession(userId) {
    const token = randomBytes(32).toString('hex');
    this.repo.createSession(token, userId, Date.now() + this.sessionMs);
    return token;
  }

  register({ name, email, password }) {
    const cleanName = v.text(name, { field: 'Nombre', required: true, min: 2, max: 80 });
    const cleanEmail = v.email(email);
    if (typeof password !== 'string' || password.length < MIN_PASSWORD) {
      throw new ValidationError(`La contraseña debe tener al menos ${MIN_PASSWORD} caracteres`);
    }
    if (this.repo.findByEmail(cleanEmail)) throw new ConflictError('Ese correo ya está registrado');
    const id = this.repo.create({ name: cleanName, email: cleanEmail, passwordHash: this.hash(password) });
    return { user: { id, name: cleanName, email: cleanEmail, role: 'student' }, token: this.#startSession(id) };
  }

  login({ email, password }) {
    const user = this.repo.findByEmail(String(email || '').trim().toLowerCase());
    if (!user || !this.verify(String(password || ''), user.password_hash)) {
      throw new UnauthorizedError('Correo o contraseña incorrectos');
    }
    this.repo.deleteExpiredSessions(Date.now());
    return { user: publicUser(user), token: this.#startSession(user.id) };
  }

  logout(token) {
    if (token) this.repo.deleteSession(token);
  }

  /** Usuario de la sesión o null si el token no es válido o expiró. */
  userFromToken(token) {
    return this.repo.findUserBySession(token, Date.now());
  }

  updateProfile(actor, { name, current_password: currentPassword, new_password: newPassword }) {
    const cleanName = v.text(name, { field: 'Nombre', required: true, min: 2, max: 80 });
    if (newPassword) {
      const stored = this.repo.findById(actor.id);
      if (!this.verify(String(currentPassword || ''), stored.password_hash)) throw new ValidationError('La contraseña actual no es correcta');
      if (String(newPassword).length < MIN_PASSWORD) throw new ValidationError(`La nueva contraseña debe tener al menos ${MIN_PASSWORD} caracteres`);
      this.repo.updatePasswordHash(actor.id, this.hash(String(newPassword)));
    }
    this.repo.updateName(actor.id, cleanName);
    return { ...publicUser(actor), name: cleanName };
  }
}

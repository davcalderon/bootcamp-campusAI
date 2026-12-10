/** Administración: métricas globales y roles de usuario. */
import { NotFoundError, ValidationError } from '../../core/errors.js';
import * as v from '../../core/validation.js';

export const ROLES = ['student', 'instructor', 'admin'];

export class AdminService {
  /** @param {import('./repository.js').AdminRepository} repository */
  constructor(repository) { this.repo = repository; }

  listUsers() { return this.repo.listUsers(); }

  stats() { return this.repo.stats(); }

  changeRole(actor, userId, role) {
    const id = v.id(userId, 'Usuario');
    if (id === actor.id) throw new ValidationError('No puedes cambiar tu propio rol');
    if (!ROLES.includes(role)) throw new ValidationError('Rol inválido');
    if (!this.repo.updateRole(id, role)) throw new NotFoundError('Usuario no encontrado');
  }
}

/**
 * Guardas de autenticación y rol para usar en los routers.
 * La autorización sobre recursos concretos (¿es dueño del curso?) vive en
 * los servicios, no aquí.
 */
import { ForbiddenError, UnauthorizedError } from './errors.js';

/** Exige sesión iniciada y devuelve el usuario. */
export function requireUser(user) {
  if (!user) throw new UnauthorizedError();
  return user;
}

/** Exige sesión y uno de los roles indicados. */
export function requireRole(user, ...roles) {
  requireUser(user);
  if (!roles.includes(user.role)) throw new ForbiddenError();
  return user;
}

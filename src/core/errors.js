/**
 * Errores de dominio. Los servicios lanzan estos errores; la capa HTTP
 * (core/http.js) los traduce a códigos de estado. Los servicios NUNCA
 * conocen códigos HTTP.
 */
export class DomainError extends Error {
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class ValidationError extends DomainError {}

export class UnauthorizedError extends DomainError {
  constructor(message = 'Debes iniciar sesión') { super(message); }
}

export class ForbiddenError extends DomainError {
  constructor(message = 'No tienes permiso para esta acción') { super(message); }
}

export class NotFoundError extends DomainError {
  constructor(message = 'No encontrado') { super(message); }
}

export class ConflictError extends DomainError {}

/** Error propio de la capa HTTP (cuerpo inválido, content-type, tamaño). */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

const STATUS_BY_ERROR = [
  [ValidationError, 400],
  [UnauthorizedError, 401],
  [ForbiddenError, 403],
  [NotFoundError, 404],
  [ConflictError, 409],
];

/**
 * Traduce un error a código HTTP. Cualquier error desconocido es 500.
 * @param {Error} err
 * @returns {number}
 */
export function statusFor(err) {
  if (err instanceof HttpError) return err.status;
  for (const [ErrorClass, status] of STATUS_BY_ERROR) {
    if (err instanceof ErrorClass) return status;
  }
  return 500;
}

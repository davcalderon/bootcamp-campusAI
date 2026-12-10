/**
 * Validadores puros (sin efectos secundarios). Lanzan ValidationError con
 * mensajes en español pensados para mostrarse al usuario final.
 */
import { ValidationError } from './errors.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

/**
 * Normaliza y valida un texto.
 * @param {unknown} value
 * @param {{field: string, min?: number, max?: number, required?: boolean}} opts
 * @returns {string}
 */
export function text(value, { field, min = 0, max = 10000, required = false }) {
  const s = typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim();
  if (required && !s) throw new ValidationError(`El campo "${field}" es obligatorio`);
  if (s && s.length < min) throw new ValidationError(`"${field}" debe tener al menos ${min} caracteres`);
  if (s.length > max) throw new ValidationError(`"${field}" no puede superar ${max} caracteres`);
  return s;
}

/**
 * Convierte a entero acotado. Si no es un número devuelve `fallback`.
 * @param {unknown} value
 * @param {{min?: number, max?: number, fallback?: number}} [opts]
 * @returns {number}
 */
export function integer(value, { min = -Infinity, max = Infinity, fallback = 0 } = {}) {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

/** Convierte un id de ruta a entero positivo o lanza ValidationError. */
export function id(value, field = 'id') {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw new ValidationError(`"${field}" inválido`);
  return n;
}

/** @returns {boolean} true si `value` es una URL http(s) válida. */
export function isHttpUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

/** URL opcional: vacía o http(s). */
export function optionalUrl(value, field) {
  const s = text(value, { field, max: 1000 });
  if (s && !isHttpUrl(s)) throw new ValidationError(`"${field}" debe ser una URL válida (http/https)`);
  return s;
}

/** Correo obligatorio, normalizado a minúsculas. */
export function email(value) {
  const s = text(value, { field: 'Correo', required: true, max: 160 }).toLowerCase();
  if (!EMAIL_RE.test(s)) throw new ValidationError('Correo inválido');
  return s;
}

/** Devuelve `value` si está en `allowed`; si no, `fallback`. */
export function oneOf(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

/** Color hexadecimal #rrggbb o `fallback`. */
export function hexColor(value, fallback) {
  return HEX_COLOR_RE.test(value || '') ? value : fallback;
}

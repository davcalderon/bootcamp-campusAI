/**
 * Enrutador HTTP mínimo. Cada dominio registra sus rutas en su router.js.
 * Registrar dos veces la misma ruta es un error de arranque (falla rápido).
 */
export class Router {
  #routes = [];

  /**
   * @param {'GET'|'POST'|'PUT'|'DELETE'} method
   * @param {string} pattern ej. "/api/courses/:id"
   * @param {(ctx: object) => unknown} handler
   */
  add(method, pattern, handler) {
    if (typeof handler !== 'function') throw new Error(`Handler inválido para ${method} ${pattern}`);
    if (!pattern.startsWith('/api/')) throw new Error(`Las rutas de la API deben empezar con /api/: ${pattern}`);
    if (this.#routes.some((r) => r.method === method && r.pattern === pattern)) {
      throw new Error(`Ruta duplicada: ${method} ${pattern}`);
    }
    const keys = [];
    const regex = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
    this.#routes.push({ method, pattern, regex, keys, handler });
    return this;
  }

  get(pattern, handler) { return this.add('GET', pattern, handler); }
  post(pattern, handler) { return this.add('POST', pattern, handler); }
  put(pattern, handler) { return this.add('PUT', pattern, handler); }
  delete(pattern, handler) { return this.add('DELETE', pattern, handler); }

  /**
   * @returns {{handler: Function, params: Record<string,string>} | null}
   */
  match(method, pathname) {
    for (const r of this.#routes) {
      if (r.method !== method) continue;
      const m = pathname.match(r.regex);
      if (m) return { handler: r.handler, params: Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
    }
    return null;
  }

  /** Lista de rutas registradas (útil para tests y diagnóstico). */
  list() {
    return this.#routes.map(({ method, pattern }) => ({ method, pattern }));
  }
}

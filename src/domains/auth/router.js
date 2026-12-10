/** Rutas HTTP de autenticación. Capa delgada: valida sesión, llama al servicio, fija cookies. */
import { SESSION_COOKIE } from '../../core/http.js';
import { requireUser } from '../../core/guards.js';

/**
 * @param {import('../../core/router.js').Router} router
 * @param {{authService: import('./service.js').AuthService}} deps
 */
export function registerAuthRoutes(router, { authService }) {
  const startSession = (ctx, token) => ctx.setCookie(SESSION_COOKIE, token, { maxAge: authService.sessionMaxAgeSeconds });

  router.post('/api/auth/register', (ctx) => {
    const { user, token } = authService.register(ctx.body);
    startSession(ctx, token);
    ctx.status = 201;
    return { user };
  });

  router.post('/api/auth/login', (ctx) => {
    const { user, token } = authService.login(ctx.body);
    startSession(ctx, token);
    return { user };
  });

  router.post('/api/auth/logout', (ctx) => {
    authService.logout(ctx.token);
    ctx.setCookie(SESSION_COOKIE, '', { maxAge: 0 });
    return { ok: true };
  });

  router.get('/api/me', (ctx) => ({ user: ctx.user }));

  router.put('/api/me', (ctx) => ({ user: authService.updateProfile(requireUser(ctx.user), ctx.body) }));
}

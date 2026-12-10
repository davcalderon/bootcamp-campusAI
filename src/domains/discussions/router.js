/** Rutas del foro del curso. */
import { requireUser } from '../../core/guards.js';

export function registerDiscussionRoutes(router, { discussionService }) {
  router.get('/api/courses/:id/discussions', (ctx) => discussionService.list(requireUser(ctx.user), ctx.params.id));
  router.post('/api/courses/:id/discussions', (ctx) => {
    ctx.status = 201;
    return discussionService.post(requireUser(ctx.user), ctx.params.id, ctx.body);
  });
  router.delete('/api/discussions/:id', (ctx) => {
    discussionService.remove(requireUser(ctx.user), ctx.params.id);
    return { ok: true };
  });
}

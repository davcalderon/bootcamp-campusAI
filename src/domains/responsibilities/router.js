/** Rutas de responsabilidades post-ruta, entregas y revisiones. */
import { requireRole, requireUser } from '../../core/guards.js';

export function registerResponsibilityRoutes(router, { responsibilityService }) {
  const ok = () => ({ ok: true });

  router.get('/api/courses/:id/responsibilities', (ctx) => responsibilityService.listForStudent(requireUser(ctx.user), ctx.params.id));
  router.post('/api/responsibilities/:id/submit', (ctx) => ok(responsibilityService.submit(requireUser(ctx.user), ctx.params.id, ctx.body)));

  router.post('/api/courses/:id/responsibilities', (ctx) => {
    ctx.status = 201;
    return responsibilityService.create(requireUser(ctx.user), ctx.params.id, ctx.body);
  });
  router.put('/api/responsibilities/:id', (ctx) => ok(responsibilityService.update(requireUser(ctx.user), ctx.params.id, ctx.body)));
  router.delete('/api/responsibilities/:id', (ctx) => ok(responsibilityService.remove(requireUser(ctx.user), ctx.params.id)));
  router.post('/api/responsibilities/:id/move', (ctx) => ok(responsibilityService.move(requireUser(ctx.user), ctx.params.id, ctx.body.dir)));

  router.get('/api/instructor/submissions', (ctx) => responsibilityService.listSubmissions(requireRole(ctx.user, 'instructor', 'admin'), {
    status: ctx.query.get('status') || 'pending',
    courseId: ctx.query.get('course') || 0,
  }));
  router.post('/api/submissions/:id/review', (ctx) => ok(responsibilityService.review(requireUser(ctx.user), ctx.params.id, ctx.body)));
}

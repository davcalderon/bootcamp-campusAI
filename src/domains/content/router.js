/** Rutas del editor de contenido (instructor/admin). */
import { requireUser } from '../../core/guards.js';

export function registerContentRoutes(router, { contentService }) {
  const ok = () => ({ ok: true });

  router.get('/api/instructor/courses/:id/full', (ctx) => contentService.getFullCourse(requireUser(ctx.user), ctx.params.id));

  router.post('/api/courses/:id/modules', (ctx) => {
    ctx.status = 201;
    return contentService.createModule(requireUser(ctx.user), ctx.params.id, ctx.body);
  });
  router.put('/api/modules/:id', (ctx) => ok(contentService.updateModule(requireUser(ctx.user), ctx.params.id, ctx.body)));
  router.delete('/api/modules/:id', (ctx) => ok(contentService.deleteModule(requireUser(ctx.user), ctx.params.id)));
  router.post('/api/modules/:id/move', (ctx) => ok(contentService.moveModule(requireUser(ctx.user), ctx.params.id, ctx.body.dir)));

  router.post('/api/modules/:id/lessons', (ctx) => {
    ctx.status = 201;
    return contentService.createLesson(requireUser(ctx.user), ctx.params.id, ctx.body);
  });
  router.put('/api/lessons/:id', (ctx) => ok(contentService.updateLesson(requireUser(ctx.user), ctx.params.id, ctx.body)));
  router.delete('/api/lessons/:id', (ctx) => ok(contentService.deleteLesson(requireUser(ctx.user), ctx.params.id)));
  router.post('/api/lessons/:id/move', (ctx) => ok(contentService.moveLesson(requireUser(ctx.user), ctx.params.id, ctx.body.dir)));
}

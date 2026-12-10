/** Rutas del catálogo y de gestión de cursos. */
import { requireRole, requireUser } from '../../core/guards.js';

export function registerCourseRoutes(router, { courseService }) {
  router.get('/api/categories', () => courseService.categories());

  router.get('/api/courses', (ctx) => courseService.listCatalog(ctx.user, {
    q: ctx.query.get('q') || '',
    category: ctx.query.get('category') || '',
  }));

  router.get('/api/instructor/courses', (ctx) => courseService.listForInstructor(requireRole(ctx.user, 'instructor', 'admin')));

  router.post('/api/courses', (ctx) => {
    const result = courseService.create(requireRole(ctx.user, 'instructor', 'admin'), ctx.body);
    ctx.status = 201;
    return result;
  });

  router.put('/api/courses/:id', (ctx) => {
    courseService.update(requireUser(ctx.user), ctx.params.id, ctx.body);
    return { ok: true };
  });

  router.delete('/api/courses/:id', (ctx) => {
    courseService.remove(requireUser(ctx.user), ctx.params.id);
    return { ok: true };
  });
}

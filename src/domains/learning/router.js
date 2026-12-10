/** Rutas de la experiencia del estudiante. */
import { requireUser } from '../../core/guards.js';

export function registerLearningRoutes(router, { learningService }) {
  router.get('/api/courses/:id', (ctx) => learningService.getCourseOverview(ctx.user, ctx.params.id));

  router.post('/api/courses/:id/enroll', (ctx) => {
    learningService.enroll(requireUser(ctx.user), ctx.params.id);
    return { ok: true };
  });

  router.delete('/api/courses/:id/enroll', (ctx) => {
    learningService.unenroll(requireUser(ctx.user), ctx.params.id);
    return { ok: true };
  });

  router.get('/api/my/courses', (ctx) => learningService.myCourses(requireUser(ctx.user)));

  router.get('/api/lessons/:id', (ctx) => learningService.getLesson(requireUser(ctx.user), ctx.params.id));

  router.post('/api/lessons/:id/complete', (ctx) => learningService.completeLesson(requireUser(ctx.user), ctx.params.id));

  router.post('/api/lessons/:id/quiz', (ctx) => learningService.submitQuiz(requireUser(ctx.user), ctx.params.id, ctx.body.answers));

  router.get('/api/instructor/courses/:id/students', (ctx) => learningService.listStudents(requireUser(ctx.user), ctx.params.id));
}

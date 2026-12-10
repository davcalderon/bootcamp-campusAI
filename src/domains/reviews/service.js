/**
 * Reseñas y calificaciones de cursos. Solo reseña un estudiante (rol student)
 * inscrito que terminó el 100 % del contenido; el instructor no reseña su propio curso.
 * Modera (borra cualquier reseña) quien gestiona el curso.
 */
import { ForbiddenError, NotFoundError } from '../../core/errors.js';
import * as v from '../../core/validation.js';
import { parseReviewInput } from './schemas.js';

const toItem = (row, user) => ({
  id: row.id,
  rating: row.rating,
  comment: row.comment,
  author: row.author,
  created_at: row.created_at,
  updated_at: row.updated_at,
  mine: !!user && row.user_id === user.id,
});

export class ReviewService {
  /**
   * @param {import('./repository.js').ReviewRepository} repository
   * @param {{courseService: import('../courses/service.js').CourseService,
   *          progressService: import('../progress/service.js').ProgressService}} deps
   */
  constructor(repository, { courseService, progressService }) {
    this.repo = repository;
    this.courses = courseService;
    this.progress = progressService;
  }

  /** Pública: cualquiera ve las reseñas de un curso visible. */
  list(user, courseId) {
    const course = this.courses.getVisibleCourse(user, courseId);
    const { average, count } = this.repo.summary(course.id);
    return { average, count, items: this.repo.listByCourse(course.id).map((r) => toItem(r, user)) };
  }

  /** Crea o actualiza la reseña del usuario. `created` indica si es nueva. */
  upsertMine(user, courseId, body) {
    const course = this.courses.getVisibleCourse(user, courseId);
    if (course.instructor_id === user.id) throw new ForbiddenError('No puedes calificar tu propio curso');
    if (user.role !== 'student') throw new ForbiddenError('Solo los estudiantes pueden calificar cursos');
    const finished = this.progress.isEnrolled(user.id, course.id) && this.progress.contentProgress(user.id, course.id).finished;
    if (!finished) throw new ForbiddenError('Completa el curso para calificarlo');

    const fields = parseReviewInput(body);
    const existing = this.repo.findByUser(course.id, user.id);
    if (existing) this.repo.update(existing.id, fields);
    else this.repo.create(course.id, user.id, fields);
    const saved = this.repo.listByCourse(course.id).find((r) => r.user_id === user.id);
    return { created: !existing, review: toItem(saved, user) };
  }

  removeMine(user, courseId) {
    const course = this.courses.getVisibleCourse(user, courseId);
    const existing = this.repo.findByUser(course.id, user.id);
    if (!existing) throw new NotFoundError('No tienes una reseña en este curso');
    this.repo.delete(existing.id);
  }

  /** Moderación: el instructor del curso o un admin. */
  moderate(actor, reviewId) {
    const review = this.repo.findById(v.id(reviewId, 'Reseña'));
    if (!review) throw new NotFoundError('Reseña no encontrada');
    this.courses.assertCanManage(actor, this.courses.getCourse(review.course_id));
    this.repo.delete(review.id);
  }
}

/** Foro por curso: hilos con respuestas de un nivel. */
import { ForbiddenError, NotFoundError, ValidationError } from '../../core/errors.js';
import * as v from '../../core/validation.js';

export class DiscussionService {
  /**
   * @param {import('./repository.js').DiscussionRepository} repository
   * @param {import('../courses/service.js').CourseService} courseService
   */
  constructor(repository, courseService) {
    this.repo = repository;
    this.courses = courseService;
  }

  list(user, courseId) {
    const course = this.courses.getCourse(courseId);
    this.courses.assertCanAccess(user, course);
    const manage = this.courses.canManage(user, course);
    const rows = this.repo.listByCourse(course.id).map((r) => ({ ...r, canDelete: manage || r.user_id === user.id }));
    return rows.filter((r) => !r.parent_id).reverse()
      .map((thread) => ({ ...thread, replies: rows.filter((r) => r.parent_id === thread.id) }));
  }

  post(user, courseId, body) {
    const course = this.courses.getCourse(courseId);
    this.courses.assertCanAccess(user, course);
    const text = v.text(body.body, { field: 'Mensaje', required: true, min: 2, max: 5000 });
    let parentId = null;
    if (body.parent_id) {
      const parent = this.repo.findThread(v.integer(body.parent_id), course.id);
      if (!parent) throw new ValidationError('Hilo no válido');
      parentId = parent.id;
    }
    return { id: this.repo.create({ courseId: course.id, userId: user.id, parentId, body: text }) };
  }

  remove(user, id) {
    const post = this.repo.findById(v.id(id, 'Mensaje'));
    if (!post) throw new NotFoundError('Mensaje no encontrado');
    if (post.user_id !== user.id && !this.courses.canManage(user, this.courses.getCourse(post.course_id))) throw new ForbiddenError();
    this.repo.delete(post.id);
  }
}
